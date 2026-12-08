"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { DatePicker } from "@/components/ui/date-picker";
import { InputOption } from "@/components/ui/input-option";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitPortalLeaveAction } from "@/features/portal/actions/portal-activity.actions";
import { getLocalTodayKey } from "@/features/portal/utils/habit-helpers";

interface PortalLeaveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentId: string;
  studentName: string;
}

export function PortalLeaveDialog({
  open,
  onOpenChange,
  studentId,
  studentName,
}: PortalLeaveDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [type, setType] = useState<"SICK" | "PERMIT">("SICK");
  const [dateFrom, setDateFrom] = useState(() => getLocalTodayKey());
  const [dateTo, setDateTo] = useState(() => getLocalTodayKey());
  const [reason, setReason] = useState("");

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    startTransition(async () => {
      const res = await submitPortalLeaveAction({
        studentId,
        type,
        dateFrom,
        dateTo,
        reason,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Pengajuan izin dikirim ke wali kelas.");
      setReason("");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Ajukan Izin · ${studentName}`}
      description="Pengajuan akan ditinjau wali kelas dan otomatis mengisi daftar hadir saat disetujui."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Jenis</Label>
            <InputOption
              value={type}
              onValueChange={(v) => { setType(v === "PERMIT" ? "PERMIT" : "SICK"); }}
              clearable={false}
              searchable={false}
              options={[{ value: "SICK", label: "Sakit" }, { value: "PERMIT", label: "Izin" }]}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Dari Tanggal</Label>
            <DatePicker value={dateFrom} onChange={(d) => { if (d) setDateFrom(d); }} clearable={false} />
          </div>
          <div className="space-y-1.5">
            <Label>Sampai Tanggal</Label>
            <DatePicker value={dateTo} onChange={(d) => { if (d) setDateTo(d); }} clearable={false} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Alasan / Keterangan</Label>
          <Textarea
            value={reason}
            onChange={(e) => { setReason(e.target.value); }}
            placeholder="Contoh: Demam sejak malam, istirahat di rumah."
            rows={3}
            required
          />
        </div>

        <FormDialogFooter isSubmitting={isPending} submitLabel="Kirim Pengajuan" onCancel={() => { onOpenChange(false); }} />
      </form>
    </BaseDialog>
  );
}
