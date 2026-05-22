"use client";

type Props = {
  active: boolean;
  amplitude: number;
};

export function AmbientWave({ active, amplitude }: Props) {
  const amp = Math.max(0, Math.min(1, amplitude));
  const baseOpacity = active ? 0.85 : 0.22;

  const blob = (
    gradient: string,
    drift: string,
    duration: string,
    baseScale: number,
    ampScale: number,
    opacity: number,
    blend?: "screen" | "normal",
  ) => ({
    background: gradient,
    animation: `${drift} ${duration} ease-in-out infinite`,
    transform: `scale(${baseScale + amp * ampScale})`,
    transition: "transform 120ms ease-out",
    mixBlendMode: blend ?? "normal",
    opacity,
  });

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-700"
      style={{ opacity: baseOpacity }}
    >
      <div
        className="absolute -inset-[25%] rounded-full blur-3xl"
        style={blob(
          "radial-gradient(circle at 30% 35%, var(--color-primary) 0%, transparent 55%)",
          "wave-drift-a",
          "9s",
          1,
          0.35,
          1,
        )}
      />
      <div
        className="absolute -inset-[25%] rounded-full blur-3xl"
        style={blob(
          "radial-gradient(circle at 70% 40%, var(--color-primary-hover) 0%, transparent 55%)",
          "wave-drift-b",
          "11s",
          1.05,
          0.45,
          0.9,
          "screen",
        )}
      />
      <div
        className="absolute -inset-[25%] rounded-full blur-3xl"
        style={blob(
          "radial-gradient(circle at 50% 80%, var(--color-accent-yellow) 0%, transparent 55%)",
          "wave-drift-c",
          "13s",
          0.95,
          0.4,
          0.55,
          "screen",
        )}
      />
      <div
        className="absolute -inset-[25%] rounded-full blur-3xl"
        style={blob(
          "radial-gradient(circle at 80% 75%, var(--color-accent-red) 0%, transparent 55%)",
          "wave-drift-b",
          "17s",
          1,
          0.3,
          0.5,
          "screen",
        )}
      />
    </div>
  );
}
