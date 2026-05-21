"use client";

import { ArrowLeft, Download, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useSaveCoverLetterMutation } from "@/lib/queries/cover-letter";

import { CoverLetterEditForm } from "./cover-letter-edit-form";
import { CoverLetterPreview } from "./cover-letter-preview";

const MIN_PARAGRAPHS = 3;
const MAX_PARAGRAPHS = 5;

export type CoverLetterInitial = {
  title: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  todayDate: string;
  paragraphs: string[];
};

type CoverLetterDraft = CoverLetterInitial;

function useCoverLetter(initial: CoverLetterInitial) {
  const [state, setState] = useState<CoverLetterDraft>(() => ({
    ...initial,
    paragraphs: initial.paragraphs.slice(0, MAX_PARAGRAPHS),
  }));

  const setTitle = useCallback(
    (title: string) => setState((p) => ({ ...p, title })),
    [],
  );
  const setName = useCallback(
    (name: string) => setState((p) => ({ ...p, name })),
    [],
  );
  const setEmail = useCallback(
    (email: string) => setState((p) => ({ ...p, email })),
    [],
  );
  const setPhone = useCallback(
    (phone: string) => setState((p) => ({ ...p, phone })),
    [],
  );
  const setLocation = useCallback(
    (location: string) => setState((p) => ({ ...p, location })),
    [],
  );
  const setTodayDate = useCallback(
    (todayDate: string) => setState((p) => ({ ...p, todayDate })),
    [],
  );
  const setParagraph = useCallback(
    (idx: number, value: string) =>
      setState((p) => ({
        ...p,
        paragraphs: p.paragraphs.map((c, i) => (i === idx ? value : c)),
      })),
    [],
  );
  const addParagraph = useCallback(
    () =>
      setState((p) =>
        p.paragraphs.length >= MAX_PARAGRAPHS
          ? p
          : { ...p, paragraphs: [...p.paragraphs, ""] },
      ),
    [],
  );
  const removeParagraph = useCallback(
    (idx: number) =>
      setState((p) =>
        p.paragraphs.length <= MIN_PARAGRAPHS
          ? p
          : { ...p, paragraphs: p.paragraphs.filter((_, i) => i !== idx) },
      ),
    [],
  );

  return {
    state,
    setTitle,
    setName,
    setEmail,
    setPhone,
    setLocation,
    setTodayDate,
    setParagraph,
    addParagraph,
    removeParagraph,
  };
}

export type CoverLetterStateController = ReturnType<typeof useCoverLetter>;

type Props = {
  id: string;
  initial: CoverLetterInitial;
  backHref?: string;
};

function nullIfEmpty(s: string): string | null {
  const trimmed = s.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function CoverLetterEdit({
  id,
  initial,
  backHref = "/cover-letter",
}: Props) {
  const controller = useCoverLetter(initial);
  const router = useRouter();
  const saveMutation = useSaveCoverLetterMutation();
  const saving = saveMutation.isPending;
  const [saveError, setSaveError] = useState<string | null>(null);

  const saveAndNavigate = (targetHref: string) => {
    if (saving) return;
    setSaveError(null);
    const { state } = controller;
    saveMutation.mutate(
      {
        id,
        body: {
          title: nullIfEmpty(state.title),
          name: nullIfEmpty(state.name),
          email: nullIfEmpty(state.email),
          phone: nullIfEmpty(state.phone),
          location: nullIfEmpty(state.location),
          todayDate: nullIfEmpty(state.todayDate),
          content: { paragraphs: state.paragraphs },
        },
      },
      {
        onSuccess: () => {
          toast.success("Cover letter saved");
          router.push(targetHref);
        },
        onError: (err) => {
          console.error("[cover-letter] save failed", err);
          const message = "Couldn't save your cover letter — please try again.";
          setSaveError(message);
          toast.error(message);
        },
      },
    );
  };

  const handleSave = () => {
    saveAndNavigate("/cover-letter");
  };

  const handleBackClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (saving) return;
    saveAndNavigate(backHref);
  };

  return (
    <div className="flex h-screen flex-col bg-background text-foreground print:block print:h-auto">
      <header className="z-20 flex shrink-0 items-center gap-3 border-b border-foreground/10 bg-white px-6 py-3 print:hidden">
        <div className="flex flex-1 items-center gap-3">
          <Link
            href={backHref}
            onClick={handleBackClick}
            className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink ${
              saving ? "pointer-events-none opacity-50" : ""
            }`}
          >
            <ArrowLeft size={14} />
            Back
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <input
            value={controller.state.title}
            onChange={(e) => controller.setTitle(e.target.value)}
            placeholder="Untitled cover letter"
            spellCheck={false}
            aria-label="Cover letter title"
            className="w-96 rounded-md border border-transparent bg-transparent px-2 py-1 text-center text-base font-semibold text-ink outline-none transition-colors placeholder:font-normal placeholder:text-muted hover:border-foreground/10 hover:bg-surface focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary/30"
          />
        </div>
        <div className="flex flex-1 items-center justify-end gap-2">
          {saveError && (
            <span
              role="alert"
              className="text-xs font-medium text-accent-red"
            >
              {saveError}
            </span>
          )}
          <Button
            onClick={() => window.print()}
            size="sm"
            variant="outline"
            className="gap-1.5"
            disabled={saving}
          >
            <Download size={14} />
            Download
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            size="sm"
            disabled={saving}
            className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
          >
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Save size={14} />
            )}
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 print:block">
        <aside className="w-[480px] shrink-0 overflow-y-auto border-r border-foreground/10 bg-white p-4 print:hidden">
          <CoverLetterEditForm {...controller} />
        </aside>
        <main className="flex flex-1 justify-center overflow-y-auto bg-surface px-8 py-10 print:block print:overflow-visible print:bg-white print:p-0">
          <CoverLetterPreview
            name={controller.state.name}
            email={controller.state.email}
            phone={controller.state.phone}
            location={controller.state.location}
            todayDate={controller.state.todayDate}
            paragraphs={controller.state.paragraphs}
          />
        </main>
      </div>
    </div>
  );
}
