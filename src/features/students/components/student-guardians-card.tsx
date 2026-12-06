import { MessageCircle, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AddGuardianDialog } from "@/features/students/components/add-guardian-dialog";
import { buildWhatsAppShareLink } from "@/server/notifications/channels";

interface GuardianItem {
  guardianId: string;
  relationship: string;
  isPrimary: boolean;
  guardian: {
    fullName: string;
    phone: string | null;
    occupation: string | null;
  };
}

interface StudentGuardiansCardProps {
  studentId: string;
  studentName: string;
  schoolName: string;
  guardians: GuardianItem[];
}

const RELATION_LABELS: Record<string, string> = {
  AYAH: "Ayah",
  IBU: "Ibu",
  WALI: "Wali",
};

export function StudentGuardiansCard({
  studentId,
  studentName,
  schoolName,
  guardians,
}: StudentGuardiansCardProps): React.JSX.Element {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-card lg:col-span-2">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <Users className="size-4 text-muted-foreground" />
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
            Orang Tua / Wali Murid ({guardians.length})
          </h2>
        </div>
        <AddGuardianDialog studentId={studentId} />
      </div>

      <div className="divide-y divide-border">
        {guardians.length === 0 ? (
          <p className="px-5 py-4 text-sm text-muted-foreground">
            Belum ada wali murid tertaut.
          </p>
        ) : (
          guardians.map((sg) => (
            <div
              key={sg.guardianId}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="text-sm font-medium text-foreground">
                  {sg.guardian.fullName}
                </span>
                <Badge variant="secondary">
                  {RELATION_LABELS[sg.relationship] ?? sg.relationship}
                </Badge>
                {sg.isPrimary && <Badge variant="info">Utama</Badge>}
                <span className="basis-full text-xs tabular-nums text-muted-foreground">
                  {sg.guardian.phone ?? "Tanpa No. HP"} ·{" "}
                  {sg.guardian.occupation ?? "-"}
                </span>
              </div>

              {sg.guardian.phone && (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-lg"
                  render={
                    <a
                      href={buildWhatsAppShareLink(
                        sg.guardian.phone,
                        `Halo Bapak/Ibu ${sg.guardian.fullName}, informasi dari ${schoolName} mengenai ananda ${studentName}:`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                >
                  <MessageCircle className="size-3.5 text-emerald-600" />
                  <span>Chat WA</span>
                </Button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
