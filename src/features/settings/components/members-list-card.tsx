"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ListSearchInput,
  PaginationBar,
} from "@/components/ui/pagination-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import type { MembershipWithRelations } from "@/features/settings/repositories/settings.repository";
import { useClientPagination } from "@/hooks/use-client-pagination";
import { formatIndonesianDate } from "@/lib/utils";

interface MembersListCardProps {
  memberships: MembershipWithRelations[];
}

export function MembersListCard({
  memberships,
}: MembersListCardProps): React.JSX.Element {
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
  } = useClientPagination(memberships, {
    searchFilter: (m, q) =>
      m.user.name.toLowerCase().includes(q) ||
      m.user.email.toLowerCase().includes(q) ||
      m.role.name.toLowerCase().includes(q),
  });

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-3 border-b border-border pb-4">
        <CardTitle>Pengguna Aktif ({memberships.length})</CardTitle>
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
              key={m.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {m.user.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {m.user.email}
                </p>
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
  );
}
