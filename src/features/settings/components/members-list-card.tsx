"use client";

import { UserCog } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ListSearchInput,
  PaginationBar,
} from "@/components/ui/pagination-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  EditMemberRolesDialog,
  type AssignableRoleOption,
  type MemberRoleTarget,
} from "@/features/settings/components/edit-member-roles-dialog";
import type { MembershipWithRelations } from "@/features/settings/repositories/settings.repository";
import { useClientPagination } from "@/hooks/use-client-pagination";
import { formatIndonesianDate } from "@/lib/utils";

interface MembersListCardProps {
  memberships: MembershipWithRelations[];
  roles: AssignableRoleOption[];
}

interface GroupedMember {
  userId: string;
  name: string;
  email: string;
  lastLoginAt: Date | null;
  roles: { id: string; key: string; name: string }[];
}

function groupMembershipsByUser(
  memberships: readonly MembershipWithRelations[]
): GroupedMember[] {
  const byUser = new Map<string, GroupedMember>();

  for (const m of memberships) {
    const existing = byUser.get(m.user.id);
    if (existing) {
      if (!existing.roles.some((r) => r.id === m.role.id)) {
        existing.roles.push({
          id: m.role.id,
          key: m.role.key,
          name: m.role.name,
        });
      }
      continue;
    }

    byUser.set(m.user.id, {
      userId: m.user.id,
      name: m.user.name,
      email: m.user.email,
      lastLoginAt: m.user.lastLoginAt,
      roles: [{ id: m.role.id, key: m.role.key, name: m.role.name }],
    });
  }

  return Array.from(byUser.values());
}

export function MembersListCard({
  memberships,
  roles,
}: MembersListCardProps): React.JSX.Element {
  const [editTarget, setEditTarget] = useState<MemberRoleTarget | null>(null);
  const grouped = useMemo(
    () => groupMembershipsByUser(memberships),
    [memberships]
  );

  const {
    search,
    setSearch,
    page,
    setPage,
    pageSize,
    setPageSize,
    paginatedItems,
    totalItems,
    totalPages,
  } = useClientPagination(grouped, {
    searchFilter: (m, q) =>
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.roles.some((r) => r.name.toLowerCase().includes(q)),
  });

  return (
    <>
      <Card className="overflow-hidden">
        <CardHeader className="space-y-3 border-b border-border pb-4">
          <CardTitle>Pengguna Aktif ({grouped.length})</CardTitle>
          <ListSearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari nama, email, atau peran..."
            totalCount={totalItems}
          />
        </CardHeader>
        <CardContent className="space-y-2.5 pt-4">
          {paginatedItems.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Tidak ada pengguna yang cocok dengan pencarian.
            </p>
          ) : (
            paginatedItems.map((m) => (
              <div
                key={m.userId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate text-sm font-medium text-foreground">
                    {m.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {m.email}
                    {m.lastLoginAt
                      ? ` · Login ${formatIndonesianDate(m.lastLoginAt)}`
                      : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {m.roles.map((r) => (
                    <StatusBadge key={r.id} status="active" label={r.name} />
                  ))}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 gap-1 rounded-lg px-2 text-xs"
                    onClick={() => {
                      setEditTarget({
                        userId: m.userId,
                        name: m.name,
                        email: m.email,
                        roleIds: m.roles.map((r) => r.id),
                      });
                    }}
                  >
                    <UserCog className="size-3.5" />
                    <span>Atur Role</span>
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
        <PaginationBar
          currentPage={page}
          pageSize={pageSize}
          totalItems={totalItems}
          totalPages={totalPages}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </Card>

      <EditMemberRolesDialog
        key={editTarget?.userId ?? "closed"}
        target={editTarget}
        roles={roles}
        onOpenChange={(open) => {
          if (!open) setEditTarget(null);
        }}
      />
    </>
  );
}
