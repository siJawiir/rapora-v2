import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageLoaderProps {
  message?: string;
  fullScreen?: boolean;
  className?: string;
}

export function PageLoader({
  message = "Memuat halaman...",
  fullScreen = false,
  className,
}: PageLoaderProps): React.JSX.Element {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 text-center",
        fullScreen ? "min-h-screen bg-background p-6" : "min-h-[45vh] p-6",
        className
      )}
    >
      <div className="flex size-11 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-2xs">
        <Loader2 className="size-5 animate-spin" />
      </div>
      <p className="text-sm font-medium text-muted-foreground">{message}</p>
    </div>
  );
}
