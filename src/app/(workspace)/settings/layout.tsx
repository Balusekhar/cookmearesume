import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings | CookMeAResume",
  description: "Manage your active sessions, billing, and account.",
};

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
