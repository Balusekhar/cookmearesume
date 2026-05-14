"use client";

import {
  Award,
  Briefcase,
  ChevronDown,
  FileText,
  FolderGit2,
  GraduationCap,
  Languages,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
  User,
  X,
} from "lucide-react";
import {
  forwardRef,
  useMemo,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";

import { cn } from "@/lib/utils";
import type { AtsHighlights } from "@/types/ats";
import type { BulletPoint } from "@/types/resume";

import type { ResumeStateController } from "./resume-edit";

// ---------- generic helpers ----------

const FIELD =
  "block w-full rounded-md border border-foreground/10 bg-white px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary/30";

const YELLOW_FIELD =
  "border-accent-yellow bg-accent-yellow/10 focus:border-accent-yellow focus:ring-accent-yellow/30";

type FieldLabelProps = { label?: string };

const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & FieldLabelProps
>(({ label, className, id, ...props }, ref) => {
  const inputId = id ?? props.name;
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-stone-dark">
          {label}
        </label>
      )}
      <input ref={ref} id={inputId} className={cn(FIELD, className)} {...props} />
    </div>
  );
});
Input.displayName = "Input";

const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & FieldLabelProps
>(({ label, className, id, ...props }, ref) => {
  const taId = id ?? props.name;
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={taId} className="text-xs font-medium text-stone-dark">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={taId}
        className={cn(FIELD, "min-h-[72px] resize-y leading-relaxed", className)}
        {...props}
      />
    </div>
  );
});
Textarea.displayName = "Textarea";

function PrefixedInput({
  label,
  prefix,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  prefix: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-stone-dark">{label}</label>
      <div className="flex items-stretch overflow-hidden rounded-md border border-foreground/10 bg-white text-sm transition-colors focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30">
        <span className="select-none border-r border-foreground/10 bg-surface px-2.5 py-2 text-muted">
          {prefix}
        </span>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent px-2.5 py-2 text-ink outline-none placeholder:text-muted"
        />
      </div>
    </div>
  );
}

// ---------- accordion ----------

function Section({
  title,
  icon,
  defaultOpen = false,
  children,
}: {
  title: string;
  icon: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="overflow-hidden rounded-xl border border-foreground/10 bg-white">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-surface",
          open && "border-l-2 border-primary",
        )}
        aria-expanded={open}
      >
        <span className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
            {icon}
          </span>
          <span className="text-sm font-semibold text-ink">{title}</span>
        </span>
        <ChevronDown
          size={16}
          className={cn(
            "transition-transform duration-200",
            open ? "rotate-180 text-primary" : "text-muted",
          )}
        />
      </button>
      {open && (
        <div className="border-t border-foreground/10 px-4 py-4">{children}</div>
      )}
    </div>
  );
}

// ---------- bullet / chip list with stable keys ----------

type BulletListProps = {
  values: BulletPoint[];
  onChange: (next: BulletPoint[]) => void;
  placeholder?: string;
  addLabel?: string;
  rewrittenIds?: Set<string>;
};

function StringChipList({
  values,
  onChange,
  placeholder,
  addLabel,
  highlightedLower,
}: {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  addLabel?: string;
  highlightedLower?: Set<string>;
}) {
  const safe = values.map((v) => (typeof v === "string" ? v : ""));

  const update = (i: number, text: string) => {
    const next = safe.slice();
    next[i] = text;
    onChange(next);
  };
  const remove = (i: number) => {
    onChange(safe.filter((_, idx) => idx !== i));
  };
  const add = () => {
    onChange([...safe, ""]);
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {safe.map((v, i) => {
        const isHighlighted =
          !!highlightedLower &&
          highlightedLower.has(v.trim().toLowerCase());
        return (
          <span
            key={i}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs text-ink",
              isHighlighted
                ? "border-accent-yellow bg-accent-yellow/15"
                : "border-foreground/10 bg-surface",
            )}
          >
            <input
              value={v}
              onChange={(e) => update(i, e.target.value)}
              placeholder={placeholder}
              className="min-w-[3rem] bg-transparent outline-none placeholder:text-muted"
              style={{ width: `${Math.max(v.length, 4)}ch` }}
            />
            <button
              type="button"
              onClick={() => remove(i)}
              className="text-muted transition-colors hover:text-accent-red"
              aria-label="Remove"
            >
              <X size={12} />
            </button>
          </span>
        );
      })}
      <button
        type="button"
        onClick={add}
        className="inline-flex items-center gap-1 rounded-full border border-dashed border-foreground/20 px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-primary"
      >
        <Plus size={12} />
        {addLabel ?? "Add"}
      </button>
    </div>
  );
}

function BulletList({
  values,
  onChange,
  placeholder,
  addLabel,
  rewrittenIds,
}: BulletListProps) {
  const safe = values.map((v) =>
    typeof v === "object" && v ? v : { value: "" }
  );

  const update = (i: number, text: string) => {
    const next = safe.slice();
    if (next[i]) {
      next[i] = { ...next[i], value: text };
    }
    onChange(next);
  };
  const remove = (i: number) => {
    onChange(safe.filter((_, idx) => idx !== i));
  };
  const add = () => {
    onChange([...safe, { value: "" }]);
  };

  return (
    <div className="flex flex-col gap-2">
      {safe.length === 0 && (
        <div className="rounded-md border border-dashed border-foreground/15 px-3 py-2 text-xs text-muted">
          No bullets yet.
        </div>
      )}
      {safe.map((bp, i) => {
        const isRewritten =
          !!bp.bulletid && !!rewrittenIds?.has(bp.bulletid);
        return (
          <div key={i} className="flex items-start gap-2">
            <span
              className={cn(
                "mt-2.5 size-1.5 shrink-0 rounded-full",
                isRewritten ? "bg-accent-gold" : "bg-ink",
              )}
              aria-hidden
            />
            <textarea
              value={bp.value}
              onChange={(e) => update(i, e.target.value)}
              placeholder={
                placeholder ?? "Describe an achievement or responsibility"
              }
              rows={2}
              className={cn(
                FIELD,
                "min-h-[64px] flex-1 resize-y leading-relaxed",
                isRewritten && YELLOW_FIELD,
              )}
            />
            <div className="mt-2 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => remove(i)}
                className="rounded p-1 text-muted transition-colors hover:bg-surface hover:text-accent-red"
                aria-label="Remove bullet"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        );
      })}
      <button
        type="button"
        onClick={add}
        className="inline-flex w-fit items-center gap-1 rounded-md border border-dashed border-foreground/20 px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-primary"
      >
        <Plus size={12} />
        {addLabel ?? "Add bullet"}
      </button>
    </div>
  );
}

// ---------- card for list items ----------

function ItemCard({
  title,
  onRemove,
  children,
}: {
  title: string;
  onRemove: () => void;
  children: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-foreground/10 bg-background/60 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium text-muted">{title}</span>
        <button
          type="button"
          onClick={onRemove}
          className="rounded p-1 text-muted transition-colors hover:bg-surface hover:text-accent-red"
          aria-label="Remove"
        >
          <Trash2 size={14} />
        </button>
      </div>
      {children}
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex w-fit items-center gap-1 rounded-md border border-dashed border-foreground/20 px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-primary"
    >
      <Plus size={12} />
      {label}
    </button>
  );
}

// ---------- main form ----------

const ICON = 14;

type ResumeEditFormProps = ResumeStateController & {
  highlights?: AtsHighlights;
};

export function ResumeEditForm(c: ResumeEditFormProps) {
  const { resume, highlights } = c;
  const rewrittenIds = useMemo(
    () => (highlights ? new Set(highlights.rewrittenBulletIds) : undefined),
    [highlights],
  );
  const addedSkillsLower = useMemo(
    () => (highlights ? new Set(highlights.addedSkills) : undefined),
    [highlights],
  );
  const summaryHighlighted = !!highlights?.summaryChanged;

  return (
    <div className="flex flex-col gap-3">
      {/* Personal Info */}
      <Section title="Personal Info" icon={<User size={ICON} />} defaultOpen>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Full name"
            value={resume.name}
            onChange={(e) => c.setField("name", e.target.value)}
            placeholder="Jane Doe"
          />
          <Input
            label="Email"
            type="email"
            value={resume.email}
            onChange={(e) => c.setField("email", e.target.value)}
            placeholder="jane@example.com"
          />
          <Input
            label="Phone"
            value={resume.phone ?? ""}
            onChange={(e) => c.setField("phone", e.target.value || undefined)}
            placeholder="+1 555 123 4567"
          />
          <Input
            label="Location"
            value={resume.location ?? ""}
            onChange={(e) => c.setField("location", e.target.value || undefined)}
            placeholder="Open to Relocation"
          />
        </div>
        <div className="mt-3 flex flex-col gap-3">
          <PrefixedInput
            label="LinkedIn"
            prefix="linkedin.com/"
            value={resume.links.linkedin?.url ?? ""}
            onChange={(v) =>
              c.setLink("linkedin", { text: "LinkedIn", url: v })
            }
            placeholder="username"
          />
          <PrefixedInput
            label="GitHub"
            prefix="github.com/"
            value={resume.links.github?.url ?? ""}
            onChange={(v) => c.setLink("github", { text: "GitHub", url: v })}
            placeholder="username"
          />
          <Input
            label="Other link"
            value={resume.links.other?.url ?? ""}
            onChange={(e) =>
              c.setLink("other", { text: "", url: e.target.value })
            }
            placeholder="https://…"
          />
        </div>
      </Section>

      {/* Summary */}
      <Section
        title="Summary"
        icon={<FileText size={ICON} />}
        defaultOpen={summaryHighlighted}
      >
        <Textarea
          value={resume.summary ?? ""}
          onChange={(e) => c.setField("summary", e.target.value || undefined)}
          placeholder="A short professional summary highlighting your strengths and goals."
          rows={4}
          className={cn(summaryHighlighted && YELLOW_FIELD)}
        />
      </Section>

      {/* Education */}
      <Section title="Education" icon={<GraduationCap size={ICON} />}>
        <div className="flex flex-col gap-4">
          {resume.education.map((edu, i) => (
            <ItemCard
              key={i}
              title={edu.schoolName || `Education #${i + 1}`}
              onRemove={() => c.removeEducation(i)}
            >
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Input
                  label="School"
                  value={edu.schoolName}
                  onChange={(e) =>
                    c.updateEducation(i, { schoolName: e.target.value })
                  }
                />
                <Input
                  label="Degree"
                  value={edu.degree}
                  onChange={(e) => c.updateEducation(i, { degree: e.target.value })}
                />
                <Input
                  label="Start"
                  value={edu.startDate ?? ""}
                  onChange={(e) =>
                    c.updateEducation(i, { startDate: e.target.value || undefined })
                  }
                  placeholder="Aug 2023"
                />
                <Input
                  label="End"
                  value={edu.endDate ?? ""}
                  onChange={(e) =>
                    c.updateEducation(i, { endDate: e.target.value || undefined })
                  }
                  placeholder="May 2025"
                />
                <Input
                  label="GPA"
                  value={edu.gpa ?? ""}
                  onChange={(e) =>
                    c.updateEducation(i, { gpa: e.target.value || undefined })
                  }
                  className="sm:col-span-2"
                />
              </div>
              <div className="mt-3">
                <div className="mb-1.5 text-xs font-medium text-stone-dark">
                  Relevant coursework
                </div>
                <StringChipList
                  values={edu.coursework}
                  onChange={(coursework) => c.updateEducation(i, { coursework })}
                  placeholder="Course"
                  addLabel="Add course"
                />
              </div>
            </ItemCard>
          ))}
          <AddButton label="Add education" onClick={c.addEducation} />
        </div>
      </Section>

      {/* Skills */}
      <Section
        title="Skills"
        icon={<Sparkles size={ICON} />}
        defaultOpen={!!addedSkillsLower && addedSkillsLower.size > 0}
      >
        <p className="mb-2 text-xs text-muted">
          Each chip becomes one entry in the comma-separated skills line.
        </p>
        <StringChipList
          values={resume.skills}
          onChange={(skills) => c.setField("skills", skills)}
          placeholder="Skill"
          addLabel="Add skill"
          highlightedLower={addedSkillsLower}
        />
      </Section>

      {/* Experience */}
      <Section title="Experience" icon={<Briefcase size={ICON} />}>
        <div className="flex flex-col gap-4">
          {resume.experience.map((exp, i) => (
            <ItemCard
              key={i}
              title={exp.jobTitle || exp.companyName || `Experience #${i + 1}`}
              onRemove={() => c.removeExperience(i)}
            >
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Input
                  label="Company"
                  value={exp.companyName}
                  onChange={(e) =>
                    c.updateExperience(i, { companyName: e.target.value })
                  }
                  className="sm:col-span-2"
                />
                <Input
                  label="Job title"
                  value={exp.jobTitle}
                  onChange={(e) =>
                    c.updateExperience(i, { jobTitle: e.target.value })
                  }
                />
                <Input
                  label="Job type"
                  value={exp.jobType ?? ""}
                  onChange={(e) =>
                    c.updateExperience(i, {
                      jobType: e.target.value || undefined,
                    })
                  }
                  placeholder="Full time"
                />
                <Input
                  label="Start"
                  value={exp.startDate ?? ""}
                  onChange={(e) =>
                    c.updateExperience(i, {
                      startDate: e.target.value || undefined,
                    })
                  }
                  placeholder="Jan 2024"
                />
                <Input
                  label="End"
                  value={exp.endDate ?? ""}
                  onChange={(e) =>
                    c.updateExperience(i, { endDate: e.target.value || undefined })
                  }
                  placeholder="Present"
                />
                <Input
                  label="Location"
                  value={exp.location ?? ""}
                  onChange={(e) =>
                    c.updateExperience(i, {
                      location: e.target.value || undefined,
                    })
                  }
                  className="sm:col-span-2"
                />
              </div>
              <div className="mt-3">
                <div className="mb-1.5 text-xs font-medium text-stone-dark">
                  Bullet points
                </div>
                <BulletList
                  values={exp.bulletPoints}
                  onChange={(bulletPoints) =>
                    c.updateExperience(i, { bulletPoints })
                  }
                  rewrittenIds={rewrittenIds}
                />
              </div>
            </ItemCard>
          ))}
          <AddButton label="Add experience" onClick={c.addExperience} />
        </div>
      </Section>

      {/* Projects */}
      <Section title="Projects" icon={<FolderGit2 size={ICON} />}>
        <div className="flex flex-col gap-4">
          {resume.projects.map((proj, i) => (
            <ItemCard
              key={i}
              title={proj.projectName || `Project #${i + 1}`}
              onRemove={() => c.removeProject(i)}
            >
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Input
                  label="Project name"
                  value={proj.projectName}
                  onChange={(e) =>
                    c.updateProject(i, { projectName: e.target.value })
                  }
                  className="sm:col-span-2"
                />
                <Input
                  label="Project URL"
                  value={proj.projectUrl ?? ""}
                  onChange={(e) =>
                    c.updateProject(i, {
                      projectUrl: e.target.value || undefined,
                    })
                  }
                  className="sm:col-span-2"
                />
                <Input
                  label="Start"
                  value={proj.startDate ?? ""}
                  onChange={(e) =>
                    c.updateProject(i, {
                      startDate: e.target.value || undefined,
                    })
                  }
                />
                <Input
                  label="End"
                  value={proj.endDate ?? ""}
                  onChange={(e) =>
                    c.updateProject(i, { endDate: e.target.value || undefined })
                  }
                />
              </div>
              <div className="mt-3">
                <div className="mb-1.5 text-xs font-medium text-stone-dark">
                  Bullet points
                </div>
                <BulletList
                  values={proj.bulletPoints}
                  onChange={(bulletPoints) =>
                    c.updateProject(i, { bulletPoints })
                  }
                  rewrittenIds={rewrittenIds}
                />
              </div>
            </ItemCard>
          ))}
          <AddButton label="Add project" onClick={c.addProject} />
        </div>
      </Section>

      {/* Achievements */}
      <Section title="Achievements" icon={<Trophy size={ICON} />}>
        <div className="flex flex-col gap-4">
          {resume.achievements.map((a, i) => (
            <ItemCard
              key={i}
              title={a.certificationName || `Achievement #${i + 1}`}
              onRemove={() => c.removeAchievement(i)}
            >
              <Input
                label="Title"
                value={a.certificationName}
                onChange={(e) =>
                  c.updateAchievement(i, { certificationName: e.target.value })
                }
                placeholder="Hackathon, award name, etc."
              />
              <div className="mt-3">
                <div className="mb-1.5 text-xs font-medium text-stone-dark">
                  Bullet points
                </div>
                <BulletList
                  values={a.bulletPoints}
                  onChange={(bulletPoints) =>
                    c.updateAchievement(i, { bulletPoints })
                  }
                />
              </div>
            </ItemCard>
          ))}
          <AddButton label="Add achievement" onClick={c.addAchievement} />
        </div>
      </Section>

      {/* Certifications */}
      <Section title="Certifications" icon={<Award size={ICON} />}>
        <div className="flex flex-col gap-4">
          {resume.certifications.map((cert, i) => (
            <ItemCard
              key={i}
              title={cert.certificationName || `Certification #${i + 1}`}
              onRemove={() => c.removeCertification(i)}
            >
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <Input
                    label="Certificate name"
                    value={cert.certificationName}
                    onChange={(e) =>
                      c.updateCertification(i, {
                        certificationName: e.target.value,
                      })
                    }
                  />
                  <Input
                    label="URL"
                    value={cert.credentialUrl ?? ""}
                    onChange={(e) =>
                      c.updateCertification(i, {
                        credentialUrl: e.target.value || undefined,
                      })
                    }
                    placeholder="https://…"
                  />
              </div>
            </ItemCard>
          ))}
          <AddButton label="Add certification" onClick={c.addCertification} />
        </div>
      </Section>

      {/* Languages */}
      <Section title="Languages" icon={<Languages size={ICON} />}>
        <StringChipList
          values={resume.languages}
          onChange={(languages) => c.setField("languages", languages)}
          placeholder="Language"
          addLabel="Add language"
        />
      </Section>
    </div>
  );
}

// Keep this export for any hypothetical consumer; harmless and unused.
export { Textarea };
