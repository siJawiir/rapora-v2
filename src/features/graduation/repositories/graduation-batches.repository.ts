import type {
  AlumniRowItem,
  GraduationBatchItem,
} from "@/features/graduation/types/graduation.types";
import { prisma } from "@/server/db/prisma";

export async function loadBatchesAndAlumni(args: {
  schoolId: string;
  academicYearId: string;
}): Promise<{ batches: GraduationBatchItem[]; alumni: AlumniRowItem[] }> {
  const [rawBatches, rawAlumni] = await Promise.all([
    prisma.graduationBatch.findMany({
      where: { schoolId: args.schoolId, academicYearId: args.academicYearId },
      include: {
        graduates: {
          include: {
            student: {
              select: {
                id: true,
                fullName: true,
                nis: true,
                nisn: true,
                enrollments: {
                  where: { academicYearId: args.academicYearId },
                  take: 1,
                  include: { classGroup: { select: { name: true } } },
                },
                tkaResults: { orderBy: { subjectName: "asc" } },
              },
            },
          },
          orderBy: { student: { fullName: "asc" } },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.student.findMany({
      where: { schoolId: args.schoolId, status: "GRADUATED", deletedAt: null },
      include: {
        alumniProfile: true,
        graduates: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: { batch: { include: { academicYear: { select: { name: true } } } } },
        },
      },
      orderBy: { fullName: "asc" },
      take: 150,
    }),
  ]);

  return {
    batches: rawBatches.map((b) => ({
      id: b.id,
      name: b.name,
      status: b.status,
      graduationDate: b.graduationDate ? b.graduationDate.toISOString().slice(0, 10) : null,
      createdAt: b.createdAt.toISOString().slice(0, 10),
      graduates: b.graduates.map((g) => ({
        id: g.id,
        studentId: g.studentId,
        fullName: g.student.fullName,
        nis: g.student.nis,
        nisn: g.student.nisn,
        className: g.student.enrollments.at(0)?.classGroup.name ?? null,
        result: g.result,
        finalAverage: g.finalAverage !== null ? Number(g.finalAverage) : null,
        sklNumber: g.sklNumber,
        diplomaNumber: g.diplomaNumber,
        nextSchool: g.nextSchool,
        notes: g.notes,
        tkaResults: g.student.tkaResults.map((t) => ({
          id: t.id,
          subjectName: t.subjectName,
          score: Number(t.score),
          category: t.category,
          certificateNo: t.certificateNo,
        })),
      })),
    })),
    alumni: rawAlumni.map((st) => {
      const latestGrad = st.graduates.at(0);
      return {
        studentId: st.id,
        fullName: st.fullName,
        nis: st.nis,
        nisn: st.nisn,
        gender: st.gender,
        activity: st.alumniProfile?.activity ?? null,
        institution: st.alumniProfile?.institution ?? latestGrad?.nextSchool ?? null,
        contact: st.alumniProfile?.contact ?? st.phone ?? null,
        sklNumber: latestGrad?.sklNumber ?? null,
        graduationYear: latestGrad?.batch.academicYear.name ?? null,
      };
    }),
  };
}
