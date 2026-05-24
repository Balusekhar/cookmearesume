export function SectionDivider() {
  return (
    <div className="border-y border-border">
      <div
        aria-hidden="true"
        className="h-8 bg-[repeating-linear-gradient(135deg,var(--color-border)_0,var(--color-border)_1px,transparent_1px,transparent_10px)]"
      />
    </div>
  );
}
