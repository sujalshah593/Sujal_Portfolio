import { Scene } from "@/components/Scene";
import { PortfolioSection } from "@/components/PortfolioSection";

export default function Home() {
  return (
    <main className="w-full min-h-screen bg-background text-foreground">
      {/* <Scene /> */}
      <PortfolioSection />
    </main>
  );
}
