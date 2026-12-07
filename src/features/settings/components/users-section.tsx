"use client";

import { Copy, MessageCircle, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InvitationDialog } from "@/features/settings/components/invitation-dialog";
import { InvitationsListCard } from "@/features/settings/components/invitations-list-card";
import { MembersListCard } from "@/features/settings/components/members-list-card";
import type {
  InvitationWithRelations,
  MembershipWithRelations,
} from "@/features/settings/repositories/settings.repository";
import { buildWhatsAppShareLink } from "@/server/notifications/channels";

interface UsersSectionProps {
  schoolName: string;
  roles: {
    id: string;
    key: string;
    name: string;
    description: string | null;
  }[];
  memberships: MembershipWithRelations[];
  invitations: InvitationWithRelations[];
  unlinkedStaff: {
    id: string;
    fullName: string;
    email: string | null;
    phone: string | null;
  }[];
  unlinkedStudents: { id: string; fullName: string; nisn: string | null }[];
  unlinkedGuardians: { id: string; fullName: string; phone: string | null }[];
}

export function UsersSection({
  schoolName,
  roles,
  memberships,
  invitations,
  unlinkedStaff,
  unlinkedStudents,
  unlinkedGuardians,
}: UsersSectionProps): React.JSX.Element {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [lastCreated, setLastCreated] = useState<{
    token: string;
    target: string;
  } | null>(null);

  function buildInviteUrl(token: string): string {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/invite/${token}`;
    }
    return `/invite/${token}`;
  }

  function handleCopyLink(token: string): void {
    const url = buildInviteUrl(token);
    void navigator.clipboard.writeText(url);
    toast.success("Tautan undangan disalin.");
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => { setDialogOpen(true); }}>
          <UserPlus className="size-4" />
          <span>Buat Undangan Akun</span>
        </Button>
      </div>

      {lastCreated && (
        <Card className="border-emerald-500/40 bg-emerald-500/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <div className="space-y-0.5">
              <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                Tautan Undangan Siap Dibagikan ({lastCreated.target})
              </p>
              <p className="text-xs text-muted-foreground">
                {buildInviteUrl(lastCreated.token)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => { handleCopyLink(lastCreated.token); }}
              >
                <Copy className="size-3.5" />
                <span>Salin Link</span>
              </Button>
              <Button
                size="sm"
                render={
                  <a
                    href={buildWhatsAppShareLink(
                      lastCreated.target,
                      `Undangan aktivasi akun Raport Digital ${schoolName}: ${buildInviteUrl(
                        lastCreated.token
                      )}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <MessageCircle className="size-3.5" />
                <span>Bagikan via WA</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <InvitationsListCard
          schoolName={schoolName}
          invitations={invitations}
          buildInviteUrl={buildInviteUrl}
          onCopyLink={handleCopyLink}
        />
        <MembersListCard memberships={memberships} roles={roles} />
      </div>

      <InvitationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        roles={roles}
        unlinkedStaff={unlinkedStaff}
        unlinkedStudents={unlinkedStudents}
        unlinkedGuardians={unlinkedGuardians}
        onCreatedToken={(token, target) => { setLastCreated({ token, target }); }}
      />
    </div>
  );
}
