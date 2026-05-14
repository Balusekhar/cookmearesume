"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { AtsHighlights } from "@/types/ats";
import type {
  AcheivementItem,
  BulletPoint,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResumeSchema,
} from "@/types/resume";

// A4 = 8.27" × 11.69" at 96 DPI = 793.92 × 1122.24 px
const PAGE_WIDTH = "8.27in";
const PAGE_HEIGHT = "11.69in";
const PAGE_PADDING_X = "0.5in";
const PAGE_PADDING_Y = "0.3in";
const PAGE_WIDTH_PX = 794;
const PAGE_HEIGHT_PX = 1122;
const PAGE_PADDING_X_PX = 48;
const PAGE_PADDING_Y_PX = 29;
const PAGE_CONTENT_WIDTH_PX = PAGE_WIDTH_PX - PAGE_PADDING_X_PX * 2;
const PAGE_CONTENT_HEIGHT_PX = PAGE_HEIGHT_PX - PAGE_PADDING_Y_PX * 2;

const RESUME_FONT_STYLE: React.CSSProperties = {
  fontFamily: "var(--font-resume-serif), Georgia, 'Times New Roman', serif",
  color: "#000000",
  backgroundColor: "#ffffff",
};

// ---------- block model ----------

type Block =
  | { kind: "header" }
  | { kind: "section-title"; label: string }
  | { kind: "summary"; text: string }
  | { kind: "education"; data: EducationItem }
  | { kind: "skills"; skills: string[] }
  | { kind: "experience-header"; data: ExperienceItem; parentIndex: number }
  | { kind: "experience-bullet"; bullet: BulletPoint; parentIndex: number; index: number }
  | { kind: "project-header"; data: ProjectItem; parentIndex: number }
  | { kind: "project-bullet"; bullet: BulletPoint; parentIndex: number; index: number }
  | { kind: "certification"; data: CertificationItem }
  | { kind: "achievement-header"; data: AcheivementItem; parentIndex: number }
  | {
      kind: "achievement-bullet";
      bullet: BulletPoint;
      parentIndex: number;
      index: number;
    }
  | { kind: "languages"; languages: string[] };

function flatten(resume: ResumeSchema): Block[] {
  const blocks: Block[] = [{ kind: "header" }];

  if (resume.summary && resume.summary.trim().length > 0) {
    blocks.push({ kind: "section-title", label: "Summary" });
    blocks.push({ kind: "summary", text: resume.summary });
  }
  if (resume.education.length > 0) {
    blocks.push({ kind: "section-title", label: "Education" });
    for (const e of resume.education) blocks.push({ kind: "education", data: e });
  }
  if (resume.skills.length > 0) {
    blocks.push({ kind: "section-title", label: "Skills" });
    blocks.push({ kind: "skills", skills: resume.skills });
  }
  if (resume.experience.length > 0) {
    blocks.push({ kind: "section-title", label: "Experience" });
    resume.experience.forEach((exp, parentIndex) => {
      blocks.push({ kind: "experience-header", data: exp, parentIndex });
      exp.bulletPoints.forEach((b, index) =>
        blocks.push({
          kind: "experience-bullet",
          bullet: b,
          parentIndex,
          index,
        }),
      );
    });
  }
  if (resume.projects.length > 0) {
    blocks.push({ kind: "section-title", label: "Projects" });
    resume.projects.forEach((proj, parentIndex) => {
      blocks.push({ kind: "project-header", data: proj, parentIndex });
      proj.bulletPoints.forEach((b, index) =>
        blocks.push({
          kind: "project-bullet",
          bullet: b,
          parentIndex,
          index,
        }),
      );
    });
  }
  if (resume.achievements.length > 0) {
    blocks.push({ kind: "section-title", label: "Achievements" });
    resume.achievements.forEach((a, parentIndex) => {
      blocks.push({ kind: "achievement-header", data: a, parentIndex });
      a.bulletPoints.forEach((b, index) =>
        blocks.push({
          kind: "achievement-bullet",
          bullet: b,
          parentIndex,
          index,
        }),
      );
    });
  }
  if (resume.certifications.length > 0) {
    blocks.push({ kind: "section-title", label: "Certifications" });
    for (const c of resume.certifications)
      blocks.push({ kind: "certification", data: c });
  }
  if (resume.languages.length > 0) {
    blocks.push({ kind: "section-title", label: "Languages" });
    blocks.push({ kind: "languages", languages: resume.languages });
  }
  return blocks;
}

function blockKey(b: Block, i: number): string {
  switch (b.kind) {
    case "header":
      return "header";
    case "section-title":
      return `section-${b.label}`;
    case "summary":
      return "summary";
    case "education":
      return `edu-${i}`;
    case "skills":
      return "skills";
    case "experience-header":
      return `exp-h-${b.parentIndex}`;
    case "experience-bullet":
      return `exp-b-${b.parentIndex}-${b.index}`;
    case "project-header":
      return `proj-h-${b.parentIndex}`;
    case "project-bullet":
      return `proj-b-${b.parentIndex}-${b.index}`;
    case "certification":
      return `cert-${i}`;
    case "achievement-header":
      return `ach-h-${b.parentIndex}`;
    case "achievement-bullet":
      return `ach-b-${b.parentIndex}-${b.index}`;
    case "languages":
      return "languages";
  }
}

// Greedy packer: keep section titles + item headers attached to their next block.
function packBlocks(
  blocks: Block[],
  heights: number[],
  maxHeight: number,
): number[][] {
  const pages: number[][] = [];
  let current: number[] = [];
  let used = 0;

  const isTitle = (b: Block) => b.kind === "section-title";
  const isItemHeader = (b: Block) =>
    b.kind === "experience-header" ||
    b.kind === "project-header" ||
    b.kind === "achievement-header";

  const followsHeader = (h: Block, n: Block): boolean => {
    if (h.kind === "experience-header")
      return n.kind === "experience-bullet" && n.parentIndex === h.parentIndex;
    if (h.kind === "project-header")
      return n.kind === "project-bullet" && n.parentIndex === h.parentIndex;
    if (h.kind === "achievement-header")
      return (
        n.kind === "achievement-bullet" && n.parentIndex === h.parentIndex
      );
    return false;
  };

  for (let i = 0; i < blocks.length; i++) {
    const h = heights[i] ?? 0;
    const block = blocks[i];
    const next = blocks[i + 1];

    const keepWithNext =
      (isTitle(block) && next !== undefined) ||
      (isItemHeader(block) && next !== undefined && followsHeader(block, next));

    if (keepWithNext) {
      const nextH = heights[i + 1] ?? 0;
      if (used + h + nextH > maxHeight && current.length > 0) {
        pages.push(current);
        current = [];
        used = 0;
      }
      current.push(i);
      used += h;
      continue;
    }

    if (used + h > maxHeight && current.length > 0) {
      pages.push(current);
      current = [];
      used = 0;
    }
    current.push(i);
    used += h;
  }
  if (current.length > 0) pages.push(current);
  return pages;
}

// ---------- rendering ----------

function fmtRange(a?: string, b?: string): string {
  if (a && b) return `${a} – ${b}`;
  return a || b || "";
}

function BulletLine({
  text,
  highlighted = false,
}: {
  text: string;
  highlighted?: boolean;
}) {
  // Spacing via padding-top so it's counted in offsetHeight.
  return (
    <div
      className={cn(
        "flex gap-2 pt-0.5 text-[10pt] leading-[1.2]",
        highlighted && "bg-accent-yellow/30 print:bg-transparent",
      )}
    >
      <span aria-hidden className="select-none">
        •
      </span>
      <span className="flex-1 whitespace-pre-wrap">{text}</span>
    </div>
  );
}

function LinkedInIcon({ size = 10 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.063 2.063 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function GitHubIcon({ size = 10 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function HeaderBlock({ resume }: { resume: ResumeSchema }) {
  const items: ReactNode[] = [];
  if (resume.email)
    items.push(
      <span key="email" className="inline-flex items-center gap-1">
        <Mail size={10} aria-hidden /> {resume.email}
      </span>,
    );
  if (resume.phone)
    items.push(
      <span key="phone" className="inline-flex items-center gap-1">
        <Phone size={10} aria-hidden /> {resume.phone}
      </span>,
    );
  if (resume.location)
    items.push(
      <span key="loc" className="inline-flex items-center gap-1">
        <MapPin size={10} aria-hidden /> {resume.location}
      </span>,
    );
  if (resume.links.linkedin?.url)
    items.push(
      <span key="li" className="inline-flex items-center gap-1">
        <LinkedInIcon size={10} /> linkedin.com/{resume.links.linkedin.url}
      </span>,
    );
  if (resume.links.github?.url)
    items.push(
      <span key="gh" className="inline-flex items-center gap-1">
        <GitHubIcon size={10} /> github.com/{resume.links.github.url}
      </span>,
    );
  if (resume.links.other?.url)
    items.push(<span key="other">{resume.links.other.url}</span>);

  return (
    <div className="pb-1 text-center">
      <div className="text-[18pt] font-bold uppercase leading-[1.15] tracking-wide">
        {resume.name || "Your Name"}
      </div>
      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 pt-0.5 text-[9.5pt]">
          {items.map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </div>
      )}
    </div>
  );
}

function BlockNode({
  block,
  resume,
  highlightedIds,
  summaryHighlighted,
  highlightedSkillsLower,
}: {
  block: Block;
  resume: ResumeSchema;
  highlightedIds?: Set<string>;
  summaryHighlighted?: boolean;
  highlightedSkillsLower?: Set<string>;
}) {
  switch (block.kind) {
    case "header":
      return <HeaderBlock resume={resume} />;
    case "section-title":
      return (
        <div className="border-b border-black pt-1.5 pb-0.5 text-[10.5pt] font-bold uppercase tracking-wide leading-[1.15]">
          {block.label}
        </div>
      );
    case "summary":
      return (
        <div
          className={cn(
            "pt-0.5 text-[10pt] leading-[1.2] whitespace-pre-wrap",
            summaryHighlighted && "bg-accent-yellow/30 print:bg-transparent",
          )}
        >
          {block.text}
        </div>
      );
    case "education": {
      const e = block.data;
      const dates = fmtRange(e.startDate, e.endDate);
      return (
        <div className="pt-0.5 leading-[1.2]">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[10.5pt] font-semibold">{e.schoolName}</span>
            {dates && <span className="text-[9.5pt] italic">{dates}</span>}
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[10pt] italic">{e.degree}</span>
            {e.gpa && <span className="text-[9.5pt] italic">GPA: {e.gpa}</span>}
          </div>
          {e.coursework.length > 0 && (
            <div className="text-[9.5pt] leading-[1.2]">
              <span className="font-semibold">Relevant Coursework: </span>
              {e.coursework.join(", ")}.
            </div>
          )}
        </div>
      );
    }
    case "skills":
      return (
        <div className="pt-0.5 text-[10pt] leading-[1.2]">
          {block.skills.map((skill, i) => {
            const isAdded = !!highlightedSkillsLower?.has(
              skill.trim().toLowerCase(),
            );
            return (
              <span key={i}>
                <span
                  className={cn(
                    isAdded && "bg-accent-yellow/30 print:bg-transparent",
                  )}
                >
                  {skill}
                </span>
                {i < block.skills.length - 1 ? ", " : ""}
              </span>
            );
          })}
        </div>
      );
    case "experience-header": {
      const e = block.data;
      const dates = fmtRange(e.startDate, e.endDate);
      const titleLine = e.jobType
        ? `${e.jobTitle} · ${e.jobType}`
        : e.jobTitle;
      return (
        <div className="pt-1 leading-[1.2]">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[11pt] font-bold">{e.companyName}</span>
            {dates && <span className="text-[9.5pt] italic">{dates}</span>}
          </div>
          <div className="flex items-baseline justify-between gap-3 text-[10pt] italic">
            <span>{titleLine}</span>
            {e.location && <span>{e.location}</span>}
          </div>
        </div>
      );
    }
    case "experience-bullet":
      return (
        <BulletLine
          text={block.bullet.value}
          highlighted={
            !!block.bullet.bulletid &&
            !!highlightedIds?.has(block.bullet.bulletid)
          }
        />
      );
    case "project-header": {
      const p = block.data;
      const dates = fmtRange(p.startDate, p.endDate);
      return (
        <div className="pt-1 leading-[1.2]">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[10.5pt]">
              <span className="font-semibold">{p.projectName}</span>
              {p.projectUrl && (
                <span>
                  {" "}
                  – <span className="underline">{p.projectUrl}</span>
                </span>
              )}
            </span>
            {dates && <span className="text-[9.5pt] italic">{dates}</span>}
          </div>
        </div>
      );
    }
    case "project-bullet":
      return (
        <BulletLine
          text={block.bullet.value}
          highlighted={
            !!block.bullet.bulletid &&
            !!highlightedIds?.has(block.bullet.bulletid)
          }
        />
      );
    case "certification": {
      const c = block.data;
      return (
        <div className="pt-1 leading-[1.2]">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[10.5pt] font-semibold">{c.certificationName}</span>
            {c.credentialUrl && (
              <span className="text-[10pt] underline">{c.credentialUrl}</span>
            )}
          </div>
        </div>
      );
    }
    case "achievement-header":
      return (
        <div className="pt-1 text-[10.5pt] font-semibold leading-[1.2]">
          {block.data.certificationName}
        </div>
      );
    case "achievement-bullet":
      return <BulletLine text={block.bullet.value} />;
    case "languages":
      return (
        <div className="pt-0.5 text-[10pt] leading-[1.2]">
          {block.languages.join(", ")}
        </div>
      );
  }
}

// ---------- main component ----------

export function ResumePreview({
  resume,
  highlights,
}: {
  resume: ResumeSchema;
  highlights?: AtsHighlights;
}) {
  const blocks = useMemo(() => flatten(resume), [resume]);
  const highlightedIds = useMemo(
    () =>
      highlights ? new Set(highlights.rewrittenBulletIds) : undefined,
    [highlights],
  );
  const highlightedSkillsLower = useMemo(
    () => (highlights ? new Set(highlights.addedSkills) : undefined),
    [highlights],
  );
  const summaryHighlighted = !!highlights?.summaryChanged;
  const mirrorRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [pages, setPages] = useState<number[][]>(() => [
    blocks.map((_, i) => i),
  ]);

  useLayoutEffect(() => {
    const heights = blocks.map((_, i) => {
      const el = mirrorRefs.current[i];
      return el ? el.offsetHeight : 0;
    });
    const next = packBlocks(blocks, heights, PAGE_CONTENT_HEIGHT_PX);
    setPages(next.length > 0 ? next : [[]]);
  }, [blocks]);

  // `pages` may be stale relative to `blocks` for one render after `resume`
  // changes (state updates trail layout-effect remeasures). Filter to valid
  // indices and backfill any blocks not yet covered to avoid undefined access.
  const safePages = useMemo(() => {
    const result = pages
      .map((idxs) => idxs.filter((i) => i >= 0 && i < blocks.length))
      .filter((idxs) => idxs.length > 0);
    const covered = new Set<number>();
    for (const idxs of result) for (const i of idxs) covered.add(i);
    const missing: number[] = [];
    for (let i = 0; i < blocks.length; i++) {
      if (!covered.has(i)) missing.push(i);
    }
    if (missing.length > 0) {
      if (result.length === 0) result.push(missing);
      else result[result.length - 1].push(...missing);
    }
    return result.length > 0 ? result : [[]];
  }, [pages, blocks]);

  return (
    <div className="flex flex-col items-center">
      {/* Hidden mirror — used purely for height measurement */}
      <div
        aria-hidden
        className="pointer-events-none invisible absolute left-[-99999px] top-0"
        style={{ ...RESUME_FONT_STYLE, width: PAGE_CONTENT_WIDTH_PX }}
      >
        {blocks.map((b, i) => (
          <div
            key={blockKey(b, i)}
            ref={(el) => {
              mirrorRefs.current[i] = el;
            }}
          >
            <BlockNode
              block={b}
              resume={resume}
              highlightedIds={highlightedIds}
              summaryHighlighted={summaryHighlighted}
              highlightedSkillsLower={highlightedSkillsLower}
            />
          </div>
        ))}
      </div>

      {/* Visible paginated output */}
      <div className="resume-print-root flex flex-col items-center gap-6 print:gap-0">
        {safePages.map((idxs, pageIdx) => (
          <div
            key={pageIdx}
            className="resume-page overflow-hidden shadow-sm ring-1 ring-foreground/5 print:shadow-none print:ring-0"
            style={{
              ...RESUME_FONT_STYLE,
              width: PAGE_WIDTH,
              height: PAGE_HEIGHT,
              padding: `${PAGE_PADDING_Y} ${PAGE_PADDING_X}`,
            }}
          >
            <div style={{ width: "100%", height: "100%" }}>
              {idxs.map((i) => {
                const b = blocks[i];
                if (!b) return null;
                return (
                  <div key={blockKey(b, i)}>
                    <BlockNode
                      block={b}
                      resume={resume}
                      highlightedIds={highlightedIds}
                      summaryHighlighted={summaryHighlighted}
                      highlightedSkillsLower={highlightedSkillsLower}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
