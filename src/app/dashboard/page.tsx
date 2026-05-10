import { Header } from "@/components/ui/header";

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <main className="relative flex max-w-screen flex-1 flex-col overflow-x-hidden pt-(--navbar-height)">
        <div className="container mx-auto py-10">
          <h1 className="text-3xl font-medium tracking-tight">Dashboard</h1>
          <p className="mt-4 text-muted">
            Welcome to your dashboard. This is where you can manage your resumes and job hunts.
          </p>
        </div>
      </main>
    </div>
  );
}
