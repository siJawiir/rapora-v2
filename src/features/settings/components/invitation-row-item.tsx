"use client";

import { CheckCircle2, Copy, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { InvitationWithRelations } from "@/features/settings/repositories/settings.repository";
import { buildWhatsAppShareLink } from "@/server/notifications/channels";

interface InvitationRowItemProps {
  invitation: InvitationWithRelations;
  schoolName: string;
  buildInviteUrl: (token: string) => string;
  onCopyLink: (token: string) => void;
}

export function InvitationRowItem({
  invitation: inv,
  schoolName,
  buildInviteUrl,
  onCopyLink,
}: InvitationRowItemProps): React.JSX.Element {
  const linkedName =
    inv.staff?.fullName ?? inv.guardian?.fullName ?? inv.student?.fullName;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3">
      <div className="space-y-0.5">
        <div className="flex items-center gap-1.5">
          <Badge variant="outline">{inv.role.name}</Badge>
          <span className="text-sm font-medium text-foreground">
            {inv.target}
          </span>
        </div>
        {linkedName && (
          <p className="text-xs text-muted-foreground">Tertaut: {linkedName}</p>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        {inv.acceptedAt ? (
          <Badge variant="success" className="gap-1">
            <CheckCircle2 className="size-3" />
            <span>Diterima</span>
          </Badge>
        ) : (
          <>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Salin tautan undangan"
              onClick={() => {
                onCopyLink(inv.token);
              }}
            >
              <Copy className="size-3.5" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              render={
                <a
                  href={buildWhatsAppShareLink(
                    inv.target,
                    `Undangan aktivasi akun Raport Digital ${schoolName}: ${buildInviteUrl(
                      inv.token
                    )}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <MessageCircle className="size-3.5 text-emerald-600" />
              <span>WA</span>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
