import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard Home | CookMeAResume",
  description: "Track your resume activity, view contribution stats, and quick-start new career documents.",
};

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
