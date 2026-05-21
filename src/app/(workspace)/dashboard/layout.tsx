import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Resumes | CookMeAResume",
  description: "Create, edit, duplicate, and manage your AI-generated resumes.",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
