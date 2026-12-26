"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SearchInput } from "@/components/ui/search-input";
import type { TeachingStudentRowItem } from "@/features/teaching/types/teaching.types";

interface TeachingStudentsTabProps {
  students: TeachingStudentRowItem[];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
}

export function TeachingStudentsTab({
  students,
}: TeachingStudentsTabProps): React.JSX.Element {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (st) =>
        st.fullName.toLowerCase().includes(q) ||
        (st.nis?.toLowerCase().includes(q) ?? false) ||
        (st.nisn?.toLowerCase().includes(q) ?? false)
    );
  }, [students, search]);

  return (
    <Card padding="none" className="overflow-hidden rounded-[24px] sm:rounded-[28px]">
      <CardHeader className="flex items-center justify-between gap-2 border-b border-border p-3 sm:p-4">
        <SearchInput
          size="sm"
          value={search}
          onChange={setSearch}
          placeholder="Cari nama, NIS, atau NISN..."
          className="w-full sm:max-w-xs"
        />
        <span className="hidden h-9 shrink-0 items-center rounded-full border border-border bg-muted/40 px-3 text-xs font-semibold text-muted-foreground tabular-nums sm:inline-flex">
          Total: {filtered.length}
        </span>
      </CardHeader>

      <CardContent className="divide-y divide-border/70 p-0">
        {filtered.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">
            {students.length === 0
              ? "Belum ada siswa aktif di rombel ini."
              : "Tidak ada siswa yang cocok dengan pencarian."}
          </p>
        ) : (
          filtered.map((st, idx) => (
            <div
              key={st.enrollmentId}
              className="flex flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3"
            >
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <span className="w-5 shrink-0 text-[11px] font-semibold text-muted-foreground tabular-nums sm:w-6 sm:text-xs">
                  {String(st.rollNumber ?? idx + 1).padStart(2, "0")}
                </span>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary sm:size-8 sm:text-xs">
                  {getInitials(st.fullName)}
                </span>
                <div className="min-w-0">
                  <Link
                    href={`/app/students/${st.studentId}`}
                    className="block truncate text-[13px] font-semibold text-foreground hover:text-primary hover:underline sm:text-sm"
                  >
                    {st.fullName}
                  </Link>
                  <p className="truncate text-[11px] text-muted-foreground tabular-nums sm:text-xs">
                    {st.gender} · NIS {st.nis ?? "-"}
                    <span className="hidden sm:inline"> · NISN {st.nisn ?? "-"}</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1 text-xs sm:flex sm:items-center sm:gap-1.5">
                <Badge variant="success" className="w-full justify-center tabular-nums sm:w-auto">
                  H {st.attendance.present}
                </Badge>
                <Badge variant="warning" className="w-full justify-center tabular-nums sm:w-auto">
                  S {st.attendance.sick}
                </Badge>
                <Badge variant="default" className="w-full justify-center tabular-nums sm:w-auto">
                  I {st.attendance.permit}
                </Badge>
                <Badge
                  variant={st.attendance.absent > 0 ? "danger" : "outline"}
                  className="w-full justify-center tabular-nums sm:w-auto"
                >
                  A {st.attendance.absent}
                </Badge>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
