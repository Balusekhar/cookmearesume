"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type SpeechRecognitionResultLike = {
  isFinal: boolean;
  0: { transcript: string };
};

type SpeechRecognitionEventLike = {
  results: ArrayLike<SpeechRecognitionResultLike>;
};

type SpeechRecognitionErrorEventLike = {
  error?: string;
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
};

type RecognitionCtor = new () => SpeechRecognitionLike;

type WindowWithSpeech = Window & {
  SpeechRecognition?: RecognitionCtor;
  webkitSpeechRecognition?: RecognitionCtor;
  webkitAudioContext?: typeof AudioContext;
};

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as WindowWithSpeech;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function joinTranscript(parts: string[]): string {
  return parts.filter((p) => p && p.length > 0).join(" ");
}

export function useVoiceCapture(opts: { lang?: string } = {}) {
  const lang = opts.lang ?? "en-US";

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscriptState] = useState("");
  const [interim, setInterim] = useState("");
  const [amplitude, setAmplitude] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const wantsListenRef = useRef(false);
  // Text accumulated from PRIOR recognition sessions (committed when a session
  // ends — e.g. browser-side timeout on pause — before we restart).
  const committedRef = useRef("");
  // Final text within the CURRENT recognition session, rebuilt from
  // ev.results each onresult. Gets folded into committedRef on session end.
  const sessionFinalRef = useRef("");
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const isSupported =
    typeof window !== "undefined" && Boolean(getRecognitionCtor());

  const teardownAudio = useCallback(() => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    try {
      analyserRef.current?.disconnect();
    } catch {}
    analyserRef.current = null;
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    setAmplitude(0);
  }, []);

  const stop = useCallback(() => {
    wantsListenRef.current = false;
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    try {
      rec?.stop();
    } catch {}
    teardownAudio();
    setIsListening(false);
    setInterim("");
  }, [teardownAudio]);

  const setTranscript = useCallback((value: string) => {
    committedRef.current = value;
    sessionFinalRef.current = "";
    setTranscriptState(value);
    setInterim("");
  }, []);

  const start = useCallback(
    async (initialTranscript = "") => {
      setError(null);
      const Ctor = getRecognitionCtor();
      if (!Ctor) {
        setError("Voice input isn't supported in this browser. Try Chrome.");
        return;
      }
      committedRef.current = initialTranscript.trim();
      sessionFinalRef.current = "";
      setTranscriptState(committedRef.current);
      setInterim("");
      wantsListenRef.current = true;

      const rec = new Ctor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = lang;

      rec.onresult = (ev) => {
        // Rebuild this session's final text from scratch on every event.
        // ev.results holds ALL results (final + interim) for the current
        // session, so we must NOT append to a prior session-final value.
        let sessionFinal = "";
        let interimText = "";
        for (let i = 0; i < ev.results.length; i++) {
          const res = ev.results[i];
          const txt = res[0]?.transcript ?? "";
          if (res.isFinal) {
            sessionFinal = joinTranscript([sessionFinal, txt.trim()]);
          } else {
            interimText += txt;
          }
        }
        sessionFinalRef.current = sessionFinal;
        setTranscriptState(joinTranscript([committedRef.current, sessionFinal]));
        setInterim(interimText);
      };
      rec.onerror = (ev) => {
        const code = ev?.error;
        if (code && code !== "no-speech" && code !== "aborted") {
          setError(`Microphone error: ${code}`);
        }
      };
      rec.onend = () => {
        // Browser ended the session (usually a pause). Fold what we have
        // into committed before either restarting or fully stopping, so the
        // next session starts with a fresh ev.results buffer.
        if (sessionFinalRef.current) {
          committedRef.current = joinTranscript([
            committedRef.current,
            sessionFinalRef.current,
          ]);
          sessionFinalRef.current = "";
        }
        if (recognitionRef.current === rec && wantsListenRef.current) {
          try {
            rec.start();
          } catch {}
        }
      };

      recognitionRef.current = rec;
      try {
        rec.start();
      } catch {}

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        streamRef.current = stream;
        const w = window as WindowWithSpeech;
        const Ctx = window.AudioContext ?? w.webkitAudioContext;
        if (!Ctx) throw new Error("AudioContext unavailable");
        const ctx = new Ctx();
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.85;
        src.connect(analyser);
        analyserRef.current = analyser;

        const buf = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) sum += buf[i];
          const avg = sum / buf.length / 255;
          setAmplitude(Math.min(1, avg * 2.2));
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        // Mic blocked — recognition still works, just no amplitude reactivity.
      }

      setIsListening(true);
    },
    [lang],
  );

  useEffect(() => {
    return () => {
      wantsListenRef.current = false;
      try {
        recognitionRef.current?.abort();
      } catch {}
      recognitionRef.current = null;
      teardownAudio();
    };
  }, [teardownAudio]);

  return {
    isSupported,
    isListening,
    transcript,
    interim,
    amplitude,
    error,
    start,
    stop,
    setTranscript,
  };
}
