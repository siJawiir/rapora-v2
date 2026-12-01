import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Scrollable } from "@/components/ui/scrollable";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AuditLogWithActor } from "@/features/settings/repositories/settings.repository";
import { formatIndonesianDate } from "@/lib/utils";

interface AuditTableCardProps {
  logs: AuditLogWithActor[];
}

export function AuditTableCard({
  logs,
}: AuditTableCardProps): React.JSX.Element {
  return (
    <Card className="overflow-hidden">
      <Scrollable orientation="horizontal">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Waktu</TableHead>
              <TableHead>Aktor</TableHead>
              <TableHead>Aksi</TableHead>
              <TableHead>Entitas</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-10 text-center text-muted-foreground"
                >
                  Belum ada catatan audit.
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                    {formatIndonesianDate(log.createdAt, {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </TableCell>
                  <TableCell>
                    <p className="text-xs font-semibold text-foreground">
                      {log.actor?.name ?? "Sistem"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {log.actor?.email ?? "-"}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{log.action}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {log.entityType}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Scrollable>
    </Card>
  );
}
