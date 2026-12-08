"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { InputOption } from "@/components/ui/input-option";
import type { PortalStudentOption } from "@/features/portal/types/portal.types";

interface PortalStudentSwitcherProps {
  students: PortalStudentOption[];
  activeStudent: PortalStudentOption;
}

export function PortalStudentSwitcher({
  students,
  activeStudent,
}: PortalStudentSwitcherProps): React.JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-0.5">
        <p className="text-xs font-medium text-muted-foreground">
          Siswa Dipantau
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-foreground">
            {activeStudent.fullName}
          </p>
          {activeStudent.classGroupName && (
            <Badge variant="outline">Kelas {activeStudent.classGroupName}</Badge>
          )}
          {activeStudent.homeroomStaffName && (
            <span className="text-xs text-muted-foreground">
              Wali: {activeStudent.homeroomStaffName}
            </span>
          )}
        </div>
      </div>

      {students.length > 1 && (
        <div className="w-full sm:w-64">
          <InputOption
            value={activeStudent.id}
            onValueChange={(nextId) => {
              if (!nextId) return;
              const params = new URLSearchParams(searchParams.toString());
              params.set("studentId", nextId);
              router.push(`${pathname}?${params.toString()}`);
            }}
            options={students.map((s) => ({
              value: s.id,
              label: s.fullName,
              description: s.classGroupName ? `Kelas ${s.classGroupName}` : undefined,
            }))}
            clearable={false}
            searchable={false}
            size="sm"
          />
        </div>
      )}
    </div>
  );
}
