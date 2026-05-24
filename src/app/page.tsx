import { HeroSection } from "@/components/ui/heroSection";
import { Header } from "@/components/ui/header";
import { ProblemSection } from "@/components/ui/problemSection";

export function Landing() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="relative flex max-w-screen flex-1 flex-col overflow-x-hidden pt-(--navbar-height)">
        <HeroSection />
        <ProblemSection />
      </main>
    </div>
  );
}

export default Landing;
