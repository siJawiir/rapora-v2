import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { prisma } from "@/server/db/prisma";
import { AcceptInviteForm } from "./accept-invite-form";

export const dynamic = "force-dynamic";

async function loadValidInvitation(token: string) {
  const invitation = await prisma.invitation.findUnique({
    where: { token },
    include: {
      school: { select: { name: true } },
      role: { select: { name: true } },
      staff: { select: { fullName: true, email: true } },
      student: { select: { fullName: true } },
      guardian: { select: { fullName: true, email: true } },
    },
  });

  const isInvalid =
    !invitation ||
    Boolean(invitation.acceptedAt) ||
    invitation.expiresAt.getTime() < Date.now();

  return { invitation, isInvalid };
}

export default async function AcceptInvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const { invitation, isInvalid } = await loadValidInvitation(token);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      {isInvalid || !invitation ? (
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg text-destructive">
              <AlertCircle className="h-5 w-5" />
              Undangan Tidak Valid
            </CardTitle>
            <CardDescription>
              Tautan undangan tidak ditemukan, sudah digunakan, atau sudah
              kedaluwarsa. Hubungi Admin Sekolah Anda untuk meminta tautan baru.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button render={<Link href="/login" />} className="w-full">
              Ke Halaman Login
            </Button>
          </CardContent>
        </Card>
      ) : (
        <AcceptInviteForm
          token={token}
          schoolName={invitation.school.name}
          roleName={invitation.role.name}
          defaultName={
            invitation.staff?.fullName ??
            invitation.guardian?.fullName ??
            invitation.student?.fullName ??
            ""
          }
          defaultEmail={
            invitation.target.includes("@")
              ? invitation.target
              : (invitation.staff?.email ?? invitation.guardian?.email ?? "")
          }
        />
      )}
    </div>
  );
}
