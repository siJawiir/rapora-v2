import "../../prisma/seed/load-env";
import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { verifyPassword } from "better-auth/crypto";
import { prisma } from "../../src/server/db/prisma";
import { getR2Client, isR2Configured } from "../../src/server/storage/r2";

function assertCheck(condition: boolean, label: string, detail?: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${label}${detail ? ` (${detail})` : ""}`);
  }
  console.log(`  ✓ ${label}${detail ? ` — ${detail}` : ""}`);
}

async function main(): Promise<void> {
  console.log("=== VERIFIKASI INTEGRITAS DB RAPORT V2 & CLOUDFLARE R2 ===\n");

  // 1. Kredensial & Hak Akses
  console.log("[1] Verifikasi Kredensial Better Auth...");
  const adminUser = await prisma.user.findUnique({
    where: { username: "admin" },
    include: {
      accounts: { where: { providerId: "credential" } },
      memberships: { include: { role: true } },
    },
  });
  assertCheck(Boolean(adminUser), "Akun admin ditemukan");
  const adminHash = adminUser?.accounts[0]?.password ?? "";
  assertCheck(
    await verifyPassword({ hash: adminHash, password: "admin123" }),
    "Password admin ('admin123') terverifikasi valid"
  );
  const adminRoleKeys = new Set(
    adminUser?.memberships.map((m) => m.role.key) ?? []
  );
  assertCheck(
    adminRoleKeys.has("FOUNDATION_ADMIN") && adminRoleKeys.has("SCHOOL_ADMIN"),
    "Admin memiliki role FOUNDATION_ADMIN + SCHOOL_ADMIN",
    Array.from(adminRoleKeys).join(", ")
  );

  const sampleTeacher = await prisma.user.findUnique({
    where: { username: "windarti" },
    include: { accounts: { where: { providerId: "credential" } } },
  });
  assertCheck(Boolean(sampleTeacher), "Sampel guru 'windarti' ditemukan");
  assertCheck(
    await verifyPassword({
      hash: sampleTeacher?.accounts[0]?.password ?? "",
      password: "password123",
    }),
    "Password guru ('password123') terverifikasi valid"
  );

  const sampleStudent = await prisma.user.findUnique({
    where: { username: "shakila_fatimah_azzahra" },
    include: { accounts: { where: { providerId: "credential" } } },
  });
  assertCheck(
    Boolean(sampleStudent),
    "Sampel siswa 'shakila_fatimah_azzahra' ditemukan"
  );
  assertCheck(
    await verifyPassword({
      hash: sampleStudent?.accounts[0]?.password ?? "",
      password: "password123",
    }),
    "Password siswa ('password123') terverifikasi valid"
  );

  // 2. Jumlah Entitas & Kurikulum
  console.log("\n[2] Verifikasi Jumlah Entitas & Kurikulum PAUD/TK...");
  const [
    schools,
    roles,
    profileDims,
    staffCount,
    studentCount,
    userCount,
    ayCount,
    termCount,
    gradeCount,
    subjectCount,
    gradeSubjectCount,
    outcomeCount,
    objectiveCount,
    classGroupCount,
    taCount,
    taWithTermCount,
    docPhotoCount,
  ] = await Promise.all([
    prisma.school.findMany(),
    prisma.role.count(),
    prisma.profileDimension.count(),
    prisma.staff.count(),
    prisma.student.count(),
    prisma.user.count(),
    prisma.academicYear.count(),
    prisma.term.count(),
    prisma.gradeLevel.count(),
    prisma.subject.count(),
    prisma.gradeSubject.count(),
    prisma.learningOutcome.count(),
    prisma.learningObjective.count(),
    prisma.classGroup.count(),
    prisma.teachingAssignment.count(),
    prisma.teachingAssignment.count({ where: { termId: { not: null } } }),
    prisma.subjectDocumentationPhoto.count(),
  ]);

  assertCheck(schools.length === 1, "Jumlah sekolah = 1", schools[0]?.name);
  assertCheck(
    Boolean(schools[0]?.logoFileId) && Boolean(schools[0]?.principalStaffId),
    "Sekolah memiliki logoFileId & principalStaffId"
  );
  assertCheck(roles === 10, "System roles = 10", String(roles));
  assertCheck(profileDims === 18, "Profile dimensions = 18", String(profileDims));
  assertCheck(staffCount === 6, "Pendidik bersih = 6", String(staffCount));
  assertCheck(studentCount === 78, "Siswa bersih = 78", String(studentCount));
  assertCheck(
    userCount === 85,
    "Total user = 85 (1 admin + 6 pendidik + 78 siswa)",
    String(userCount)
  );
  assertCheck(ayCount === 2, "AcademicYears = 2", String(ayCount));
  assertCheck(termCount === 4, "Terms = 4 (25/26 & 26/27)", String(termCount));
  assertCheck(gradeCount === 2, "GradeLevels = 2 (TK A & TK B)", String(gradeCount));
  assertCheck(subjectCount === 4, "Subjects = 4 komponen standar", String(subjectCount));
  assertCheck(
    gradeSubjectCount === 16,
    "GradeSubjects = 16 (2 TA x 2 tingkat x 4 komponen)",
    String(gradeSubjectCount)
  );
  assertCheck(outcomeCount === 3, "LearningOutcomes = 3 CP Fondasi", String(outcomeCount));
  assertCheck(
    objectiveCount === 60,
    "LearningObjectives = 60 TP (30 TK A + 30 TK B)",
    String(objectiveCount)
  );
  assertCheck(classGroupCount === 8, "ClassGroups bersih = 8 rombel", String(classGroupCount));
  assertCheck(taCount === 32, "TeachingAssignments = 32 (8 rombel x 4)", String(taCount));
  assertCheck(
    taWithTermCount === 0,
    "Seluruh TeachingAssignments year-long (termId = null)"
  );

  // 3. Anti-Dummy & Anti-Duplikat
  console.log("\n[3] Verifikasi Anti-Dummy, Anti-Duplikat & Foto...");
  const forbiddenUsers = await prisma.user.findMany({
    where: {
      OR: [
        {
          username: {
            in: [
              "raihanmarwanda",
              "sulisdianti",
              "hargini@gmail.com",
              "mas_uli",
              "mas uli",
              "ramaramadhan",
              "nia26@gmail.com",
            ],
          },
        },
        { email: { in: ["raihanmarwanda@gmail.com", "hargini@gmail.com"] } },
      ],
    },
  });
  assertCheck(
    forbiddenUsers.length === 0,
    "0 akun dummy/duplikat/yatim lolos ke DB v2"
  );

  const dupEnrollments = await prisma.$queryRawUnsafe<
    Array<{ student_id: string; academic_year_id: string; cnt: number }>
  >(
    `SELECT "studentId" AS student_id, "academicYearId" AS academic_year_id, count(*)::int AS cnt
     FROM enrollments GROUP BY 1, 2 HAVING count(*) > 1`
  );
  assertCheck(
    dupEnrollments.length === 0,
    "0 siswa memiliki enrollment ganda di tahun ajaran yang sama"
  );

  const unenrolledStudentsEnrollCount = await prisma.enrollment.count({
    where: { student: { legacyV1Id: { in: [105, 106, 116] } } },
  });
  assertCheck(
    unenrolledStudentsEnrollCount === 0,
    "3 siswa baru (105, 106, 116) bersih tanpa enrollment (Opsi B)"
  );

  const nathan2627 = await prisma.enrollment.findMany({
    where: {
      student: { legacyV1Id: 17 },
      academicYear: { legacyV1Id: 2 },
    },
    include: { classGroup: { select: { name: true } } },
  });
  assertCheck(
    nathan2627.length === 1 && nathan2627[0].classGroup.name.startsWith("B1"),
    "Raditya Nathan Pradana di TA 2026/2027 hanya di B1 (5-6 Tahun)",
    nathan2627.map((e) => e.classGroup.name).join(", ")
  );

  const dashGuardians = await prisma.guardian.count({
    where: { OR: [{ fullName: "-" }, { fullName: "" }] },
  });
  assertCheck(dashGuardians === 0, "0 wali murid kosong/'-'");

  const adiGuardians = await prisma.guardian.findMany({
    where: { fullName: { contains: "Adi Tri Wusono", mode: "insensitive" } },
    include: { _count: { select: { students: true } } },
  });
  assertCheck(
    adiGuardians.length === 1 && adiGuardians[0]._count.students === 2,
    "Wali kakak-adik 'Adi Tri Wusono' tergabung menjadi 1 profil dengan 2 anak"
  );

  const dupRcs = await prisma.$queryRawUnsafe<Array<{ cnt: number }>>(
    `SELECT count(*)::int AS cnt FROM report_card_subjects GROUP BY "reportCardId", "subjectId" HAVING count(*) > 1`
  );
  assertCheck(dupRcs.length === 0, "0 ReportCardSubject duplikat");

  const overLimitPhotos = await prisma.$queryRawUnsafe<Array<{ cnt: number }>>(
    `SELECT count(*)::int AS cnt
     FROM subject_documentation_photos
     WHERE "showInReport" = true
     GROUP BY "studentId", "teachingAssignmentId", "termId"
     HAVING count(*) > 3`
  );
  assertCheck(
    overLimitPhotos.length === 0,
    "0 grup foto melebihi batas 3 foto showInReport"
  );
  assertCheck(
    docPhotoCount >= 480,
    "SubjectDocumentationPhoto terisi penuh (>= 480)",
    String(docPhotoCount)
  );

  const orphanFiles = await prisma.fileObject.count({
    where: {
      entityType: "SubjectDocumentationPhoto",
      subjectDocumentationPhotos: { none: {} },
    },
  });
  assertCheck(orphanFiles === 0, "0 FileObject orphan");

  // 4. Verifikasi Fisik Cloudflare R2
  console.log("\n[4] Verifikasi Fisik Cloudflare R2 (HeadObjectCommand)...");
  assertCheck(isR2Configured(), "Konfigurasi R2 di environment lengkap");
  const r2 = getR2Client();

  const logoFile = await prisma.fileObject.findFirst({
    where: { id: schools[0]?.logoFileId ?? "" },
  });
  assertCheck(Boolean(logoFile), "FileObject logo sekolah ditemukan");
  if (logoFile) {
    await r2.send(
      new HeadObjectCommand({ Bucket: logoFile.bucket, Key: logoFile.key })
    );
    assertCheck(true, `R2 HeadObject logo sukses`, logoFile.key);
  }

  const terms = await prisma.term.findMany({
    where: { subjectDocumentationPhotos: { some: {} } },
    orderBy: { startDate: "asc" },
  });
  for (const term of terms) {
    const samplePhotos = await prisma.subjectDocumentationPhoto.findMany({
      where: { termId: term.id },
      include: { file: true },
      take: 2,
      orderBy: { createdAt: "asc" },
    });
    for (const sp of samplePhotos) {
      await r2.send(
        new HeadObjectCommand({ Bucket: sp.file.bucket, Key: sp.file.key })
      );
      assertCheck(
        true,
        `R2 HeadObject foto (${term.name}) sukses`,
        sp.file.key
      );
    }
  }

  console.log("\n=== SEMUA VERIFIKASI LULUS 100% ===");
}

main()
  .catch((err: unknown) => {
    console.error("\n[Verifikasi Gagal]:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
