import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit Resume | CookMeAResume",
  description: "Modify resume details, select templates, and preview your professional resume in real-time.",
};

export default function ResumeEditLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
