"use client";

import { Pencil, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudentBiodataEditFields } from "@/features/students/components/student-biodata-edit-fields";
import { cn } from "@/lib/utils";

interface StudentBiodataCardProps {
  nickname: string | null;
  gender: "L" | "P";
  birthPlace: string | null;
  birthDateFormatted: string;
  religionLabel: string;
  phone: string | null;
  address: string | null;
  previousSchool: string | null;
  canManage: boolean;
  isEditing: boolean;
  isSaving: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSave: () => void;
}

export function StudentBiodataCard({
  nickname,
  gender,
  birthPlace,
  birthDateFormatted,
  religionLabel,
  phone,
  address,
  previousSchool,
  canManage,
  isEditing,
  isSaving,
  onStartEdit,
  onCancelEdit,
  onSave,
}: StudentBiodataCardProps): React.JSX.Element {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-card transition-colors",
        isEditing && "border-primary/40 ring-1 ring-primary/20"
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <UserRound className="size-4 text-muted-foreground" />
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
            Biodata Siswa
          </h2>
        </div>

        {canManage && !isEditing && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-7 gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:text-foreground"
            onClick={onStartEdit}
          >
            <Pencil className="size-3" />
            <span>Ubah</span>
          </Button>
        )}
      </div>

      {isEditing ? (
        <StudentBiodataEditFields
          isSaving={isSaving}
          onCancel={onCancelEdit}
          onSave={onSave}
        />
      ) : (
        <dl className="divide-y divide-border/70 px-4 text-sm">
          <div className="grid grid-cols-[112px_1fr] items-baseline gap-3 py-2.5">
            <dt className="text-xs font-medium text-muted-foreground">
              Panggilan
            </dt>
            <dd className="font-medium text-foreground">{nickname ?? "—"}</dd>
          </div>

          <div className="grid grid-cols-[112px_1fr] items-baseline gap-3 py-2.5">
            <dt className="text-xs font-medium text-muted-foreground">
              Jenis Kelamin
            </dt>
            <dd className="font-medium text-foreground">
              {gender === "L" ? "Laki-laki" : "Perempuan"}
            </dd>
          </div>

          <div className="grid grid-cols-[112px_1fr] items-baseline gap-3 py-2.5">
            <dt className="text-xs font-medium text-muted-foreground">
              Tempat, Lahir
            </dt>
            <dd className="font-medium text-foreground tabular-nums">
              {birthPlace ?? "—"}, {birthDateFormatted}
            </dd>
          </div>

          <div className="grid grid-cols-[112px_1fr] items-baseline gap-3 py-2.5">
            <dt className="text-xs font-medium text-muted-foreground">Agama</dt>
            <dd className="font-medium text-foreground">{religionLabel}</dd>
          </div>

          <div className="grid grid-cols-[112px_1fr] items-baseline gap-3 py-2.5">
            <dt className="text-xs font-medium text-muted-foreground">
              No. HP Siswa
            </dt>
            <dd className="font-medium text-foreground tabular-nums">
              {phone ?? "—"}
            </dd>
          </div>

          {previousSchool && (
            <div className="grid grid-cols-[112px_1fr] items-baseline gap-3 py-2.5">
              <dt className="text-xs font-medium text-muted-foreground">
                Sekolah Asal
              </dt>
              <dd className="font-medium text-foreground">{previousSchool}</dd>
            </div>
          )}

          <div className="grid grid-cols-[112px_1fr] items-baseline gap-3 py-2.5">
            <dt className="text-xs font-medium text-muted-foreground">Alamat</dt>
            <dd className="leading-relaxed font-medium text-foreground">
              {address ?? "—"}
            </dd>
          </div>
        </dl>
      )}
    </section>
  );
}
