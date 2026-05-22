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

export function useVoiceCapture(opts: { lang?: string } = {}) {
  const lang = opts.lang ?? "en-US";

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscriptState] = useState("");
  const [interim, setInterim] = useState("");
  const [amplitude, setAmplitude] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const wantsListenRef = useRef(false);
  const baselineRef = useRef("");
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
    baselineRef.current = value;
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
      baselineRef.current = initialTranscript;
      setTranscriptState(initialTranscript);
      setInterim("");
      wantsListenRef.current = true;

      const rec = new Ctor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = lang;

      rec.onresult = (ev) => {
        let final = baselineRef.current;
        let interimText = "";
        for (let i = 0; i < ev.results.length; i++) {
          const res = ev.results[i];
          const txt = res[0]?.transcript ?? "";
          if (res.isFinal) {
            final = (final ? final + " " : "") + txt.trim();
          } else {
            interimText += txt;
          }
        }
        baselineRef.current = final;
        setTranscriptState(final);
        setInterim(interimText);
      };
      rec.onerror = (ev) => {
        const code = ev?.error;
        if (code && code !== "no-speech" && code !== "aborted") {
          setError(`Microphone error: ${code}`);
        }
      };
      rec.onend = () => {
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

export function useTts(
  text: string,
  { muted, autoplay = true }: { muted: boolean; autoplay?: boolean },
) {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const cancelExternal = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speak = useCallback(() => {
    if (typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    if (!text.trim()) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1;
    u.pitch = 1;
    u.lang = "en-US";
    u.onstart = () => setIsSpeaking(true);
    u.onend = () => setIsSpeaking(false);
    u.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(u);
  }, [text]);

  const cancel = useCallback(() => {
    cancelExternal();
    setIsSpeaking(false);
  }, [cancelExternal]);

  useEffect(() => {
    if (autoplay && !muted) {
      speak();
    } else {
      cancelExternal();
    }
    return cancelExternal;
  }, [text, muted, autoplay, speak, cancelExternal]);

  return { isSpeaking, speak, cancel };
}
