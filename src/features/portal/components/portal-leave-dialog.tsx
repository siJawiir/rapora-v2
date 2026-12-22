"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormTextarea } from "@/components/forms/form-textarea";
import { BaseDialog } from "@/components/ui/base-dialog";
import { submitPortalLeaveAction } from "@/features/portal/actions/portal-activity.actions";
import { getLocalTodayKey } from "@/features/portal/utils/habit-helpers";
import { useAppAction } from "@/hooks/use-app-action";

interface PortalLeaveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentId: string;
  studentName: string;
}

const leaveFormSchema = z.object({
  type: z.enum(["SICK", "PERMIT"]),
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal mulai tidak valid."),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal selesai tidak valid."),
  reason: z.string().trim().min(3, "Alasan minimal 3 karakter.").max(500),
});

type LeaveFormValues = z.infer<typeof leaveFormSchema>;

function buildDefaultLeaveValues(): LeaveFormValues {
  const today = getLocalTodayKey();
  return { type: "SICK", dateFrom: today, dateTo: today, reason: "" };
}

export function PortalLeaveDialog({
  open,
  onOpenChange,
  studentId,
  studentName,
}: PortalLeaveDialogProps): React.JSX.Element {
  const methods = useForm<LeaveFormValues>({
    resolver: zodResolver(leaveFormSchema),
    defaultValues: buildDefaultLeaveValues(),
  });

  function handleOpenChange(nextOpen: boolean): void {
    if (!nextOpen) {
      methods.reset(buildDefaultLeaveValues());
    }
    onOpenChange(nextOpen);
  }

  const leaveMutation = useAppAction({
    action: submitPortalLeaveAction,
    refreshRouter: true,
    successMessage: "Pengajuan izin dikirim ke wali kelas.",
    onSuccess: () => {
      handleOpenChange(false);
    },
  });

  function onSubmit(values: LeaveFormValues): void {
    leaveMutation.mutate({
      studentId,
      type: values.type,
      dateFrom: values.dateFrom,
      dateTo: values.dateTo,
      reason: values.reason,
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={`Ajukan Izin · ${studentName}`}
      description="Pengajuan akan ditinjau wali kelas dan otomatis mengisi daftar hadir saat disetujui."
      size="md"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="space-y-4 pt-3"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormInputOption<LeaveFormValues>
              name="type"
              label="Jenis"
              clearable={false}
              searchable={false}
              options={[
                { value: "SICK", label: "Sakit" },
                { value: "PERMIT", label: "Izin" },
              ]}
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
            label="Alasan / Keterangan"
            placeholder="Contoh: Demam sejak malam, istirahat di rumah."
            rows={3}
            required
          />

          <FormDialogFooter
            isSubmitting={leaveMutation.isPending}
            submitLabel="Kirim Pengajuan"
            onCancel={() => {
              handleOpenChange(false);
            }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
