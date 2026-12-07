"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { upsertStudentAction } from "@/features/students/actions/student.actions";
import { StudentBiodataCard } from "@/features/students/components/student-biodata-card";
import { StudentDetailHeader } from "@/features/students/components/student-detail-header";
import {
  StudentEnrollmentsCard,
  type StudentEnrollmentItem,
} from "@/features/students/components/student-enrollments-card";
import { StudentGuardiansCard } from "@/features/students/components/student-guardians-card";
import { toUpsertStudentDefaults } from "@/features/students/constants/student-options";
import {
  upsertStudentSchema,
  type StudentTableRow,
  type UpsertStudentInput,
} from "@/features/students/schemas/student.schemas";

interface GuardianRelationItem {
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

interface StudentDetailViewProps {
  student: StudentTableRow;
  birthDateFormatted: string;
  religionLabel: string;
  activeClass: {
    id: string;
    name: string;
    gradeLevelName: string;
  } | null;
  ageYears: number | null;
  canManage: boolean;
  schoolName: string;
  guardians: GuardianRelationItem[];
  enrollments: StudentEnrollmentItem[];
}

export function StudentDetailView({
  student,
  birthDateFormatted,
  religionLabel,
  activeClass,
  ageYears,
  canManage,
  schoolName,
  guardians,
  enrollments,
}: StudentDetailViewProps): React.JSX.Element {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, startTransition] = useTransition();

  const methods = useForm<UpsertStudentInput>({
    resolver: zodResolver(upsertStudentSchema),
    defaultValues: toUpsertStudentDefaults(student),
  });

  useEffect(() => {
    if (!isEditing) {
      methods.reset(toUpsertStudentDefaults(student));
    }
  }, [student, isEditing, methods]);

  function handleStartEdit(): void {
    methods.reset(toUpsertStudentDefaults(student));
    setIsEditing(true);
  }

  function handleCancelEdit(): void {
    methods.reset(toUpsertStudentDefaults(student));
    setIsEditing(false);
  }

  function onSubmit(values: UpsertStudentInput): void {
    startTransition(async () => {
      const res = await upsertStudentAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Periksa kembali data siswa yang masih belum sesuai.");
        return;
      }
      toast.success("Biodata siswa diperbarui.");
      setIsEditing(false);
      router.refresh();
    });
  }

  function handleSave(): void {
    void methods.handleSubmit(onSubmit, () => {
      toast.error("Periksa kembali data siswa yang masih belum sesuai.");
    })();
  }

  return (
    <FormProvider {...methods}>
      <div className="space-y-4">
        <StudentDetailHeader
          student={student}
          canManage={canManage}
          isEditing={isEditing}
          isSaving={isPending}
          activeClass={activeClass}
          ageYears={ageYears}
          onStartEdit={handleStartEdit}
          onCancelEdit={handleCancelEdit}
          onSave={handleSave}
        />

        <div className="grid items-start gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <StudentBiodataCard
              nickname={student.nickname}
              gender={student.gender}
              birthPlace={student.birthPlace}
              birthDateFormatted={birthDateFormatted}
              religionLabel={religionLabel}
              phone={student.phone}
              address={student.address}
              previousSchool={student.previousSchool}
              canManage={canManage}
              isEditing={isEditing}
              isSaving={isPending}
              onStartEdit={handleStartEdit}
              onCancelEdit={handleCancelEdit}
              onSave={handleSave}
            />
          </div>

          <div className="space-y-4 lg:col-span-7">
            <StudentGuardiansCard
              studentId={student.id}
              studentName={student.fullName}
              schoolName={schoolName}
              canManage={canManage}
              guardians={guardians}
            />

            <StudentEnrollmentsCard enrollments={enrollments} />
          </div>
        </div>
      </div>
    </FormProvider>
  );
}
