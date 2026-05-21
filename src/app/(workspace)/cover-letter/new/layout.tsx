import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Cover Letter | CookMeAResume",
  description: "Generate a custom, tailored cover letter based on your resume and job description using AI.",
};

export default function CoverLetterNewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
