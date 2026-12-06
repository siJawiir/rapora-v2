"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ListSearchInput,
  PaginationBar,
} from "@/components/ui/pagination-bar";
import { InvitationRowItem } from "@/features/settings/components/invitation-row-item";
import type { InvitationWithRelations } from "@/features/settings/repositories/settings.repository";
import { useClientPagination } from "@/hooks/use-client-pagination";

interface InvitationsListCardProps {
  schoolName: string;
  invitations: InvitationWithRelations[];
  buildInviteUrl: (token: string) => string;
  onCopyLink: (token: string) => void;
}

export function InvitationsListCard({
  schoolName,
  invitations,
  buildInviteUrl,
  onCopyLink,
}: InvitationsListCardProps): React.JSX.Element {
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
  } = useClientPagination(invitations, {
    searchFilter: (inv, q) => {
      const linkedName =
        inv.staff?.fullName ??
        inv.guardian?.fullName ??
        inv.student?.fullName ??
        "";
      return (
        inv.target.toLowerCase().includes(q) ||
        inv.role.name.toLowerCase().includes(q) ||
        linkedName.toLowerCase().includes(q)
      );
    },
  });

  const emptyMessage =
    invitations.length === 0
      ? "Belum ada undangan akun yang dikirim."
      : "Tidak ada undangan yang cocok dengan pencarian.";

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-3 border-b border-border pb-4">
        <div className="space-y-1">
          <CardTitle>Riwayat Undangan ({invitations.length})</CardTitle>
          <CardDescription>
            Klik Bagikan WA untuk mengirim tautan aktivasi secara gratis.
          </CardDescription>
        </div>
        {invitations.length > 0 && (
          <ListSearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari target, peran, atau nama..."
            totalCount={totalItems}
          />
        )}
      </CardHeader>
      <CardContent className="space-y-2.5 pt-4">
        {paginatedItems.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {emptyMessage}
          </p>
        ) : (
          paginatedItems.map((inv) => (
            <InvitationRowItem
              key={inv.id}
              invitation={inv}
              schoolName={schoolName}
              buildInviteUrl={buildInviteUrl}
              onCopyLink={onCopyLink}
            />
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
