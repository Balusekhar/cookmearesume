import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ATS Keyword Scanner | CookMeAResume",
  description: "Analyze job descriptions to extract key skills and search terms for ATS optimization.",
};

export default function KeywordScannerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
