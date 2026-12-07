"use client";

import { BookOpenCheck, Users } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClassAssignmentsTab } from "@/features/classes/components/class-assignments-tab";
import { ClassStudentsTab } from "@/features/classes/components/class-students-tab";
import type { MasterSubjectOption } from "@/features/classes/utils/homeroom-helper";

interface ClassDetailTabsProps {
  classGroupId: string;
  canManage: boolean;
  homeroomStaffName: string | null;
  enrollments: {
    id: string;
    rollNumber: number | null;
    student: {
      id: string;
      fullName: string;
      nis: string | null;
      nisn: string | null;
      gender: "L" | "P";
    };
  }[];
  availableStudents: {
    id: string;
    fullName: string;
    nisn: string | null;
    gender: "L" | "P";
  }[];
  assignments: {
    id: string;
    subject: { id: string; code: string; name: string };
    staff: { id: string; fullName: string };
  }[];
  subjects: MasterSubjectOption[];
  staffList: { id: string; fullName: string }[];
}

export function ClassDetailTabs({
  classGroupId,
  canManage,
  homeroomStaffName,
  enrollments,
  availableStudents,
  assignments,
  subjects,
  staffList,
}: ClassDetailTabsProps): React.JSX.Element {
  return (
    <Tabs defaultValue="students" className="space-y-4">
      <TabsList>
        <TabsTrigger value="students" className="gap-1.5">
          <Users className="size-4" />
          <span>Siswa Rombel ({enrollments.length})</span>
        </TabsTrigger>
        <TabsTrigger value="assignments" className="gap-1.5">
          <BookOpenCheck className="size-4" />
          <span>Guru &amp; Mapel ({assignments.length})</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="students">
        <ClassStudentsTab
          classGroupId={classGroupId}
          canManage={canManage}
          enrollments={enrollments}
          availableStudents={availableStudents}
        />
      </TabsContent>

      <TabsContent value="assignments">
        <ClassAssignmentsTab
          classGroupId={classGroupId}
          canManage={canManage}
          homeroomStaffName={homeroomStaffName}
          assignments={assignments}
          subjects={subjects}
          staffList={staffList}
        />
      </TabsContent>
    </Tabs>
  );
}
