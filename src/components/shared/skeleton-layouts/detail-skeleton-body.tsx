import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const FIELD_SLOTS = [1, 2, 3, 4, 5];
const LIST_SLOTS = [1, 2, 3];

export function DetailSkeletonBody(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader className="border-b border-border pb-4">
            <Skeleton className="h-5 w-36 rounded-md" />
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            {FIELD_SLOTS.map((slot) => (
              <div key={slot} className="flex items-center justify-between gap-4">
                <Skeleton className="h-3.5 w-24 rounded-md" />
                <Skeleton className="h-4 w-36 rounded-md" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="border-b border-border pb-4">
            <Skeleton className="h-5 w-48 rounded-md" />
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            {LIST_SLOTS.map((slot) => (
              <div
                key={slot}
                className="flex items-center justify-between gap-3 rounded-lg border border-border p-3.5"
              >
                <div className="space-y-2">
                  <Skeleton className="h-4 w-44 rounded-md" />
                  <Skeleton className="h-3 w-32 rounded-md" />
                </div>
                <Skeleton className="h-8 w-24 rounded-full" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="border-b border-border pb-4">
          <Skeleton className="h-5 w-40 rounded-md" />
        </CardHeader>
        <CardContent className="space-y-3 pt-4">
          {LIST_SLOTS.map((slot) => (
            <Skeleton key={slot} className="h-14 w-full rounded-lg" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
