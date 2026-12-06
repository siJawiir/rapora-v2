import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const KPI_SLOTS = [1, 2, 3, 4];
const ROW_SLOTS = [1, 2, 3];

export function DashboardSkeletonBody(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_SLOTS.map((slot) => (
          <Card key={slot}>
            <CardContent className="space-y-3 p-5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3.5 w-24 rounded-md" />
                <Skeleton className="size-8 rounded-lg" />
              </div>
              <Skeleton className="h-7 w-16 rounded-md" />
              <Skeleton className="h-3 w-32 rounded-md" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {[1, 2].map((col) => (
          <Card key={col}>
            <CardHeader className="border-b border-border pb-4">
              <Skeleton className="h-5 w-44 rounded-md" />
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              {ROW_SLOTS.map((row) => (
                <div
                  key={row}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
                >
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-36 rounded-md" />
                    <Skeleton className="h-3 w-24 rounded-md" />
                  </div>
                  <Skeleton className="h-6 w-16 rounded-md" />
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
