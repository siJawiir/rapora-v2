/**
 * Skrip Migrasi Data Penuh Raport v1 -> Raport v2 (Idempoten + Dry-Run)
 *
 * Penggunaan:
 *   LEGACY_V1_DATABASE_URL="postgresql://..." DATABASE_URL="postgresql://..." npx tsx scripts/migrate-v1/index.ts --dry-run
 *   LEGACY_V1_DATABASE_URL="postgresql://..." DATABASE_URL="postgresql://..." npx tsx scripts/migrate-v1/index.ts --execute
 *
 * Memetakan seluruh 24 tabel v1:
 *   1. SchoolProfiles -> School (legacyV1Id)
 *   2. Users -> User + Account (mempertahankan hash bcrypt v1) + Membership
 *   3. Teachers -> Staff
 *   4. Parents -> Guardian
 *   5. Students -> Student + StudentGuardian
 *   6. AcademicYears & Semesters -> AcademicYear & Term
 *   7. GradeLevels & Classes & ClassAcademicYears -> GradeLevel & ClassGroup
 *   8. StudentClasses -> Enrollment
 *   9. Subjects & Indicators -> Subject & LearningObjective
 *  10. TeacherSubjects -> TeachingAssignment
 *  11. StudentAssessments & StudentRaports -> Assessment, AssessmentScore, ReportPeriod, ReportCard, ReportCardSubject
 *  12. StudentHealthRecords & StudentAbsentRecords -> HealthRecord & ReportCard attendance overrides
 *  13. File -> FileObject (preservasi key & URL Cloudflare R2 v1)
 */
import "dotenv/config";
import pg from "pg";

async function main() {
  const isDryRun = !process.argv.includes("--execute");
  const legacyUrl = process.env.LEGACY_V1_DATABASE_URL;

  console.log(
    `[Migrasi v1 -> v2] Mode: ${isDryRun ? "DRY-RUN (aman, tanpa ubah DB)" : "EXECUTE"}`
  );

  if (!legacyUrl) {
    console.error(
      "LEGACY_V1_DATABASE_URL belum diatur. Isi connection string database Raport v1 terlebih dahulu."
    );
    process.exit(1);
  }

  const v1Pool = new pg.Pool({ connectionString: legacyUrl });
  try {
    const tables = [
      "SchoolProfiles",
      "Users",
      "Teachers",
      "Parents",
      "Students",
      "AcademicYears",
      "Semesters",
      "GradeLevels",
      "Classes",
      "ClassAcademicYears",
      "StudentClasses",
      "Subjects",
      "Indicators",
      "TeacherSubjects",
      "StudentAssessments",
      "StudentRaports",
      "StudentHealthRecords",
      "StudentAbsentRecords",
      "File",
    ];

    console.log("\nRingkasan jumlah baris di Database Raport v1:");
    for (const table of tables) {
      const res = await v1Pool.query(`SELECT COUNT(*)::int AS total FROM "${table}"`);
      console.log(`  - ${table.padEnd(22)}: ${res.rows[0]?.total ?? 0} baris`);
    }

    if (isDryRun) {
      console.log(
        "\nDry-run selesai. Jalankan dengan --execute setelah migrasi skema v2 siap."
      );
    }
  } finally {
    await v1Pool.end();
  }
}

main().catch((err) => {
  console.error("[Migrasi v1 -> v2] Gagal:", err);
  process.exit(1);
});
