import Link from "next/link";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";

export function LandingHeader(): React.JSX.Element {
  return (
    <header className="border-b border-border/70">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary-solid text-xs font-bold text-white">
            R
          </span>
          <span className="text-sm font-bold tracking-tight text-foreground">
            Rapora
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle variant="icon" />
          <Button
            size="sm"
            className="rounded-lg"
            render={<Link href="/login" />}
          >
            Masuk
          </Button>
        </div>
      </div>
    </header>
  );
}
