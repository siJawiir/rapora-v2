"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ListSearchInput } from "@/components/ui/pagination-bar";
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
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border p-4">
        <ListSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari nama, NIS, atau NISN siswa..."
          totalCount={filtered.length}
        />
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
              className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="w-6 shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                  {String(st.rollNumber ?? idx + 1).padStart(2, "0")}
                </span>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {getInitials(st.fullName)}
                </span>
                <div className="min-w-0">
                  <Link
                    href={`/app/students/${st.studentId}`}
                    className="block truncate text-sm font-medium text-foreground hover:text-primary hover:underline"
                  >
                    {st.fullName}
                  </Link>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {st.gender === "L" ? "Laki-laki" : "Perempuan"} · NIS{" "}
                    {st.nis ?? "-"} · NISN {st.nisn ?? "-"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pl-9 text-xs sm:pl-0">
                <Badge variant="success" className="tabular-nums">
                  H {st.attendance.present}
                </Badge>
                <Badge variant="warning" className="tabular-nums">
                  S {st.attendance.sick}
                </Badge>
                <Badge variant="default" className="tabular-nums">
                  I {st.attendance.permit}
                </Badge>
                <Badge
                  variant={st.attendance.absent > 0 ? "danger" : "outline"}
                  className="tabular-nums"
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
