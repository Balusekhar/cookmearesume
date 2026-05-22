import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Interviews | CookMeAResume",
  description:
    "Practice job interviews on any topic, JD, or tech stack — and get scored feedback.",
};

export default function InterviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
