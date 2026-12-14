"use client";

import { BookOpenCheck, Users } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClassAssignmentsTab } from "@/features/classes/components/class-assignments-tab";
import type { ClassEnrollmentRow } from "@/features/classes/components/class-student-row";
import { ClassStudentsTab } from "@/features/classes/components/class-students-tab";
import type { AvailableStudentOption } from "@/features/classes/components/enroll-students-dialog";
import type { MasterSubjectOption } from "@/features/classes/utils/homeroom-helper";

interface ClassDetailTabsProps {
  classGroupId: string;
  gradeLevelName: string;
  canManage: boolean;
  homeroomStaffName: string | null;
  enrollments: ClassEnrollmentRow[];
  availableStudents: AvailableStudentOption[];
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
  gradeLevelName,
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
          <span>Anggota Rombel ({enrollments.length})</span>
        </TabsTrigger>
        <TabsTrigger value="assignments" className="gap-1.5">
          <BookOpenCheck className="size-4" />
          <span>
            Guru &amp; Mapel ({assignments.length}/{subjects.length})
          </span>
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
          gradeLevelName={gradeLevelName}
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
