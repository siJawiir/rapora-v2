import "./load-env";
import { ensureGradeSubjectsForAssignments } from "../../src/server/services/grade-subject-sync.service";
import { prisma } from "../../src/server/db/prisma";

async function runBackfill(): Promise<void> {
  const years = await prisma.academicYear.findMany({
    include: {
      school: { select: { id: true, name: true, level: true } },
    },
    orderBy: [{ startYear: "asc" }],
  });

  let totalCreated = 0;
  for (const ay of years) {
    const created = await ensureGradeSubjectsForAssignments({
      schoolId: ay.school.id,
      academicYearId: ay.id,
      schoolLevel: ay.school.level,
      curriculumType: ay.curriculumType,
    });
    totalCreated += created;
    if (created > 0) {
      console.log(
        `[${ay.school.name} · ${ay.name}] Backfilled ${created} GradeSubject rows.`
      );
    }
  }

  console.log(`Selesai. Total GradeSubject ditambahkan: ${totalCreated}.`);
}

runBackfill()
  .catch((err) => {
    console.error("Backfill GradeSubject gagal:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
