import { MessageCircle, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

export function StudentGuardiansCard({
  studentId,
  studentName,
  schoolName,
  guardians,
}: StudentGuardiansCardProps): React.JSX.Element {
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Users className="size-4 text-primary" />
          <span>Orang Tua / Wali Murid ({guardians.length})</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {guardians.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Belum ada wali murid tertaut.
          </p>
        ) : (
          guardians.map((sg) => (
            <div
              key={sg.guardianId}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 p-3 text-sm"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{sg.guardian.fullName}</span>
                  <Badge variant="outline">{sg.relationship}</Badge>
                  {sg.isPrimary && <Badge variant="default">Utama</Badge>}
                </div>
                <p className="text-xs text-muted-foreground">
                  {sg.guardian.phone ?? "Tanpa No. HP"} ·{" "}
                  {sg.guardian.occupation ?? "-"}
                </p>
              </div>
              {sg.guardian.phone && (
                <Button
                  size="sm"
                  variant="outline"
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

        <AddGuardianDialog studentId={studentId} />
      </CardContent>
    </Card>
  );
}
