"use client";

import { ArrowLeft, Check, Loader2, Pencil, X } from "lucide-react";
import Link from "next/link";
import { useFormContext } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/status-badge";
import { StudentIdStrip } from "@/features/students/components/student-id-strip";
import type {
  StudentTableRow,
  UpsertStudentInput,
} from "@/features/students/schemas/student.schemas";
import { cn } from "@/lib/utils";

interface StudentDetailHeaderProps {
  student: StudentTableRow;
  canManage: boolean;
  isEditing: boolean;
  isSaving: boolean;
  activeClass: {
    id: string;
    name: string;
    gradeLevelName: string;
  } | null;
  ageYears: number | null;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSave: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts.at(0);
  const second = parts.at(1);
  if (!first) return "?";
  if (!second) return first.slice(0, 2).toUpperCase();
  return `${first.charAt(0)}${second.charAt(0)}`.toUpperCase();
}

export function StudentDetailHeader({
  student,
  canManage,
  isEditing,
  isSaving,
  activeClass,
  ageYears,
  onStartEdit,
  onCancelEdit,
  onSave,
}: StudentDetailHeaderProps): React.JSX.Element {
  const {
    register,
    formState: { errors },
  } = useFormContext<UpsertStudentInput>();

  const genderLabel = student.gender === "L" ? "Laki-laki" : "Perempuan";

  let rightActions: React.ReactNode = null;
  if (canManage && isEditing) {
    rightActions = (
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 gap-1.5 rounded-lg text-xs"
          disabled={isSaving}
          onClick={onCancelEdit}
        >
          <X className="size-3.5" />
          <span>Batal</span>
        </Button>
        <Button
          type="button"
          size="sm"
          className="h-8 gap-1.5 rounded-lg text-xs"
          disabled={isSaving}
          onClick={onSave}
        >
          {isSaving ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Check className="size-3.5" />
          )}
          <span>{isSaving ? "Menyimpan..." : "Simpan Perubahan"}</span>
        </Button>
      </div>
    );
  } else if (canManage) {
    rightActions = (
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="h-8 gap-1.5 rounded-lg text-xs"
        onClick={onStartEdit}
      >
        <Pencil className="size-3.5" />
        <span>Edit Biodata</span>
      </Button>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 h-8 gap-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground"
          render={<Link href="/app/students" />}
        >
          <ArrowLeft className="size-3.5" />
          <span>Kembali ke Daftar Siswa</span>
        </Button>
        {rightActions}
      </div>

      <section
        className={cn(
          "rounded-xl border border-border bg-card p-4 transition-colors sm:p-5",
          isEditing && "border-primary/40 ring-1 ring-primary/20"
        )}
      >
        <div className="flex flex-wrap items-center gap-3.5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
            {getInitials(student.fullName)}
          </div>

          <div className="min-w-0 flex-1">
            {isEditing ? (
              <div>
                <Input
                  {...register("fullName")}
                  placeholder="Nama lengkap sesuai akta"
                  aria-invalid={Boolean(errors.fullName)}
                  className="h-9 max-w-md text-sm font-semibold"
                />
                {errors.fullName?.message && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.fullName.message}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-xl">
                  {student.fullName}
                </h1>
                <StatusBadge status={student.status} />
              </div>
            )}

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
              <span>
                {genderLabel}
                {ageYears !== null ? ` · ${ageYears} tahun` : ""}
              </span>
              {activeClass && (
                <Link
                  href={`/app/classes/${activeClass.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {activeClass.name} ({activeClass.gradeLevelName})
                </Link>
              )}
              {student.hasAccount && (
                <Badge variant="success">Akun Portal Aktif</Badge>
              )}
            </div>
          </div>
        </div>

        <StudentIdStrip student={student} isEditing={isEditing} />
      </section>
    </>
  );
}
