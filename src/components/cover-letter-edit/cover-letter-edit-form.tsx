"use client";

import { Plus, Trash2, User, FileText } from "lucide-react";

import { cn } from "@/lib/utils";

import type { CoverLetterStateController } from "./cover-letter-edit";

const FIELD =
  "block w-full rounded-md border border-foreground/10 bg-white px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary/30";

const MIN_PARAGRAPHS = 3;
const MAX_PARAGRAPHS = 5;

type Props = CoverLetterStateController;

export function CoverLetterEditForm({
  state,
  setName,
  setEmail,
  setPhone,
  setLocation,
  setTodayDate,
  setParagraph,
  addParagraph,
  removeParagraph,
}: Props) {
  const canAdd = state.paragraphs.length < MAX_PARAGRAPHS;
  const canRemove = state.paragraphs.length > MIN_PARAGRAPHS;

  return (
    <div className="flex flex-col gap-4">
      <Section icon={<User size={14} />} title="Sender details">
        <div className="flex flex-col gap-3 px-4 py-4">
          <Field label="Full name">
            <input
              type="text"
              value={state.name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className={FIELD}
            />
          </Field>
          <Field label="Email">
            <input
              type="email"
              value={state.email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={FIELD}
            />
          </Field>
          <Field label="Phone">
            <input
              type="tel"
              value={state.phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 123 4567"
              className={FIELD}
            />
          </Field>
          <Field label="Location">
            <input
              type="text"
              value={state.location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, Country"
              className={FIELD}
            />
          </Field>
          <Field label="Date">
            <input
              type="text"
              value={state.todayDate}
              onChange={(e) => setTodayDate(e.target.value)}
              placeholder="e.g. May 17, 2026"
              className={FIELD}
            />
          </Field>
        </div>
      </Section>

      <Section icon={<FileText size={14} />} title="Cover letter body">
        <div className="flex flex-col gap-3 px-4 py-4">
          {state.paragraphs.map((value, idx) => (
            <Field
              key={idx}
              label={`Paragraph ${idx + 1}`}
              action={
                canRemove ? (
                  <button
                    type="button"
                    onClick={() => removeParagraph(idx)}
                    aria-label={`Remove paragraph ${idx + 1}`}
                    className="rounded p-1 text-muted transition-colors hover:bg-surface hover:text-accent-red"
                  >
                    <Trash2 size={14} />
                  </button>
                ) : null
              }
            >
              <textarea
                value={value}
                onChange={(e) => setParagraph(idx, e.target.value)}
                rows={6}
                className={cn(
                  FIELD,
                  "min-h-[140px] resize-y leading-relaxed",
                )}
              />
            </Field>
          ))}

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs text-muted">
              {state.paragraphs.length} of {MAX_PARAGRAPHS} paragraphs
            </span>
            <button
              type="button"
              onClick={addParagraph}
              disabled={!canAdd}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border border-dashed border-foreground/20 px-3 py-1.5 text-xs font-medium text-muted transition-colors",
                canAdd
                  ? "hover:border-primary hover:text-primary"
                  : "cursor-not-allowed opacity-50",
              )}
              title={canAdd ? "Add a paragraph" : "Maximum 5 paragraphs"}
            >
              <Plus size={12} />
              Add paragraph
            </button>
          </div>
        </div>
      </Section>
    </div>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-foreground/10 bg-white">
      <div className="flex items-center gap-2.5 border-b border-foreground/10 px-4 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
          {icon}
        </span>
        <span className="text-sm font-semibold text-ink">{title}</span>
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  action,
  children,
}: {
  label: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-stone-dark">{label}</label>
        {action}
      </div>
      {children}
    </div>
  );
}
