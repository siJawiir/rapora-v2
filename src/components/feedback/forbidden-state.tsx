import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ForbiddenStateProps {
  title?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  className?: string;
}

export function ForbiddenState({
  title = "Akses dibatasi",
  description = "Anda tidak memiliki izin untuk membuka halaman atau tindakan ini.",
  backHref = "/app",
  backLabel = "Kembali ke Beranda",
  className,
}: ForbiddenStateProps): React.JSX.Element {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[28px] border border-border bg-card p-10 text-center shadow-2xs",
        className
      )}
    >
      <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-amber-500/12 text-amber-600 dark:text-amber-400">
        <ShieldAlert className="size-6" />
      </div>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
      <Button
        variant="outline"
        size="sm"
        className="mt-5"
        render={<Link href={backHref} />}
      >
        {backLabel}
      </Button>
    </div>
  );
}
