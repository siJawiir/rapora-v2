import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import type { MembershipWithRelations } from "@/features/settings/repositories/settings.repository";
import { formatIndonesianDate } from "@/lib/utils";

interface MembersListCardProps {
  memberships: MembershipWithRelations[];
}

export function MembersListCard({
  memberships,
}: MembersListCardProps): React.JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          Pengguna Aktif ({memberships.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {memberships.map((m) => (
          <div
            key={m.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-border/70 p-3 text-xs"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold text-foreground">
                {m.user.name}
              </p>
              <p className="truncate text-muted-foreground">{m.user.email}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <StatusBadge status="active" label={m.role.name} />
              {m.user.lastLoginAt && (
                <span className="text-xs text-muted-foreground">
                  Login {formatIndonesianDate(m.user.lastLoginAt)}
                </span>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
