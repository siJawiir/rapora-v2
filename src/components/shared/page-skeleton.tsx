import { Loader2 } from "lucide-react";
import { CardsSkeletonBody } from "@/components/shared/skeleton-layouts/cards-skeleton-body";
import { DashboardSkeletonBody } from "@/components/shared/skeleton-layouts/dashboard-skeleton-body";
import { DetailSkeletonBody } from "@/components/shared/skeleton-layouts/detail-skeleton-body";
import { FormSkeletonBody } from "@/components/shared/skeleton-layouts/form-skeleton-body";
import { SplitListSkeletonBody } from "@/components/shared/skeleton-layouts/split-list-skeleton-body";
import { TableSkeletonBody } from "@/components/shared/skeleton-layouts/table-skeleton-body";
import { Skeleton } from "@/components/ui/skeleton";

export type PageSkeletonVariant =
  | "dashboard"
  | "table"
  | "detail"
  | "cards"
  | "form"
  | "split-list";

interface PageSkeletonProps {
  variant?: PageSkeletonVariant;
  message?: string;
}

function renderBody(variant: PageSkeletonVariant): React.JSX.Element {
  switch (variant) {
    case "dashboard":
      return <DashboardSkeletonBody />;
    case "table":
      return <TableSkeletonBody />;
    case "detail":
      return <DetailSkeletonBody />;
    case "cards":
      return <CardsSkeletonBody />;
    case "form":
      return <FormSkeletonBody />;
    case "split-list":
      return <SplitListSkeletonBody />;
  }
}

export function PageSkeleton({
  variant = "detail",
  message = "Memuat halaman...",
}: PageSkeletonProps): React.JSX.Element {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-6 w-52 rounded-md" />
          <Skeleton className="h-4 w-80 max-w-full rounded-md" />
        </div>
        <span
          role="status"
          aria-live="polite"
          className="inline-flex items-center gap-2 self-start rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-2xs sm:self-auto"
        >
          <Loader2 className="size-3.5 animate-spin text-primary" />
          <span>{message}</span>
        </span>
      </div>

      {renderBody(variant)}
    </div>
  );
}
