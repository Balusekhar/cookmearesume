import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Cover Letters | CookMeAResume",
  description: "Generate, edit, and organize tailored cover letters for your job applications.",
};

export default function CoverLettersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
