"use client";

import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

// A4 = 8.27" × 11.69" at 96 DPI = 793.92 × 1122.24 px
const PAGE_WIDTH = "8.27in";
const PAGE_HEIGHT = "11.69in";
const PAGE_PADDING_X = "0.6in";
const PAGE_PADDING_Y = "0.7in";
const PAGE_WIDTH_PX = 794;
const PAGE_HEIGHT_PX = 1122;
const PAGE_PADDING_X_PX = 58; // 0.6in * 96
const PAGE_PADDING_Y_PX = 67; // 0.7in * 96
const PAGE_CONTENT_WIDTH_PX = PAGE_WIDTH_PX - PAGE_PADDING_X_PX * 2;
const PAGE_CONTENT_HEIGHT_PX = PAGE_HEIGHT_PX - PAGE_PADDING_Y_PX * 2;

const COVER_LETTER_FONT_STYLE: React.CSSProperties = {
  fontFamily: "var(--font-resume-serif), Georgia, 'Times New Roman', serif",
  color: "#000000",
  backgroundColor: "#ffffff",
};

type Block =
  | { kind: "header" }
  | { kind: "salutation" }
  | { kind: "paragraph"; text: string; index: number }
  | { kind: "signoff" };

function flatten(paragraphs: string[]): Block[] {
  return [
    { kind: "header" },
    { kind: "salutation" },
    ...paragraphs.map(
      (text, index) => ({ kind: "paragraph", text, index }) as Block,
    ),
    { kind: "signoff" },
  ];
}

function blockKey(b: Block): string {
  switch (b.kind) {
    case "header":
      return "header";
    case "salutation":
      return "salutation";
    case "paragraph":
      return `p-${b.index}`;
    case "signoff":
      return "signoff";
  }
}

// Greedy packer. Keep the salutation glued to the first body block that
// follows it, so we never orphan "Dear Hiring Manager," at the bottom of a
// page.
function packBlocks(
  blocks: Block[],
  heights: number[],
  maxHeight: number,
): number[][] {
  const pages: number[][] = [];
  let current: number[] = [];
  let used = 0;

  for (let i = 0; i < blocks.length; i++) {
    const h = heights[i] ?? 0;
    const block = blocks[i];
    const next = blocks[i + 1];

    const keepWithNext = block.kind === "salutation" && next !== undefined;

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

type Props = {
  name: string;
  email: string;
  phone: string;
  location: string;
  todayDate: string;
  paragraphs: string[];
};

type Header = {
  date: string;
  name: string;
  email: string;
  phone: string;
  location: string;
};

function HeaderBlock({ header }: { header: Header }) {
  return (
    <div className="flex flex-col gap-1 pb-8 text-[11pt] leading-[1.6]">
      <div>{header.date}</div>
      {header.name && <div>{header.name}</div>}
      {header.email && <div>{header.email}</div>}
      {header.phone && <div>{header.phone}</div>}
      {header.location && <div>{header.location}</div>}
    </div>
  );
}

function BlockNode({ block, header }: { block: Block; header: Header }) {
  switch (block.kind) {
    case "header":
      return <HeaderBlock header={header} />;
    case "salutation":
      return (
        <div className="pb-4 text-[11pt] leading-[1.6]">
          Dear Hiring Manager,
        </div>
      );
    case "paragraph":
      return (
        <p className="whitespace-pre-wrap pb-4 text-justify text-[11pt] leading-[1.6]">
          {block.text}
        </p>
      );
    case "signoff":
      return (
        <div className="pt-4 text-[11pt] leading-[1.6]">
          <div>Warm regards,</div>
          {header.name && <div>{header.name}</div>}
        </div>
      );
  }
}

export function CoverLetterPreview({
  name,
  email,
  phone,
  location,
  todayDate,
  paragraphs,
}: Props) {
  const todayFallback = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    [],
  );

  const trimmedDate = todayDate.trim();
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedPhone = phone.trim();
  const trimmedLocation = location.trim();

  const header: Header = {
    date: trimmedDate.length > 0 ? trimmedDate : todayFallback,
    name: trimmedName,
    email: trimmedEmail,
    phone: trimmedPhone,
    location: trimmedLocation,
  };

  const blocks = useMemo(() => flatten(paragraphs), [paragraphs]);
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
  }, [
    blocks,
    header.date,
    header.name,
    header.email,
    header.phone,
    header.location,
  ]);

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
        style={{ ...COVER_LETTER_FONT_STYLE, width: PAGE_CONTENT_WIDTH_PX }}
      >
        {blocks.map((b, i) => (
          <div
            key={blockKey(b)}
            ref={(el) => {
              mirrorRefs.current[i] = el;
            }}
          >
            <BlockNode block={b} header={header} />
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
              ...COVER_LETTER_FONT_STYLE,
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
                  <div key={blockKey(b)}>
                    <BlockNode block={b} header={header} />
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
