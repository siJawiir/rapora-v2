import { LandingHeader } from "@/features/landing/components/landing-header";
import { LandingHeroCopy } from "@/features/landing/components/landing-hero-copy";
import { LandingVerifyCard } from "@/features/landing/components/landing-verify-card";

export default function HomePage(): React.JSX.Element {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <LandingHeader />

      <main className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 content-center items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <LandingHeroCopy />
        </div>
        <div className="lg:col-span-5">
          <LandingVerifyCard />
        </div>
      </main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-5xl items-center justify-center px-4 py-4 text-center text-xs text-muted-foreground sm:px-6">
          <span>&copy; 2026 Rapora v2 by Zatzet</span>
        </div>
      </footer>
    </div>
  );
}
