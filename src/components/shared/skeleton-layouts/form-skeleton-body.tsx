import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const FORM_FIELDS = [1, 2, 3, 4, 5, 6];

export function FormSkeletonBody(): React.JSX.Element {
  return (
    <Card>
      <CardHeader className="space-y-2 border-b border-border pb-4">
        <Skeleton className="h-5 w-48 rounded-md" />
        <Skeleton className="h-3.5 w-72 rounded-md" />
      </CardHeader>
      <CardContent className="space-y-5 pt-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {FORM_FIELDS.map((field) => (
            <div key={field} className="space-y-2">
              <Skeleton className="h-3.5 w-28 rounded-md" />
              <Skeleton className="h-10 w-full rounded-full" />
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Skeleton className="h-9 w-28 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}
