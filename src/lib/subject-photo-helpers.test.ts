import { describe, expect, it } from "vitest";
import { isEarlyChildhoodScope } from "@/config/education-levels";
import {
  canAddStudentPhoto,
  canEnableShowInReport,
  canUserReadSubjectPhoto,
  resolvePhotoExtension,
} from "@/lib/subject-photo-helpers";

describe("subject-photo-helpers", () => {
  it("enforces max 6 photos per student per subject", () => {
    expect(canAddStudentPhoto(0)).toBe(true);
    expect(canAddStudentPhoto(5)).toBe(true);
    expect(canAddStudentPhoto(6)).toBe(false);
    expect(canAddStudentPhoto(7)).toBe(false);
  });

  it("enforces max 3 showInReport photos while allowing toggling existing on", () => {
    expect(canEnableShowInReport(0, false)).toBe(true);
    expect(canEnableShowInReport(2, false)).toBe(true);
    expect(canEnableShowInReport(3, false)).toBe(false);
    expect(canEnableShowInReport(3, true)).toBe(true);
  });

  it("resolves supported MIME types and rejects others", () => {
    expect(resolvePhotoExtension("image/jpeg")).toBe("jpg");
    expect(resolvePhotoExtension("image/png")).toBe("png");
    expect(resolvePhotoExtension("image/webp")).toBe("webp");
    expect(resolvePhotoExtension("image/gif")).toBeNull();
    expect(resolvePhotoExtension("application/pdf")).toBeNull();
  });

  it("identifies PAUD / TK / RA / Fase Fondasi accurately", () => {
    expect(isEarlyChildhoodScope("PAUD_TK", "FONDASI")).toBe(true);
    expect(isEarlyChildhoodScope("RA", "A")).toBe(true);
    expect(isEarlyChildhoodScope("SD", "FONDASI")).toBe(true);
    expect(isEarlyChildhoodScope("SD", "A")).toBe(false);
    expect(isEarlyChildhoodScope("SMP", "D")).toBe(false);
  });

  it("enforces strict anti-IDOR photo access rules", () => {
    const photo = {
      schoolId: "school-1",
      studentId: "student-a",
      showInReport: true,
    };

    expect(
      canUserReadSubjectPhoto(
        { schoolId: "school-1", roleKeys: ["TEACHER"] },
        { ...photo, showInReport: false }
      )
    ).toBe(true);

    expect(
      canUserReadSubjectPhoto(
        { schoolId: "school-2", roleKeys: ["SCHOOL_ADMIN"] },
        photo
      )
    ).toBe(false);

    expect(
      canUserReadSubjectPhoto(
        {
          schoolId: "school-1",
          roleKeys: ["GUARDIAN"],
          linkedStudentIds: ["student-a"],
        },
        photo
      )
    ).toBe(true);

    expect(
      canUserReadSubjectPhoto(
        {
          schoolId: "school-1",
          roleKeys: ["GUARDIAN"],
          linkedStudentIds: ["student-a"],
        },
        { ...photo, showInReport: false }
      )
    ).toBe(false);

    expect(
      canUserReadSubjectPhoto(
        {
          schoolId: "school-1",
          roleKeys: ["GUARDIAN"],
          linkedStudentIds: ["student-b"],
        },
        photo
      )
    ).toBe(false);

    expect(
      canUserReadSubjectPhoto(
        {
          schoolId: "school-1",
          roleKeys: ["STUDENT"],
          studentId: "student-a",
        },
        photo
      )
    ).toBe(true);

    expect(
      canUserReadSubjectPhoto(
        {
          schoolId: "school-1",
          roleKeys: ["STUDENT"],
          studentId: "student-c",
        },
        photo
      )
    ).toBe(false);
  });
});
