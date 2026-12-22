"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormSwitch } from "@/components/forms/form-switch";
import { FormTextarea } from "@/components/forms/form-textarea";
import { BaseDialog } from "@/components/ui/base-dialog";
import type { OptionItem } from "@/components/ui/input-option";
import { createLeaveRequestAction } from "@/features/attendance/actions/leave-request.actions";
import type { DailyAttendanceRowItem } from "@/features/attendance/repositories/attendance.repository";
import { useAppAction } from "@/hooks/use-app-action";

interface CreateLeaveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classGroupId: string;
  defaultDateKey: string;
  students: DailyAttendanceRowItem[];
  canApprove: boolean;
}

const leaveFormSchema = z.object({
  studentId: z.uuid("Pilih siswa terlebih dahulu."),
  type: z.enum(["SICK", "PERMIT"]),
  dateFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal mulai wajib dipilih."),
  dateTo: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal selesai wajib dipilih."),
  reason: z.string().trim().min(3, "Alasan izin minimal 3 karakter.").max(300),
  autoApprove: z.boolean(),
});

type LeaveFormValues = z.infer<typeof leaveFormSchema>;

const LEAVE_TYPE_OPTIONS: OptionItem[] = [
  { value: "SICK", label: "Sakit" },
  { value: "PERMIT", label: "Izin" },
];

export function CreateLeaveDialog({
  open,
  onOpenChange,
  classGroupId,
  defaultDateKey,
  students,
  canApprove,
}: CreateLeaveDialogProps): React.JSX.Element {
  const studentOptions: OptionItem[] = useMemo(
    () =>
      students.map((st) => ({
        value: st.studentId,
        label: st.fullName,
        description: st.nis ? `NIS ${st.nis}` : undefined,
      })),
    [students]
  );

  const methods = useForm<LeaveFormValues>({
    resolver: zodResolver(leaveFormSchema),
    defaultValues: {
      studentId: "",
      type: "SICK",
      dateFrom: defaultDateKey,
      dateTo: defaultDateKey,
      reason: "",
      autoApprove: canApprove,
    },
  });

  useEffect(() => {
    if (!open) return;
    methods.reset({
      studentId: "",
      type: "SICK",
      dateFrom: defaultDateKey,
      dateTo: defaultDateKey,
      reason: "",
      autoApprove: canApprove,
    });
  }, [open, defaultDateKey, canApprove, methods]);

  const createLeave = useAppAction({
    action: createLeaveRequestAction,
    refreshRouter: true,
    successMessage: (data) =>
      data?.approved
        ? "Izin dicatat & otomatis mengisi absensi."
        : "Pengajuan izin berhasil dicatat.",
    onSuccess: () => {
      onOpenChange(false);
    },
  });

  function onSubmit(values: LeaveFormValues): void {
    createLeave.mutate({
      classGroupId,
      studentId: values.studentId,
      type: values.type,
      dateFrom: values.dateFrom,
      dateTo: values.dateTo,
      reason: values.reason,
      autoApprove: values.autoApprove,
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
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="space-y-4 pt-4"
        >
          <FormInputOption<LeaveFormValues>
            name="studentId"
            label="Siswa"
            options={studentOptions}
            placeholder="Pilih siswa..."
            searchPlaceholder="Cari nama atau NIS..."
            required
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormInputOption<LeaveFormValues>
              name="type"
              label="Jenis"
              clearable={false}
              searchable={false}
              options={LEAVE_TYPE_OPTIONS}
              required
            />
            <FormDatePicker<LeaveFormValues>
              name="dateFrom"
              label="Dari Tanggal"
              clearable={false}
              required
            />
            <FormDatePicker<LeaveFormValues>
              name="dateTo"
              label="Sampai Tanggal"
              clearable={false}
              required
            />
          </div>

          <FormTextarea<LeaveFormValues>
            name="reason"
            label="Keterangan / Alasan"
            placeholder="Contoh: Demam, surat keterangan dokter menyusul."
            rows={3}
            required
          />

          {canApprove && (
            <div className="rounded-3xl border border-border bg-muted/30 px-4 py-3">
              <FormSwitch<LeaveFormValues>
                name="autoApprove"
                label="Langsung setujui & isi absensi pada rentang tanggal"
              />
            </div>
          )}

          <FormDialogFooter
            isSubmitting={createLeave.isPending}
            submitLabel="Simpan Izin"
            onCancel={() => {
              onOpenChange(false);
            }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
