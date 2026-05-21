import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit Cover Letter | CookMeAResume",
  description: "Review, edit, and refine your custom cover letter.",
};

export default function CoverLetterEditLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
