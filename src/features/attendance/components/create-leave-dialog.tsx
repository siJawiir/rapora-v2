"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { DatePicker } from "@/components/ui/date-picker";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { createLeaveRequestAction } from "@/features/attendance/actions/leave-request.actions";
import type { DailyAttendanceRowItem } from "@/features/attendance/repositories/attendance.repository";

interface CreateLeaveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classGroupId: string;
  defaultDateKey: string;
  students: DailyAttendanceRowItem[];
  canApprove: boolean;
}

export function CreateLeaveDialog({
  open,
  onOpenChange,
  classGroupId,
  defaultDateKey,
  students,
  canApprove,
}: CreateLeaveDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [studentId, setStudentId] = useState("");
  const [type, setType] = useState<"SICK" | "PERMIT">("SICK");
  const [dateFrom, setDateFrom] = useState(defaultDateKey);
  const [dateTo, setDateTo] = useState(defaultDateKey);
  const [reason, setReason] = useState("");
  const [autoApprove, setAutoApprove] = useState(canApprove);

  const studentOptions: OptionItem[] = useMemo(
    () =>
      students.map((st) => ({
        value: st.studentId,
        label: st.fullName,
        description: st.nis ? `NIS ${st.nis}` : undefined,
      })),
    [students]
  );

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    if (!studentId) {
      toast.error("Pilih siswa terlebih dahulu.");
      return;
    }
    startTransition(async () => {
      const res = await createLeaveRequestAction({
        classGroupId,
        studentId,
        type,
        dateFrom,
        dateTo,
        reason,
        autoApprove,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(
        res.data?.approved
          ? "Izin dicatat & otomatis mengisi absensi."
          : "Pengajuan izin berhasil dicatat."
      );
      setStudentId("");
      setReason("");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Catat Izin / Sakit Siswa"
      description="Izin yang disetujui otomatis mengisi status Sakit/Izin pada rekap absensi harian."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-4">
        <div className="space-y-1.5">
          <Label>Siswa</Label>
          <InputOption
            value={studentId}
            onValueChange={setStudentId}
            options={studentOptions}
            placeholder="Pilih siswa..."
            searchPlaceholder="Cari nama atau NIS..."
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Jenis</Label>
            <InputOption
              value={type}
              onValueChange={(val) => {
                setType(val === "PERMIT" ? "PERMIT" : "SICK");
              }}
              clearable={false}
              searchable={false}
              options={[
                { value: "SICK", label: "Sakit" },
                { value: "PERMIT", label: "Izin" },
              ]}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Dari Tanggal</Label>
            <DatePicker value={dateFrom} onChange={setDateFrom} clearable={false} />
          </div>
          <div className="space-y-1.5">
            <Label>Sampai Tanggal</Label>
            <DatePicker value={dateTo} onChange={setDateTo} clearable={false} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Keterangan / Alasan</Label>
          <Textarea
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
            }}
            placeholder="Contoh: Demam, surat keterangan dokter menyusul."
            rows={3}
          />
        </div>

        {canApprove && (
          <div className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-3 py-2.5">
            <span className="text-xs font-medium text-foreground">
              Langsung setujui &amp; isi absensi pada rentang tanggal
            </span>
            <Switch checked={autoApprove} onCheckedChange={setAutoApprove} />
          </div>
        )}

        <FormDialogFooter
          isSubmitting={isPending}
          submitLabel="Simpan Izin"
          onCancel={() => {
            onOpenChange(false);
          }}
        />
      </form>
    </BaseDialog>
  );
}
