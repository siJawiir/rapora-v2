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
    email?: string | null;
    occupation: string | null;
  };
}

interface StudentGuardiansCardProps {
  studentId: string;
  studentName: string;
  schoolName: string;
  canManage?: boolean;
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
  canManage = true,
  guardians,
}: StudentGuardiansCardProps): React.JSX.Element {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Users className="size-4 text-muted-foreground" />
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
            Orang Tua / Wali
          </h2>
          <Badge variant="secondary" className="tabular-nums">
            {guardians.length}
          </Badge>
        </div>
        {canManage && <AddGuardianDialog studentId={studentId} />}
      </div>

      <div className="divide-y divide-border/70">
        {guardians.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted-foreground">
            Belum ada wali murid tertaut.
          </p>
        ) : (
          guardians.map((sg) => {
            const metaParts = [
              sg.guardian.phone ?? "Tanpa No. HP",
              sg.guardian.occupation ?? "-",
            ];
            if (sg.guardian.email) {
              metaParts.push(sg.guardian.email);
            }

            return (
              <div
                key={sg.guardianId}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-sm font-medium text-foreground">
                    {sg.guardian.fullName}
                  </span>
                  <Badge variant="secondary">
                    {RELATION_LABELS[sg.relationship] ?? sg.relationship}
                  </Badge>
                  {sg.isPrimary && <Badge variant="info">Utama</Badge>}
                  <span className="basis-full text-xs text-muted-foreground tabular-nums">
                    {metaParts.join(" · ")}
                  </span>
                </div>

                {sg.guardian.phone && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-lg text-xs"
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
            );
          })
        )}
      </div>
    </section>
  );
}
