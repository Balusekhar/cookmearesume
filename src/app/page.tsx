import { FaqSection } from "@/components/ui/faqSection";
import { FeaturesSection } from "@/components/ui/featuresSection";
import { FinalCtaSection } from "@/components/ui/finalCta";
import { FixSection } from "@/components/ui/fixSection";
import { Footer } from "@/components/ui/footer";
import { Header } from "@/components/ui/header";
import { HeroSection } from "@/components/ui/heroSection";
import { HowItWorksSection } from "@/components/ui/howItWorksSection";
import { PricingSection } from "@/components/ui/pricingSection";
import { ProblemSection } from "@/components/ui/problemSection";
import { SectionDivider } from "@/components/ui/section-divider";

export function Landing() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="relative flex max-w-screen flex-1 flex-col overflow-x-hidden pt-(--navbar-height)">
        <HeroSection />
        <ProblemSection />
        <FixSection />
        <SectionDivider />
        <FeaturesSection />
        <SectionDivider />
        <HowItWorksSection />
        <SectionDivider />
        <PricingSection />
        <SectionDivider />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  );
}

export default Landing;
