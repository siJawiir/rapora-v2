import Link from "next/link";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";

interface AuthPageShellProps {
  title: string;
  subtitle: string;
  headerHref: string;
  headerLabel: string;
  topSlot?: React.ReactNode;
  children: React.ReactNode;
}

export function AuthPageShell({
  title,
  subtitle,
  headerHref,
  headerLabel,
  topSlot,
  children,
}: AuthPageShellProps): React.JSX.Element {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="border-b border-border/70 bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-full bg-primary-solid text-xs font-bold text-white shadow-2xs">
              R
            </span>
            <span className="text-sm font-bold tracking-tight text-foreground">
              Rapora
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle variant="icon" />
            <Button
              variant="ghost"
              size="header"
              render={<Link href={headerHref} />}
            >
              {headerLabel}
            </Button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-[400px]">
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            Portal Akademik
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-[-0.025em] text-foreground">
            {title}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {subtitle}
          </p>

          {topSlot}

          <div className="mt-5 rounded-[28px] border border-border bg-card p-6 shadow-2xs">
            {children}
          </div>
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
