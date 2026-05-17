import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-background px-6 text-center">
      <p className="text-xs font-medium uppercase tracking-wider text-muted">
        404
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        The page you&apos;re looking for doesn&apos;t exist or hasn&apos;t been
        built yet.
      </p>
      <Link
        href="/home"
        className="mt-6 inline-flex items-center gap-2 rounded-md border border-primary-dark bg-primary px-4 py-2 text-sm font-medium text-white shadow-[inset_0px_-2px_0px_rgba(255,255,255,0.25),inset_0px_2px_0px_rgba(255,255,255,0.25)] transition-colors hover:bg-primary-hover"
      >
        Back to home
      </Link>
    </div>
  );
}
