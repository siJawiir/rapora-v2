"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormGroup } from "@/components/forms/form-group";
import { FormInputNumber } from "@/components/forms/form-input-number";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormSwitch } from "@/components/forms/form-switch";
import { BaseDialog } from "@/components/ui/base-dialog";
import { upsertGradeSubjectAction } from "@/features/settings/actions/grade-subject.actions";
import {
  gradeSubjectSchema,
  type GradeSubjectInput,
} from "@/features/settings/schemas/settings.schemas";

export interface GradeSubjectRowItem {
  id: string;
  academicYearId: string;
  gradeLevelId: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  subjectKind: string;
  gradingPolicyId: string;
  gradingPolicyName: string;
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  kkm: number | null;
  weeklyHours: number | null;
  reportOrder: number;
  isMandatory: boolean;
}

interface GradeSubjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  academicYearId: string;
  gradeLevelId: string;
  gradeLevelName: string;
  defaultCurriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  subjects: { id: string; code: string; name: string }[];
  policies: { id: string; name: string; defaultKktp: number | null }[];
  nextOrder: number;
  editing: GradeSubjectRowItem | null;
}

const CURRICULUM_OPTIONS = [
  { value: "KURIKULUM_NASIONAL", label: "Kurikulum Nasional" },
  { value: "KURIKULUM_2013", label: "Kurikulum 2013 (K-13)" },
  { value: "CUSTOM", label: "Kurikulum Khusus" },
];

function buildDefaults(props: GradeSubjectDialogProps): GradeSubjectInput {
  if (props.editing) {
    return {
      id: props.editing.id,
      academicYearId: props.academicYearId,
      gradeLevelId: props.gradeLevelId,
      subjectId: props.editing.subjectId,
      gradingPolicyId: props.editing.gradingPolicyId,
      curriculumType: props.editing.curriculumType,
      kkm: props.editing.kkm,
      weeklyHours: props.editing.weeklyHours,
      reportOrder: props.editing.reportOrder,
      isMandatory: props.editing.isMandatory,
    };
  }
  const firstPolicy = props.policies.at(0);
  return {
    academicYearId: props.academicYearId,
    gradeLevelId: props.gradeLevelId,
    subjectId: props.subjects.at(0)?.id ?? "",
    gradingPolicyId: firstPolicy?.id ?? "",
    curriculumType: props.defaultCurriculumType,
    kkm: firstPolicy?.defaultKktp ?? null,
    weeklyHours: null,
    reportOrder: props.nextOrder,
    isMandatory: true,
  };
}

export function GradeSubjectDialog(
  props: GradeSubjectDialogProps
): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const methods = useForm<GradeSubjectInput>({
    resolver: zodResolver(gradeSubjectSchema),
    defaultValues: buildDefaults(props),
  });

  useEffect(() => {
    if (!props.open) return;
    methods.reset(buildDefaults(props));
  }, [props, methods]);

  const subjectOptions = props.subjects.map((s) => ({
    value: s.id,
    label: `${s.name} (${s.code})`,
  }));
  const policyOptions = props.policies.map((p) => ({
    value: p.id,
    label: p.name,
  }));

  function onSubmit(values: GradeSubjectInput): void {
    startTransition(async () => {
      const res = await upsertGradeSubjectAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(
        props.editing
          ? "Pengaturan mapel tingkat diperbarui."
          : "Mata pelajaran ditambahkan ke tingkat."
      );
      props.onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={props.open}
      onOpenChange={props.onOpenChange}
      title={
        props.editing
          ? `Edit Mapel · ${props.editing.subjectName}`
          : `Tambah Mapel ke ${props.gradeLevelName}`
      }
      description="Berlaku seragam untuk seluruh rombel pada tingkat ini."
      size="lg"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => { void methods.handleSubmit(onSubmit)(e); }}
          className="space-y-4 pt-3"
        >
          <FormGroup label="Mata Pelajaran &amp; Kebijakan Nilai">
            <FormInputOption<GradeSubjectInput>
              name="subjectId"
              label="Mata Pelajaran"
              options={subjectOptions}
              disabled={Boolean(props.editing)}
              containerClassName="sm:col-span-2"
              required
            />
            <FormInputOption<GradeSubjectInput>
              name="gradingPolicyId"
              label="Kebijakan Nilai"
              options={policyOptions}
              searchable={false}
              required
            />
            <FormInputOption<GradeSubjectInput>
              name="curriculumType"
              label="Kurikulum"
              options={CURRICULUM_OPTIONS}
              searchable={false}
              required
            />
          </FormGroup>

          <FormGroup label="Standar &amp; Urutan Rapor" columns={3}>
            <FormInputNumber<GradeSubjectInput>
              name="kkm"
              label="KKTP / KKM"
              placeholder="Opsional"
              thousandSeparator={false}
              fallbackValue={null}
              min={0}
              max={100}
            />
            <FormInputNumber<GradeSubjectInput>
              name="weeklyHours"
              label="Jam / Minggu"
              placeholder="Opsional"
              thousandSeparator={false}
              fallbackValue={null}
              min={1}
              max={40}
            />
            <FormInputNumber<GradeSubjectInput>
              name="reportOrder"
              label="Urutan Rapor"
              thousandSeparator={false}
              fallbackValue={1}
              min={1}
              max={200}
              required
            />
            <FormSwitch<GradeSubjectInput>
              name="isMandatory"
              label="Mata Pelajaran Wajib"
              description="Tandai aktif jika wajib diikuti semua siswa pada tingkat ini."
              containerClassName="sm:col-span-3"
            />
          </FormGroup>

          <FormDialogFooter
            isSubmitting={isPending}
            submitLabel="Simpan Struktur Mapel"
            onCancel={() => { props.onOpenChange(false); }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
