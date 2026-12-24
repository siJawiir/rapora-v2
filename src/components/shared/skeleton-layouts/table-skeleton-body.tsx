import { Skeleton } from "@/components/ui/skeleton";

const TABLE_ROWS = [1, 2, 3, 4, 5, 6, 7];

export function TableSkeletonBody(): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-[28px] border border-border bg-card shadow-2xs">
      <div className="flex flex-col gap-3 border-b border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-9 w-full rounded-full sm:w-64" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-28 rounded-full" />
          <Skeleton className="h-9 w-20 rounded-full" />
        </div>
      </div>

      <div className="divide-y divide-border">
        {TABLE_ROWS.map((row) => (
          <div key={row} className="grid grid-cols-4 items-center gap-4 px-4 py-3.5">
            <Skeleton className="h-4 w-4/5 rounded-md" />
            <Skeleton className="h-4 w-3/5 rounded-md" />
            <Skeleton className="h-4 w-2/3 rounded-md" />
            <Skeleton className="ml-auto h-7 w-20 rounded-full" />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-3">
        <Skeleton className="h-4 w-40 rounded-md" />
        <Skeleton className="h-8 w-44 rounded-full" />
      </div>
    </div>
  );
}
