import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tailor Resume | CookMeAResume",
  description: "Optimize and align your resume with specific job requirements using AI.",
};

export default function ResumeTailorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
