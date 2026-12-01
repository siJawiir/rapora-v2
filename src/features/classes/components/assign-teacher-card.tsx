"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormInputOption } from "@/components/forms/form-input-option";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { upsertTeachingAssignmentAction } from "@/features/classes/actions/class-assignment.actions";
import {
  upsertTeachingAssignmentSchema,
  type UpsertTeachingAssignmentInput,
} from "@/features/classes/schemas/class.schemas";
import type { MasterSubjectOption } from "@/features/classes/utils/homeroom-helper";

interface AssignTeacherCardProps {
  classGroupId: string;
  subjects: MasterSubjectOption[];
  staffList: { id: string; fullName: string }[];
}

export function AssignTeacherCard({
  classGroupId,
  subjects,
  staffList,
}: AssignTeacherCardProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const subjectOptions = subjects.map((s) => ({
    value: s.id,
    label: `${s.name} (${s.code})`,
  }));
  const staffOptions = staffList.map((st) => ({
    value: st.id,
    label: st.fullName,
  }));

  const methods = useForm<UpsertTeachingAssignmentInput>({
    resolver: zodResolver(upsertTeachingAssignmentSchema),
    defaultValues: {
      classGroupId,
      subjectId: subjects[0]?.id ?? "",
      staffId: staffList[0]?.id ?? "",
    },
  });

  function onAssignSubmit(values: UpsertTeachingAssignmentInput): void {
    startTransition(async () => {
      const res = await upsertTeachingAssignmentAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Guru pengampu mata pelajaran disimpan.");
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          Tambah / Ganti Guru Mapel Tertentu
        </CardTitle>
      </CardHeader>
      <CardContent>
        <FormProvider {...methods}>
          <form
            onSubmit={(e) => void methods.handleSubmit(onAssignSubmit)(e)}
            className="grid items-end gap-3 sm:grid-cols-3"
          >
            <FormInputOption<UpsertTeachingAssignmentInput>
              name="subjectId"
              label="Mata Pelajaran"
              options={subjectOptions}
              required
            />
            <FormInputOption<UpsertTeachingAssignmentInput>
              name="staffId"
              label="Guru Pengampu"
              options={staffOptions}
              required
            />
            <Button type="submit" disabled={isPending}>
              <Plus className="size-4" />
              <span>Simpan Penugasan</span>
            </Button>
          </form>
        </FormProvider>
      </CardContent>
    </Card>
  );
}
