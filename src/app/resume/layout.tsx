import { AuthGuard } from "@/components/auth-guard";

export default function ResumeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthGuard>{children}</AuthGuard>;
}
