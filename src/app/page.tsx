import { Scene } from "@/components/Scene";
import { PortfolioSection } from "@/components/PortfolioSection";

export default function Home() {
  return (
    <main className="relative z-10 w-full min-h-screen text-foreground">
      {/* <Scene /> */}
      <PortfolioSection />
    </main>
  );
}
