import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const CARD_SLOTS = [1, 2, 3, 4, 5, 6];

export function CardsSkeletonBody(): React.JSX.Element {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {CARD_SLOTS.map((slot) => (
        <Card key={slot}>
          <CardHeader className="space-y-2 pb-3">
            <Skeleton className="h-5 w-24 rounded-md" />
            <Skeleton className="h-6 w-36 rounded-md" />
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-4/5 rounded-md" />
            <Skeleton className="h-4 w-1/2 rounded-md" />
            <Skeleton className="h-9 w-full rounded-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
