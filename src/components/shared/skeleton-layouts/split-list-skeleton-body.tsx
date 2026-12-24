import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const LIST_SLOTS = [1, 2, 3, 4, 5];

export function SplitListSkeletonBody(): React.JSX.Element {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {[1, 2].map((panel) => (
        <Card key={panel} className="overflow-hidden">
          <CardHeader className="space-y-3 border-b border-border pb-4">
            <Skeleton className="h-5 w-40 rounded-md" />
            <Skeleton className="h-9 w-full rounded-full sm:w-64" />
          </CardHeader>
          <CardContent className="space-y-2.5 pt-4">
            {LIST_SLOTS.map((slot) => (
              <div
                key={slot}
                className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
              >
                <div className="space-y-2">
                  <Skeleton className="h-4 w-36 rounded-md" />
                  <Skeleton className="h-3 w-44 rounded-md" />
                </div>
                <Skeleton className="h-6 w-20 rounded-md" />
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
