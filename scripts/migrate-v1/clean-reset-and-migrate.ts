import "../../prisma/seed/load-env";
import pg from "pg";
import { hashPassword } from "better-auth/crypto";
import { type PeriodStatus, type TermType } from "../../src/generated/prisma/client";
import { type SystemRoleKey } from "../../src/server/authz/permissions";
import { DEFAULT_ROLE_PERMISSIONS } from "../../src/server/authz/role-presets";
import { prisma } from "../../src/server/db/prisma";
import {
  PAUD_GRADING_POLICY,
  PAUD_LEARNING_OUTCOMES,
  PAUD_OBJECTIVES,
  PAUD_SUBJECTS,
  mapPaudScoreToQualitative,
  mapV1IndicatorToObjectiveCode,
  mapV1SubjectIdToCanonical,
  type CanonicalSubjectCode,
  type PaudGradeKey,
} from "../../prisma/seed/paud-curriculum";
import { PROFILE_DIMENSIONS_SEED } from "../../prisma/seed/presets";
import {
  chunkArray,
  cleanOptionalText,
  extractR2Key,
  mapGender,
  mapGuardianRelation,
  mapReligion,
  normalizePgUrl,
  type V1AbsentRecord,
  type V1AcademicYear,
  type V1ClassAcademicYear,
  type V1File,
  type V1GradeLevel,
  type V1HealthRecord,
  type V1Indicator,
  type V1Parent,
  type V1SchoolProfile,
  type V1Semester,
  type V1Student,
  type V1StudentAssessment,
  type V1StudentClass,
  type V1StudentRaport,
  type V1Subject,
  type V1Teacher,
  type V1TeacherSubject,
  type V1User,
} from "./helpers";

const BATCH_SIZE = 250;
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";
const ADMIN_EMAIL = "admin@tkislambakti5kuto.sch.id";
const DEFAULT_USER_PASSWORD = "password123";

const EXCLUDED_TEACHER_IDS = new Set([1, 6, 9]);
const EXCLUDED_CAY_IDS = new Set([5]);
const MERGED_PARENT_TO_PRIMARY = new Map<number, number>([[47, 38]]);
const PREFERRED_SC_BY_STUDENT_AY = new Map<string, number>([["17:2", 142]]);

interface V1ClassAcademicYearClean extends V1ClassAcademicYear {
  grade_level_id: number;
}

interface V1Snapshot {
  school: V1SchoolProfile;
  users: V1User[];
  teachers: V1Teacher[];
  parents: V1Parent[];
  students: V1Student[];
  religions: Map<number, string>;
  academicYears: V1AcademicYear[];
  semesters: V1Semester[];
  gradeLevels: V1GradeLevel[];
  classAcademicYears: V1ClassAcademicYearClean[];
  studentClasses: V1StudentClass[];
  subjects: V1Subject[];
  indicators: V1Indicator[];
  teacherSubjects: V1TeacherSubject[];
  assessments: V1StudentAssessment[];
  raports: V1StudentRaport[];
  healthRecords: V1HealthRecord[];
  absentRecords: V1AbsentRecord[];
  files: V1File[];
}

function normalizePersonName(raw: string): string {
  const collapsed = raw.trim().replace(/\s+/g, " ");
  if (!collapsed) return collapsed;
  const hasLower = /[a-z]/.test(collapsed);
  if (!hasLower && collapsed.length > 3) {
    return collapsed
      .toLowerCase()
      .split(" ")
      .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
      .join(" ");
  }
  return collapsed;
}

function cleanStudentIdentityCode(raw: string | null | undefined): string | null {
  const cleaned = cleanOptionalText(raw);
  if (!cleaned) return null;
  if (/^(-+|0+-?|[0-9]{1,2})$/.test(cleaned)) return null;
  return cleaned;
}

function normalizeClassName(raw: string): string {
  const collapsed = raw.trim().replace(/\s+/g, " ");
  return collapsed.replace(/tahun\)/gi, "Tahun)");
}

function normalizeTeacherDetails(
  teacher: V1Teacher,
  phoneOverride?: string | null
): {
  fullName: string;
  frontTitle: string | null;
  backTitle: string | null;
  nip: string | null;
  nuptk: string | null;
  phone: string | null;
} {
  if (teacher.teacher_id === 8) {
    return {
      fullName: "Ummu Fikriyah",
      frontTitle: null,
      backTitle: "S.Pd.AUD",
      nip: cleanOptionalText(teacher.nip),
      nuptk: cleanOptionalText(teacher.nuptk),
      phone: cleanOptionalText(teacher.phone) ?? cleanOptionalText(phoneOverride),
    };
  }
  const rawJoined = `${teacher.first_name ?? ""} ${teacher.last_name ?? ""}`
    .trim()
    .replace(/\s+/g, " ");
  let fullName = rawJoined;
  let backTitle = cleanOptionalText(teacher.suffix_title);

  if (!backTitle && fullName.endsWith(" S.Pd.AUD")) {
    fullName = fullName.replace(/\s+S\.Pd\.AUD$/, "").trim();
    backTitle = "S.Pd.AUD";
  } else if (!backTitle && fullName.endsWith(" A.Md")) {
    fullName = fullName.replace(/\s+A\.Md$/, "").trim();
    backTitle = "A.Md";
  }

  return {
    fullName: normalizePersonName(fullName || "Pendidik"),
    frontTitle: cleanOptionalText(teacher.prefix_title),
    backTitle,
    nip: cleanOptionalText(teacher.nip),
    nuptk: cleanOptionalText(teacher.nuptk),
    phone: cleanOptionalText(teacher.phone) ?? cleanOptionalText(phoneOverride),
  };
}

function resolveUniqueUsername(
  rawUsername: string | null | undefined,
  fallbackPrefix: string,
  usedUsernames: Set<string>
): string {
  const sanitizedBase = (rawUsername ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9._@-]/g, "");
  let candidate = sanitizedBase.length >= 3 ? sanitizedBase : fallbackPrefix;
  if (candidate === ADMIN_USERNAME || usedUsernames.has(candidate)) {
    let idx = 2;
    while (usedUsernames.has(`${candidate}_${idx}`) || `${candidate}_${idx}` === ADMIN_USERNAME) {
      idx += 1;
    }
    candidate = `${candidate}_${idx}`;
  }
  usedUsernames.add(candidate);
  return candidate;
}

function resolveUniqueEmail(
  rawEmail: string | null | undefined,
  fallbackLocal: string,
  usedEmails: Set<string>
): string {
  const cleaned = (rawEmail ?? "").trim().toLowerCase();
  let candidate =
    cleaned.includes("@") && cleaned.length >= 5
      ? cleaned
      : `${fallbackLocal}@tkislambakti5kuto.sch.id`;
  if (candidate === ADMIN_EMAIL || usedEmails.has(candidate)) {
    const [localPart, domainPart = "tkislambakti5kuto.sch.id"] =
      candidate.split("@");
    let idx = 2;
    while (usedEmails.has(`${localPart}+${idx}@${domainPart}`)) {
      idx += 1;
    }
    candidate = `${localPart}+${idx}@${domainPart}`;
  }
  usedEmails.add(candidate);
  return candidate;
}

async function fetchV1Snapshot(v1Pool: pg.Pool): Promise<V1Snapshot> {
  const [
    schoolRes,
    usersRes,
    teachersRes,
    parentsRes,
    studentsRes,
    religionsRes,
    ayRes,
    semRes,
    glRes,
    cayRes,
    scRes,
    subjRes,
    indRes,
    tsRes,
    assessRes,
    raportRes,
    healthRes,
    absentRes,
    fileRes,
  ] = await Promise.all([
    v1Pool.query<V1SchoolProfile>(
      `SELECT * FROM "SchoolProfiles" WHERE deleted_at IS NULL ORDER BY school_profile_id ASC LIMIT 1`
    ),
    v1Pool.query<V1User>(
      `SELECT * FROM "Users" WHERE deleted_at IS NULL ORDER BY user_id ASC`
    ),
    v1Pool.query<V1Teacher>(
      `SELECT * FROM "Teachers" WHERE deleted_at IS NULL ORDER BY teacher_id ASC`
    ),
    v1Pool.query<V1Parent>(
      `SELECT * FROM "Parents" WHERE deleted_at IS NULL ORDER BY parent_id ASC`
    ),
    v1Pool.query<V1Student>(
      `SELECT * FROM "Students" WHERE deleted_at IS NULL ORDER BY student_id ASC`
    ),
    v1Pool.query<{ religion_id: number; name: string }>(
      `SELECT religion_id, name FROM "Religions"`
    ),
    v1Pool.query<V1AcademicYear>(
      `SELECT * FROM "AcademicYears" WHERE deleted_at IS NULL ORDER BY academic_year_id ASC`
    ),
    v1Pool.query<V1Semester>(
      `SELECT * FROM "Semesters" WHERE deleted_at IS NULL ORDER BY semester_id ASC`
    ),
    v1Pool.query<V1GradeLevel>(
      `SELECT * FROM "GradeLevels" WHERE deleted_at IS NULL ORDER BY grade_level_id ASC`
    ),
    v1Pool.query<V1ClassAcademicYearClean>(
      `SELECT cay.*, cl.class_name, cl.grade_level_id
       FROM "ClassAcademicYears" cay
       JOIN "Classes" cl ON cl.class_id = cay.class_id
       WHERE cay.deleted_at IS NULL
       ORDER BY cay.academic_year_id ASC, cay.class_academic_year_id ASC`
    ),
    v1Pool.query<V1StudentClass>(
      `SELECT sc.*, cay.academic_year_id
       FROM "StudentClasses" sc
       JOIN "ClassAcademicYears" cay ON cay.class_academic_year_id = sc.class_academic_year_id
       WHERE sc.deleted_at IS NULL
       ORDER BY sc.student_class_id ASC`
    ),
    v1Pool.query<V1Subject>(`SELECT * FROM "Subjects" ORDER BY subject_id ASC`),
    v1Pool.query<V1Indicator>(
      `SELECT * FROM "Indicators" ORDER BY indicator_id ASC`
    ),
    v1Pool.query<V1TeacherSubject>(
      `SELECT ts.*, sem.academic_year_id
       FROM "TeacherSubjects" ts
       JOIN "Semesters" sem ON sem.semester_id = ts.semester_id
       ORDER BY ts.teacher_subject_id ASC`
    ),
    v1Pool.query<V1StudentAssessment>(
      `SELECT sa.*, sc.student_id, sc.class_academic_year_id, cay.academic_year_id, ts.subject_id, ts.teacher_id, ts.semester_id
       FROM "StudentAssessments" sa
       JOIN "StudentClasses" sc ON sc.student_class_id = sa.student_class_id
       JOIN "ClassAcademicYears" cay ON cay.class_academic_year_id = sc.class_academic_year_id
       JOIN "TeacherSubjects" ts ON ts.teacher_subject_id = sa.teacher_subject_id
       WHERE sa.deleted_at IS NULL
       ORDER BY sa.student_assessment_id ASC`
    ),
    v1Pool.query<V1StudentRaport>(
      `SELECT sr.*, sc.student_id, sc.class_academic_year_id, cay.academic_year_id, ts.subject_id, ts.teacher_id
       FROM "StudentRaports" sr
       JOIN "StudentClasses" sc ON sc.student_class_id = sr.student_class_id
       JOIN "ClassAcademicYears" cay ON cay.class_academic_year_id = sc.class_academic_year_id
       JOIN "TeacherSubjects" ts ON ts.teacher_subject_id = sr.teacher_subject_id
       WHERE sr.deleted_at IS NULL
       ORDER BY sr.student_raport_id ASC`
    ),
    v1Pool.query<V1HealthRecord>(
      `SELECT hr.id, hr.student_id, hr.semester_id, lp.name AS phase_name, hr.student_weight, hr.student_height
       FROM "StudentHealthRecords" hr
       LEFT JOIN "LearningPhases" lp ON lp.phase_id = hr.phase_id
       WHERE hr.deleted_at IS NULL
       ORDER BY hr.id ASC`
    ),
    v1Pool.query<V1AbsentRecord>(
      `SELECT id, student_id, semester_id, sick, permission, absent
       FROM "StudentAbsentRecords"
       WHERE deleted_at IS NULL
       ORDER BY id ASC`
    ),
    v1Pool.query<V1File>(
      `SELECT id, filename, url, mime, size, module, "entityId", created_at
       FROM "File"
       WHERE deleted_at IS NULL
       ORDER BY id ASC`
    ),
  ]);

  const school = schoolRes.rows[0];
  if (!school) {
    throw new Error("SchoolProfiles di DB v1 kosong.");
  }

  return {
    school,
    users: usersRes.rows,
    teachers: teachersRes.rows,
    parents: parentsRes.rows,
    students: studentsRes.rows,
    religions: new Map(religionsRes.rows.map((r) => [r.religion_id, r.name])),
    academicYears: ayRes.rows,
    semesters: semRes.rows,
    gradeLevels: glRes.rows,
    classAcademicYears: cayRes.rows,
    studentClasses: scRes.rows,
    subjects: subjRes.rows,
    indicators: indRes.rows,
    teacherSubjects: tsRes.rows,
    assessments: assessRes.rows,
    raports: raportRes.rows,
    healthRecords: healthRes.rows,
    absentRecords: absentRes.rows,
    files: fileRes.rows,
  };
}

interface CleanPlanSummary {
  cleanTeachers: V1Teacher[];
  excludedTeachersCount: number;
  excludedOrphanUsersCount: number;
  cleanStudents: V1Student[];
  cleanGuardiansCount: number;
  skippedDashParentsCount: number;
  mergedParentsCount: number;
  cleanCays: V1ClassAcademicYearClean[];
  canonicalScByStudentAy: Map<string, V1StudentClass>;
  unenrolledStudentsCount: number;
  mappedAssessmentsCount: number;
  deduplicatedScoresCount: number;
  unmappedAssessmentsCount: number;
  mappedRaportsCount: number;
  deduplicatedRaportSubjectsCount: number;
  unmappedRaportsCount: number;
  deduplicatedHealthCount: number;
  deduplicatedAbsentCount: number;
  logoFilesCount: number;
  mappedRaportPhotosCount: number;
  unmappedPhotosCount: number;
}

function prepareCleanPlan(snap: V1Snapshot): CleanPlanSummary {
  const cleanTeachers = snap.teachers.filter(
    (t) => !EXCLUDED_TEACHER_IDS.has(t.teacher_id)
  );
  const teacherUserIds = new Set(cleanTeachers.map((t) => t.user_id));
  const studentUserIds = new Set(snap.students.map((s) => s.user_id));
  const excludedOrphanUsersCount = snap.users.filter(
    (u) => !teacherUserIds.has(u.user_id) && !studentUserIds.has(u.user_id)
  ).length;

  let skippedDashParentsCount = 0;
  let mergedParentsCount = 0;
  let cleanGuardiansCount = 0;
  for (const p of snap.parents) {
    const cleanName = cleanOptionalText(p.full_name);
    if (!cleanName) {
      skippedDashParentsCount += 1;
      continue;
    }
    if (MERGED_PARENT_TO_PRIMARY.has(p.parent_id)) {
      mergedParentsCount += 1;
      continue;
    }
    cleanGuardiansCount += 1;
  }

  const cleanCays = snap.classAcademicYears.filter(
    (cay) => !EXCLUDED_CAY_IDS.has(cay.class_academic_year_id)
  );
  const cleanCayById = new Map(
    cleanCays.map((c) => [c.class_academic_year_id, c])
  );

  // Determine exactly 1 canonical StudentClass per (student_id, academic_year_id)
  const scCandidatesByStudentAy = new Map<string, V1StudentClass[]>();
  for (const sc of snap.studentClasses) {
    if (!cleanCayById.has(sc.class_academic_year_id)) continue;
    const key = `${sc.student_id}:${sc.academic_year_id}`;
    const list = scCandidatesByStudentAy.get(key) ?? [];
    list.push(sc);
    scCandidatesByStudentAy.set(key, list);
  }

  const canonicalScByStudentAy = new Map<string, V1StudentClass>();
  for (const [key, list] of scCandidatesByStudentAy) {
    const preferredId = PREFERRED_SC_BY_STUDENT_AY.get(key);
    const chosen =
      (preferredId ? list.find((item) => item.student_class_id === preferredId) : undefined) ??
      [...list].sort((a, b) => b.student_class_id - a.student_class_id)[0];
    if (chosen) {
      canonicalScByStudentAy.set(key, chosen);
    }
  }

  const enrolledStudentIds = new Set(
    Array.from(canonicalScByStudentAy.values()).map((sc) => sc.student_id)
  );
  const unenrolledStudentsCount = snap.students.filter(
    (s) => !enrolledStudentIds.has(s.student_id)
  ).length;

  const subjectById = new Map(snap.subjects.map((s) => [s.subject_id, s]));
  const indicatorById = new Map(snap.indicators.map((i) => [i.indicator_id, i]));
  const semesterById = new Map(snap.semesters.map((s) => [s.semester_id, s]));

  // Dry-run assessment deduplication count
  let unmappedAssessmentsCount = 0;
  const dedupScoreKeys = new Set<string>();
  for (const sa of snap.assessments) {
    const canonicalSubj = mapV1SubjectIdToCanonical(sa.subject_id);
    const canonicalSc = canonicalScByStudentAy.get(
      `${sa.student_id}:${sa.academic_year_id}`
    );
    const ind = indicatorById.get(sa.indicator_id);
    const sem = semesterById.get(sa.semester_id);
    if (!canonicalSubj || !canonicalSc || !ind || !sem) {
      unmappedAssessmentsCount += 1;
      continue;
    }
    const cay = cleanCayById.get(canonicalSc.class_academic_year_id);
    if (!cay) {
      unmappedAssessmentsCount += 1;
      continue;
    }
    const gradeKey: PaudGradeKey = cay.grade_level_id === 1 ? "A" : "B";
    const objCode = mapV1IndicatorToObjectiveCode({
      canonicalSubject: canonicalSubj,
      indicatorCode: ind.indicator_code,
      indicatorName: ind.indicator_name,
      gradeKey,
    });
    dedupScoreKeys.add(`${cay.class_academic_year_id}:${sa.semester_id}:${objCode}:${sa.student_id}`);
  }

  // Dry-run raport deduplication count
  let unmappedRaportsCount = 0;
  const dedupRaportKeys = new Set<string>();
  const raportById = new Map(snap.raports.map((r) => [r.student_raport_id, r]));
  for (const sr of snap.raports) {
    const canonicalSubj = mapV1SubjectIdToCanonical(sr.subject_id);
    const canonicalSc = canonicalScByStudentAy.get(
      `${sr.student_id}:${sr.academic_year_id}`
    );
    const sem = semesterById.get(sr.semester_id);
    if (!canonicalSubj || !canonicalSc || !sem || !subjectById.has(sr.subject_id)) {
      unmappedRaportsCount += 1;
      continue;
    }
    dedupRaportKeys.add(`${sr.semester_id}:${sr.student_id}:${canonicalSubj}`);
  }

  const healthKeys = new Set(
    snap.healthRecords.map((h) => `${h.student_id}:${h.semester_id}`)
  );
  const absentKeys = new Set(
    snap.absentRecords.map((a) => `${a.student_id}:${a.semester_id}`)
  );

  let logoFilesCount = 0;
  let mappedRaportPhotosCount = 0;
  let unmappedPhotosCount = 0;
  for (const f of snap.files) {
    if (f.module === "school-photo-profile") {
      logoFilesCount += 1;
      continue;
    }
    if (f.module === "student-raports") {
      const sr = raportById.get(f.entityId);
      if (!sr) {
        unmappedPhotosCount += 1;
        continue;
      }
      const canonicalSubj = mapV1SubjectIdToCanonical(sr.subject_id);
      const canonicalSc = canonicalScByStudentAy.get(
        `${sr.student_id}:${sr.academic_year_id}`
      );
      if (!canonicalSubj || !canonicalSc) {
        unmappedPhotosCount += 1;
        continue;
      }
      mappedRaportPhotosCount += 1;
    }
  }

  return {
    cleanTeachers,
    excludedTeachersCount: snap.teachers.length - cleanTeachers.length,
    excludedOrphanUsersCount,
    cleanStudents: snap.students,
    cleanGuardiansCount,
    skippedDashParentsCount,
    mergedParentsCount,
    cleanCays,
    canonicalScByStudentAy,
    unenrolledStudentsCount,
    mappedAssessmentsCount: snap.assessments.length - unmappedAssessmentsCount,
    deduplicatedScoresCount: dedupScoreKeys.size,
    unmappedAssessmentsCount,
    mappedRaportsCount: snap.raports.length - unmappedRaportsCount,
    deduplicatedRaportSubjectsCount: dedupRaportKeys.size,
    unmappedRaportsCount,
    deduplicatedHealthCount: healthKeys.size,
    deduplicatedAbsentCount: absentKeys.size,
    logoFilesCount,
    mappedRaportPhotosCount,
    unmappedPhotosCount,
  };
}

function printPlanReport(snap: V1Snapshot, plan: CleanPlanSummary): void {
  console.log(`\n=== RINGKASAN AUDIT & PEMBERSIHAN DATA (${snap.school.school_name}) ===`);
  console.log(`  - Pendidik v1 -> bersih : ${snap.teachers.length} -> ${plan.cleanTeachers.length} (dibuang ${plan.excludedTeachersCount} dummy/duplikat)`);
  console.log(`  - Akun yatim dibuang    : ${plan.excludedOrphanUsersCount}`);
  console.log(`  - Siswa v1 bersih       : ${plan.cleanStudents.length} (tanpa kelas: ${plan.unenrolledStudentsCount})`);
  console.log(`  - Wali bersih           : ${plan.cleanGuardiansCount} (skip '-': ${plan.skippedDashParentsCount}, merge kakak-adik: ${plan.mergedParentsCount})`);
  console.log(`  - Rombel v1 -> bersih   : ${snap.classAcademicYears.length} -> ${plan.cleanCays.length} (cay_id=5 duplikat digabung)`);
  console.log(`  - Enrollment bersih     : ${plan.canonicalScByStudentAy.size} (1 per siswa per TA; 0 duplikat)`);
  console.log(`  - Kurikulum baru        : ${PAUD_SUBJECTS.length} komponen, ${PAUD_LEARNING_OUTCOMES.length} CP, ${PAUD_OBJECTIVES.length} TP (30 TK A + 30 TK B)`);
  console.log(`  - Nilai terdeduplikasi  : ${plan.mappedAssessmentsCount} v1 -> ${plan.deduplicatedScoresCount} skor bersih (gagal map: ${plan.unmappedAssessmentsCount})`);
  console.log(`  - Rapor terdeduplikasi  : ${plan.mappedRaportsCount} v1 -> ${plan.deduplicatedRaportSubjectsCount} kartu elemen bersih (gagal map: ${plan.unmappedRaportsCount})`);
  console.log(`  - Kesehatan & Absensi   : ${plan.deduplicatedHealthCount} health, ${plan.deduplicatedAbsentCount} absensi`);
  console.log(`  - Foto R2 terpetakan    : ${plan.logoFilesCount} logo + ${plan.mappedRaportPhotosCount} foto siswa (gagal map: ${plan.unmappedPhotosCount})`);
}

async function wipeV2Database(): Promise<void> {
  const rows = await prisma.$queryRawUnsafe<Array<{ tablename: string }>>(
    `SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename != '_prisma_migrations' ORDER BY tablename`
  );
  if (rows.length === 0) return;
  const quoted = rows.map((r) => `"${r.tablename}"`).join(", ");
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${quoted} RESTART IDENTITY CASCADE`);
  console.log(`✓ DB v2 dikosongkan (${rows.length} tabel di-truncate bersih).`);
}

async function seedSystemRolesAndDimensions(): Promise<Map<SystemRoleKey, string>> {
  for (const dim of PROFILE_DIMENSIONS_SEED) {
    await prisma.profileDimension.create({ data: dim });
  }

  const roleByKey = new Map<SystemRoleKey, string>();
  const roleEntries = Object.entries(DEFAULT_ROLE_PERMISSIONS) as Array<
    [SystemRoleKey, (typeof DEFAULT_ROLE_PERMISSIONS)[SystemRoleKey]]
  >;
  for (const [key, config] of roleEntries) {
    const role = await prisma.role.create({
      data: {
        schoolId: null,
        key,
        name: config.name,
        description: config.description,
        permissions: config.permissions,
        isSystem: true,
      },
    });
    roleByKey.set(key, role.id);
  }
  console.log(`✓ System data seeded: ${roleByKey.size} roles, ${PROFILE_DIMENSIONS_SEED.length} profile dimensions.`);
  return roleByKey;
}

async function executeCleanMigration(
  snap: V1Snapshot,
  plan: CleanPlanSummary
): Promise<void> {
  await wipeV2Database();
  const roleByKey = await seedSystemRolesAndDimensions();

  // 1. School
  const s = snap.school;
  const school = await prisma.school.create({
    data: {
      legacyV1Id: s.school_profile_id,
      slug: "tk-islam-bakti-v-kuto",
      name: s.school_name.trim(),
      level: "PAUD_TK",
      isMadrasah: false,
      ownership: "SWASTA",
      governingBody: cleanOptionalText(s.governing_body),
      npsn: cleanOptionalText(s.npsn),
      nss: cleanOptionalText(s.nss),
      address: s.school_address.trim(),
      village: cleanOptionalText(s.school_village_address),
      district: cleanOptionalText(s.school_district_address),
      city: cleanOptionalText(s.school_city_address),
      province: cleanOptionalText(s.school_province_address),
      postalCode: cleanOptionalText(s.zip_code),
      phone: cleanOptionalText(s.school_phone),
      email: cleanOptionalText(s.school_email),
    },
  });
  console.log(`✓ Sekolah dibuat: ${school.name}`);

  // 2. Admin Account (admin / admin123)
  const usedUsernames = new Set<string>([ADMIN_USERNAME]);
  const usedEmails = new Set<string>([ADMIN_EMAIL]);
  const adminPasswordHash = await hashPassword(ADMIN_PASSWORD);

  const adminUser = await prisma.user.create({
    data: {
      name: "Administrator",
      email: ADMIN_EMAIL,
      emailVerified: true,
      username: ADMIN_USERNAME,
      displayUsername: ADMIN_USERNAME,
      role: "admin",
      mustChangePassword: false,
      status: "ACTIVE",
    },
  });
  await prisma.account.create({
    data: {
      userId: adminUser.id,
      accountId: adminUser.id,
      providerId: "credential",
      password: adminPasswordHash,
    },
  });
  await prisma.membership.createMany({
    data: [
      {
        userId: adminUser.id,
        schoolId: school.id,
        roleId: roleByKey.get("FOUNDATION_ADMIN")!,
        status: "ACTIVE",
      },
      {
        userId: adminUser.id,
        schoolId: school.id,
        roleId: roleByKey.get("SCHOOL_ADMIN")!,
        status: "ACTIVE",
      },
    ],
  });
  console.log(`✓ Akun admin dibuat: username='${ADMIN_USERNAME}', role=FOUNDATION_ADMIN+SCHOOL_ADMIN.`);

  // 3. Clean Staff (6 Teachers / Principal) with default password 'password123'
  const v1UserById = new Map(snap.users.map((u) => [u.user_id, u]));
  const dupHarginiPhone =
    cleanOptionalText(snap.teachers.find((t) => t.teacher_id === 6)?.phone) ?? null;

  const staffByV1TeacherId = new Map<
    number,
    { staffId: string; userId: string; fullName: string }
  >();

  for (const t of plan.cleanTeachers) {
    const v1User = v1UserById.get(t.user_id);
    if (!v1User) continue;

    const details = normalizeTeacherDetails(
      t,
      t.teacher_id === 7 ? dupHarginiPhone : null
    );
    const username = resolveUniqueUsername(
      v1User.username,
      `guru_${t.teacher_id}`,
      usedUsernames
    );
    const email = resolveUniqueEmail(
      v1User.email,
      `guru_${t.teacher_id}`,
      usedEmails
    );
    const passwordHash = await hashPassword(DEFAULT_USER_PASSWORD);

    const user = await prisma.user.create({
      data: {
        name: details.fullName,
        email,
        emailVerified: true,
        username,
        displayUsername: username,
        phone: null,
        role: "user",
        mustChangePassword: false,
        status: t.status === 1 && v1User.status === 1 ? "ACTIVE" : "INACTIVE",
        lastLoginAt: v1User.last_login_at,
        legacyV1Id: v1User.user_id,
      },
    });
    await prisma.account.create({
      data: {
        userId: user.id,
        accountId: user.id,
        providerId: "credential",
        password: passwordHash,
      },
    });

    const staff = await prisma.staff.create({
      data: {
        schoolId: school.id,
        userId: user.id,
        fullName: details.fullName,
        frontTitle: details.frontTitle,
        backTitle: details.backTitle,
        nip: details.nip,
        nuptk: details.nuptk,
        gender: mapGender(t.gender),
        birthPlace: cleanOptionalText(t.birth_place),
        birthDate: t.birth_date,
        phone: details.phone,
        email,
        address: cleanOptionalText(t.address),
        position:
          t.teacher_id === s.principal_id ? "Kepala Sekolah" : "Guru Kelas",
        joinDate: t.date_joined,
        status: t.status === 1 ? "ACTIVE" : "INACTIVE",
        legacyV1Id: t.teacher_id,
      },
    });

    const rolesToAssign: SystemRoleKey[] =
      t.teacher_id === s.principal_id ? ["PRINCIPAL", "TEACHER"] : ["TEACHER"];
    for (const rk of rolesToAssign) {
      await prisma.membership.create({
        data: {
          userId: user.id,
          schoolId: school.id,
          roleId: roleByKey.get(rk)!,
          status: "ACTIVE",
        },
      });
    }

    if (t.teacher_id === s.principal_id) {
      await prisma.school.update({
        where: { id: school.id },
        data: { principalStaffId: staff.id },
      });
    }

    staffByV1TeacherId.set(t.teacher_id, {
      staffId: staff.id,
      userId: user.id,
      fullName: details.fullName,
    });
  }
  console.log(`✓ Staff bersih dibuat: ${staffByV1TeacherId.size} pendidik (password default '${DEFAULT_USER_PASSWORD}').`);

  // 4. Clean Guardians (skip '-', merge Adi Tri Wusono 47 -> 38)
  const v1ParentById = new Map(snap.parents.map((p) => [p.parent_id, p]));
  const guardianIdByV1ParentId = new Map<number, string>();

  for (const p of snap.parents) {
    const cleanName = cleanOptionalText(p.full_name);
    if (!cleanName) continue;
    if (MERGED_PARENT_TO_PRIMARY.has(p.parent_id)) continue;

    const guardian = await prisma.guardian.create({
      data: {
        schoolId: school.id,
        fullName: normalizePersonName(cleanName),
        phone: cleanOptionalText(p.phone),
        address: cleanOptionalText(p.address),
        occupation: cleanOptionalText(p.occupation),
        legacyV1Id: p.parent_id,
      },
    });
    guardianIdByV1ParentId.set(p.parent_id, guardian.id);
  }
  for (const [aliasParentId, primaryParentId] of MERGED_PARENT_TO_PRIMARY) {
    const targetGuardianId = guardianIdByV1ParentId.get(primaryParentId);
    if (targetGuardianId) {
      guardianIdByV1ParentId.set(aliasParentId, targetGuardianId);
    }
  }
  console.log(`✓ Wali murid bersih dibuat: ${new Set(guardianIdByV1ParentId.values()).size} profil.`);

  // 5. Clean 78 Students + User + Account (password 'password123') + Membership(STUDENT)
  const usedNis = new Set<string>();
  const usedNisn = new Set<string>();
  const studentIdByV1StudentId = new Map<number, string>();

  for (const st of plan.cleanStudents) {
    const v1User = v1UserById.get(st.user_id);
    if (!v1User) continue;

    const fullName = normalizePersonName(
      `${st.first_name ?? ""} ${st.last_name ?? ""}`
    );
    const username = resolveUniqueUsername(
      v1User.username,
      `siswa_${st.student_id}`,
      usedUsernames
    );
    const email = resolveUniqueEmail(
      v1User.email,
      `siswa_${st.student_id}`,
      usedEmails
    );
    const passwordHash = await hashPassword(DEFAULT_USER_PASSWORD);

    let nis = cleanStudentIdentityCode(st.nis);
    if (nis && usedNis.has(nis)) nis = null;
    if (nis) usedNis.add(nis);

    let nisn = cleanStudentIdentityCode(st.nisn);
    if (nisn && usedNisn.has(nisn)) nisn = null;
    if (nisn) usedNisn.add(nisn);

    const user = await prisma.user.create({
      data: {
        name: fullName,
        email,
        emailVerified: true,
        username,
        displayUsername: username,
        phone: null,
        role: "user",
        mustChangePassword: false,
        status: st.status === 1 && v1User.status === 1 ? "ACTIVE" : "INACTIVE",
        lastLoginAt: v1User.last_login_at,
        legacyV1Id: v1User.user_id,
      },
    });
    await prisma.account.create({
      data: {
        userId: user.id,
        accountId: user.id,
        providerId: "credential",
        password: passwordHash,
      },
    });
    await prisma.membership.create({
      data: {
        userId: user.id,
        schoolId: school.id,
        roleId: roleByKey.get("STUDENT")!,
        status: "ACTIVE",
      },
    });

    const religionName = st.religion_id
      ? snap.religions.get(st.religion_id)
      : null;

    const student = await prisma.student.create({
      data: {
        schoolId: school.id,
        userId: user.id,
        nis,
        nisn,
        fullName,
        gender: mapGender(st.gender),
        birthPlace: cleanOptionalText(st.birth_place),
        birthDate: st.birth_date,
        religion: mapReligion(religionName),
        childOrder: st.child_order && st.child_order > 0 ? st.child_order : null,
        address: cleanOptionalText(st.address),
        phone: cleanOptionalText(st.phone),
        entryDate: st.enrollment_date,
        status: st.status === 1 ? "ACTIVE" : "ON_LEAVE",
        legacyV1Id: st.student_id,
      },
    });
    studentIdByV1StudentId.set(st.student_id, student.id);

    if (st.parent_id) {
      const guardianId = guardianIdByV1ParentId.get(st.parent_id);
      const v1Parent = v1ParentById.get(st.parent_id);
      if (guardianId && v1Parent) {
        await prisma.studentGuardian.upsert({
          where: {
            studentId_guardianId: { studentId: student.id, guardianId },
          },
          update: {},
          create: {
            studentId: student.id,
            guardianId,
            relationship: mapGuardianRelation(v1Parent.relation),
            isPrimary: true,
            receivesNotification: true,
          },
        });
      }
    }
  }
  console.log(`✓ Siswa bersih dibuat: ${studentIdByV1StudentId.size} siswa (password default '${DEFAULT_USER_PASSWORD}').`);

  // 6. AcademicYears & Terms (including Genap 2026/2027 PLANNING)
  const latestAyId = snap.academicYears.reduce(
    (max, ay) => (ay.academic_year_id > max ? ay.academic_year_id : max),
    0
  );
  const ayByV1Id = new Map<
    number,
    { id: string; status: PeriodStatus; startYear: number; endYear: number }
  >();

  for (const ay of snap.academicYears) {
    const status: PeriodStatus =
      ay.academic_year_id === latestAyId ? "ACTIVE" : "CLOSED";
    const created = await prisma.academicYear.create({
      data: {
        schoolId: school.id,
        name: ay.label.trim(),
        startYear: ay.start_year,
        endYear: ay.end_year,
        curriculumType: "KURIKULUM_NASIONAL",
        startDate: new Date(Date.UTC(ay.start_year, 6, 1)),
        endDate: new Date(Date.UTC(ay.end_year, 5, 30)),
        status,
        legacyV1Id: ay.academic_year_id,
      },
    });
    ayByV1Id.set(ay.academic_year_id, {
      id: created.id,
      status,
      startYear: ay.start_year,
      endYear: ay.end_year,
    });
  }

  const latestSemId = snap.semesters.reduce(
    (max, sem) => (sem.semester_id > max ? sem.semester_id : max),
    0
  );
  const termByV1Id = new Map<
    number,
    { id: string; academicYearId: string; status: PeriodStatus; endDate: Date; name: string }
  >();
  const createdTermTypesByAy = new Map<string, Set<TermType>>();

  for (const sem of snap.semesters) {
    const ayInfo = ayByV1Id.get(sem.academic_year_id);
    if (!ayInfo) continue;

    const type: TermType = sem.name.toLowerCase().includes("genap")
      ? "GENAP"
      : "GANJIL";
    const status: PeriodStatus =
      sem.semester_id === latestSemId && ayInfo.status === "ACTIVE"
        ? "ACTIVE"
        : "CLOSED";

    const created = await prisma.term.create({
      data: {
        schoolId: school.id,
        academicYearId: ayInfo.id,
        type,
        name: sem.name.trim(),
        startDate: sem.start_date,
        endDate: sem.end_date,
        status,
        legacyV1Id: sem.semester_id,
      },
    });
    termByV1Id.set(sem.semester_id, {
      id: created.id,
      academicYearId: ayInfo.id,
      status,
      endDate: sem.end_date,
      name: created.name,
    });

    const set = createdTermTypesByAy.get(ayInfo.id) ?? new Set<TermType>();
    set.add(type);
    createdTermTypesByAy.set(ayInfo.id, set);
  }

  // Ensure Genap 2026/2027 exists as PLANNING term
  const activeAy = ayByV1Id.get(latestAyId);
  if (activeAy) {
    const existingTypes = createdTermTypesByAy.get(activeAy.id) ?? new Set<TermType>();
    if (!existingTypes.has("GENAP")) {
      await prisma.term.create({
        data: {
          schoolId: school.id,
          academicYearId: activeAy.id,
          type: "GENAP",
          name: "Genap",
          startDate: new Date(Date.UTC(activeAy.endYear, 0, 4)),
          endDate: new Date(Date.UTC(activeAy.endYear, 5, 19)),
          status: "PLANNING",
        },
      });
    }
  }
  console.log(`✓ AcademicYears: ${ayByV1Id.size}, Terms: ${termByV1Id.size + 1}.`);

  // 7. GradeLevels (TK A & TK B) + New PAUD Curriculum (4 Subjects, 3 CPs, 60 TPs, GradingPolicy, 16 GradeSubjects)
  const gradeA = await prisma.gradeLevel.create({
    data: {
      schoolId: school.id,
      name: "TK A (4–5 Tahun)",
      numericLevel: 1,
      phase: "FONDASI",
      educationLevel: "PAUD_TK",
      isFinal: false,
      order: 1,
      legacyV1Id: 1,
    },
  });
  const gradeB = await prisma.gradeLevel.create({
    data: {
      schoolId: school.id,
      name: "TK B (5–6 Tahun)",
      numericLevel: 2,
      phase: "FONDASI",
      educationLevel: "PAUD_TK",
      isFinal: true,
      order: 2,
      legacyV1Id: 2,
    },
  });
  const gradeByKey = new Map<PaudGradeKey, typeof gradeA>([
    ["A", gradeA],
    ["B", gradeB],
  ]);

  const gradingPolicy = await prisma.gradingPolicy.create({
    data: {
      schoolId: school.id,
      name: PAUD_GRADING_POLICY.name,
      curriculumType: PAUD_GRADING_POLICY.curriculumType,
      scaleType: PAUD_GRADING_POLICY.scaleType,
      components: PAUD_GRADING_POLICY.components,
      aggregation: PAUD_GRADING_POLICY.aggregation,
      remedialRule: PAUD_GRADING_POLICY.remedialRule,
      roundingDecimals: PAUD_GRADING_POLICY.roundingDecimals,
      qualitativeScale: PAUD_GRADING_POLICY.qualitativeScale,
      descriptionMode: PAUD_GRADING_POLICY.descriptionMode,
      isPreset: PAUD_GRADING_POLICY.isPreset,
    },
  });

  const subjectByCode = new Map<
    CanonicalSubjectCode,
    { id: string; code: CanonicalSubjectCode; name: string; reportOrder: number }
  >();
  for (const subj of PAUD_SUBJECTS) {
    const created = await prisma.subject.create({
      data: {
        schoolId: school.id,
        code: subj.code,
        name: subj.name,
        shortName: subj.shortName,
        description: subj.description,
        kind: subj.kind,
        group: subj.group,
        isHomeroomDefault: subj.isHomeroomDefault,
        status: "ACTIVE",
      },
    });
    subjectByCode.set(subj.code, {
      id: created.id,
      code: subj.code,
      name: created.name,
      reportOrder: subj.reportOrder,
    });
  }

  const outcomeBySubjectCode = new Map<string, string>();
  for (const cp of PAUD_LEARNING_OUTCOMES) {
    const created = await prisma.learningOutcome.create({
      data: {
        schoolId: school.id,
        subjectCode: cp.subjectCode,
        phase: cp.phase,
        element: cp.element,
        description: cp.description,
      },
    });
    outcomeBySubjectCode.set(cp.subjectCode, created.id);
  }

  const loByCompositeKey = new Map<
    string,
    { id: string; code: string; shortDescription: string | null; description: string }
  >();
  for (const obj of PAUD_OBJECTIVES) {
    const subj = subjectByCode.get(obj.subjectCode)!;
    const gl = gradeByKey.get(obj.gradeKey)!;
    const outcomeId = obj.hasLearningOutcome
      ? outcomeBySubjectCode.get(obj.subjectCode) ?? null
      : null;

    const created = await prisma.learningObjective.create({
      data: {
        schoolId: school.id,
        subjectId: subj.id,
        gradeLevelId: gl.id,
        learningOutcomeId: outcomeId,
        domain: "GENERAL",
        code: obj.code,
        description: obj.description,
        shortDescription: obj.shortDescription,
        order: obj.order,
        isActive: true,
        source: "PRESET",
      },
    });
    loByCompositeKey.set(`${obj.subjectCode}:${obj.gradeKey}:${obj.code}`, {
      id: created.id,
      code: created.code,
      shortDescription: created.shortDescription,
      description: created.description,
    });
  }

  const gradeSubjectRows: Array<{
    schoolId: string;
    academicYearId: string;
    gradeLevelId: string;
    subjectId: string;
    curriculumType: "KURIKULUM_NASIONAL";
    gradingPolicyId: string;
    reportOrder: number;
    isMandatory: boolean;
  }> = [];
  for (const ayInfo of ayByV1Id.values()) {
    for (const gl of [gradeA, gradeB]) {
      for (const subj of PAUD_SUBJECTS) {
        const createdSubj = subjectByCode.get(subj.code)!;
        gradeSubjectRows.push({
          schoolId: school.id,
          academicYearId: ayInfo.id,
          gradeLevelId: gl.id,
          subjectId: createdSubj.id,
          curriculumType: "KURIKULUM_NASIONAL",
          gradingPolicyId: gradingPolicy.id,
          reportOrder: subj.reportOrder,
          isMandatory: true,
        });
      }
    }
  }
  await prisma.gradeSubject.createMany({ data: gradeSubjectRows });
  console.log(
    `✓ Kurikulum PAUD/TK: ${subjectByCode.size} mapel/elemen, ${outcomeBySubjectCode.size} CP, ${loByCompositeKey.size} TP (TK A & TK B), ${gradeSubjectRows.length} pemetaan tingkat.`
  );

  // 8. ClassGroups (8 clean rombels) & TeachingAssignments (32 year-long assignments with termId = null)
  const classGroupByCayId = new Map<
    number,
    {
      id: string;
      academicYearId: string;
      gradeLevelId: string;
      gradeKey: PaudGradeKey;
      homeroomStaffId: string;
      homeroomUserId: string;
      name: string;
    }
  >();
  const taByClassAndSubjectCode = new Map<string, string>();

  for (const cay of plan.cleanCays) {
    const ayInfo = ayByV1Id.get(cay.academic_year_id);
    const homeroomInfo = staffByV1TeacherId.get(cay.homeroom_teacher_id);
    if (!ayInfo || !homeroomInfo) continue;

    const gradeKey: PaudGradeKey = cay.grade_level_id === 1 ? "A" : "B";
    const gradeLevel = gradeByKey.get(gradeKey)!;
    const className = normalizeClassName(cay.class_name);

    const cg = await prisma.classGroup.create({
      data: {
        schoolId: school.id,
        academicYearId: ayInfo.id,
        gradeLevelId: gradeLevel.id,
        name: className,
        homeroomStaffId: homeroomInfo.staffId,
        capacity: cay.capacity,
        legacyV1Id: cay.class_academic_year_id,
      },
    });
    classGroupByCayId.set(cay.class_academic_year_id, {
      id: cg.id,
      academicYearId: ayInfo.id,
      gradeLevelId: gradeLevel.id,
      gradeKey,
      homeroomStaffId: homeroomInfo.staffId,
      homeroomUserId: homeroomInfo.userId,
      name: className,
    });

    for (const subj of PAUD_SUBJECTS) {
      const createdSubj = subjectByCode.get(subj.code)!;
      const ta = await prisma.teachingAssignment.create({
        data: {
          schoolId: school.id,
          academicYearId: ayInfo.id,
          termId: null,
          staffId: homeroomInfo.staffId,
          classGroupId: cg.id,
          subjectId: createdSubj.id,
          isPrimary: true,
        },
      });
      taByClassAndSubjectCode.set(`${cg.id}:${subj.code}`, ta.id);
    }
  }
  console.log(
    `✓ Rombel bersih: ${classGroupByCayId.size} kelas, TeachingAssignment: ${taByClassAndSubjectCode.size} (termId = null, sesuai wali kelas).`
  );

  // 9. Clean Enrollments (1 per student per academic year; 0 for students 105, 106, 116)
  const studentNameById = new Map<string, string>();
  const studentRowsDb = await prisma.student.findMany({
    where: { schoolId: school.id },
    select: { id: true, fullName: true },
  });
  for (const row of studentRowsDb) {
    studentNameById.set(row.id, row.fullName);
  }

  const canonicalEnrollments = Array.from(plan.canonicalScByStudentAy.values()).map(
    (sc) => {
      const studentId = studentIdByV1StudentId.get(sc.student_id)!;
      const cgInfo = classGroupByCayId.get(sc.class_academic_year_id)!;
      const ayInfo = ayByV1Id.get(sc.academic_year_id)!;
      return {
        sc,
        studentId,
        studentName: studentNameById.get(studentId) ?? "",
        cgInfo,
        ayInfo,
      };
    }
  );
  canonicalEnrollments.sort(
    (a, b) =>
      a.cgInfo.id.localeCompare(b.cgInfo.id) ||
      a.studentName.localeCompare(b.studentName, "id")
  );

  const rollPerClass = new Map<string, number>();
  const enrollmentByStudentAy = new Map<
    string,
    { id: string; cgInfo: (typeof canonicalEnrollments)[number]["cgInfo"] }
  >();

  for (const item of canonicalEnrollments) {
    const roll = (rollPerClass.get(item.cgInfo.id) ?? 0) + 1;
    rollPerClass.set(item.cgInfo.id, roll);

    const enrollment = await prisma.enrollment.create({
      data: {
        schoolId: school.id,
        studentId: item.studentId,
        classGroupId: item.cgInfo.id,
        academicYearId: item.ayInfo.id,
        rollNumber: roll,
        status: item.ayInfo.status === "CLOSED" ? "COMPLETED" : "ACTIVE",
        joinedAt: item.sc.enrollment_date,
        legacyV1Id: item.sc.student_class_id,
      },
    });
    enrollmentByStudentAy.set(`${item.sc.student_id}:${item.sc.academic_year_id}`, {
      id: enrollment.id,
      cgInfo: item.cgInfo,
    });
  }
  console.log(`✓ Enrollment bersih dibuat: ${enrollmentByStudentAy.size} (0 duplikat).`);

  // 10. Migrate Assessments & Scores (deduplicated & mapped to 60 TPs)
  const v1SubjectById = new Map(snap.subjects.map((s) => [s.subject_id, s]));
  const v1IndicatorById = new Map(snap.indicators.map((i) => [i.indicator_id, i]));

  interface WinningScore {
    priorityTuple: [number, number, number, number];
    teachingAssignmentId: string;
    termId: string;
    termEndDate: Date;
    loId: string;
    loCode: string;
    loTitle: string;
    loDesc: string;
    studentId: string;
    enrollmentId: string;
    score: number;
    gradedById: string;
    legacyV1Id: number;
  }

  function isHigherPriority(
    a: [number, number, number, number],
    b: [number, number, number, number]
  ): boolean {
    for (let i = 0; i < 4; i += 1) {
      if (a[i] !== b[i]) return a[i] > b[i];
    }
    return false;
  }

  const winningScores = new Map<string, WinningScore>();
  for (const sa of snap.assessments) {
    const canonicalSubj = mapV1SubjectIdToCanonical(sa.subject_id);
    const termInfo = termByV1Id.get(sa.semester_id);
    const enrollInfo = enrollmentByStudentAy.get(
      `${sa.student_id}:${sa.academic_year_id}`
    );
    const studentId = studentIdByV1StudentId.get(sa.student_id);
    const ind = v1IndicatorById.get(sa.indicator_id);
    const v1Subj = v1SubjectById.get(sa.subject_id);
    if (!canonicalSubj || !termInfo || !enrollInfo || !studentId || !ind || !v1Subj) {
      continue;
    }

    const cgInfo = enrollInfo.cgInfo;
    const taId = taByClassAndSubjectCode.get(`${cgInfo.id}:${canonicalSubj}`);
    if (!taId) continue;

    const targetCode = mapV1IndicatorToObjectiveCode({
      canonicalSubject: canonicalSubj,
      indicatorCode: ind.indicator_code,
      indicatorName: ind.indicator_name,
      gradeKey: cgInfo.gradeKey,
    });
    const lo = loByCompositeKey.get(`${canonicalSubj}:${cgInfo.gradeKey}:${targetCode}`);
    if (!lo) continue;

    const priorityTuple: [number, number, number, number] = [
      v1Subj.deleted_at === null ? 1 : 0,
      sa.class_academic_year_id ===
      plan.canonicalScByStudentAy.get(`${sa.student_id}:${sa.academic_year_id}`)
        ?.class_academic_year_id
        ? 1
        : 0,
      sa.updated_at.getTime(),
      sa.student_assessment_id,
    ];

    const key = `${taId}:${termInfo.id}:${lo.id}:${studentId}`;
    const current = winningScores.get(key);
    if (current && !isHigherPriority(priorityTuple, current.priorityTuple)) {
      continue;
    }

    winningScores.set(key, {
      priorityTuple,
      teachingAssignmentId: taId,
      termId: termInfo.id,
      termEndDate: termInfo.endDate,
      loId: lo.id,
      loCode: lo.code,
      loTitle: `${lo.code} — ${lo.shortDescription ?? lo.description.slice(0, 70)}`,
      loDesc: lo.description,
      studentId,
      enrollmentId: enrollInfo.id,
      score: sa.score,
      gradedById: cgInfo.homeroomUserId,
      legacyV1Id: sa.student_assessment_id,
    });
  }

  const assessmentIdByKey = new Map<string, string>();
  const scoreInserts: Array<{
    assessmentId: string;
    studentId: string;
    enrollmentId: string;
    score: number;
    qualitative: string;
    gradedById: string;
    legacyV1Id: number;
  }> = [];

  for (const item of winningScores.values()) {
    const assessKey = `${item.teachingAssignmentId}:${item.termId}:${item.loId}`;
    let assessmentId = assessmentIdByKey.get(assessKey);
    if (!assessmentId) {
      const created = await prisma.assessment.create({
        data: {
          schoolId: school.id,
          teachingAssignmentId: item.teachingAssignmentId,
          termId: item.termId,
          title: item.loTitle,
          purpose: "SUMMATIVE",
          domain: "GENERAL",
          componentKey: "OBS",
          technique: "OBSERVATION",
          date: item.termEndDate,
          maxScore: 4,
          weight: 1,
          description: item.loDesc,
          isPublishedToPortal: true,
        },
      });
      await prisma.assessmentObjective.create({
        data: {
          assessmentId: created.id,
          learningObjectiveId: item.loId,
        },
      });
      assessmentId = created.id;
      assessmentIdByKey.set(assessKey, assessmentId);
    }

    scoreInserts.push({
      assessmentId,
      studentId: item.studentId,
      enrollmentId: item.enrollmentId,
      score: item.score,
      qualitative: mapPaudScoreToQualitative(item.score),
      gradedById: item.gradedById,
      legacyV1Id: item.legacyV1Id,
    });
  }

  for (const chunk of chunkArray(scoreInserts, BATCH_SIZE)) {
    await prisma.assessmentScore.createMany({ data: chunk });
  }
  console.log(
    `✓ Assessments: ${assessmentIdByKey.size}, Scores bersih: ${scoreInserts.length}.`
  );

  // 11. ReportTemplate, ReportPeriods, ReportCards, ReportCardSubjects, HealthRecords
  const reportTemplate = await prisma.reportTemplate.create({
    data: {
      schoolId: school.id,
      name: "Template Rapor PAUD/TK Kurikulum Nasional",
      educationLevel: "PAUD_TK",
      curriculumType: "KURIKULUM_NASIONAL",
      config: {
        version: 2,
        scale: "PAUD_QUALITATIVE",
        showDocumentationPhotos: true,
      },
      isDefault: true,
    },
  });

  const reportPeriodIdByTermId = new Map<string, string>();
  for (const termInfo of termByV1Id.values()) {
    const isClosed = termInfo.status === "CLOSED";
    const rp = await prisma.reportPeriod.create({
      data: {
        schoolId: school.id,
        termId: termInfo.id,
        type: "END_TERM",
        name: `Rapor Semester ${termInfo.name}`,
        inputStart: termInfo.endDate,
        inputEnd: termInfo.endDate,
        issueDate: termInfo.endDate,
        issuePlace: cleanOptionalText(s.school_city_address) ?? "Karanganyar",
        templateId: reportTemplate.id,
        status: isClosed ? "PUBLISHED" : "OPEN",
        publishAt: isClosed ? termInfo.endDate : null,
      },
    });
    reportPeriodIdByTermId.set(termInfo.id, rp.id);
  }

  const absentByStudentSem = new Map<string, V1AbsentRecord>();
  for (const ab of snap.absentRecords) {
    absentByStudentSem.set(`${ab.student_id}:${ab.semester_id}`, ab);
  }

  const reportCardByStudentTerm = new Map<string, string>();
  for (const sr of snap.raports) {
    const termInfo = termByV1Id.get(sr.semester_id);
    const enrollInfo = enrollmentByStudentAy.get(
      `${sr.student_id}:${sr.academic_year_id}`
    );
    const studentId = studentIdByV1StudentId.get(sr.student_id);
    if (!termInfo || !enrollInfo || !studentId) continue;

    const reportPeriodId = reportPeriodIdByTermId.get(termInfo.id);
    if (!reportPeriodId) continue;

    const rcKey = `${reportPeriodId}:${studentId}`;
    if (reportCardByStudentTerm.has(rcKey)) continue;

    const absent = absentByStudentSem.get(`${sr.student_id}:${sr.semester_id}`);
    const isClosed = termInfo.status === "CLOSED";
    const rc = await prisma.reportCard.create({
      data: {
        schoolId: school.id,
        reportPeriodId,
        studentId,
        enrollmentId: enrollInfo.id,
        classGroupId: enrollInfo.cgInfo.id,
        curriculumType: "KURIKULUM_NASIONAL",
        status: isClosed ? "PUBLISHED" : "DRAFT",
        sickDays: absent?.sick ?? 0,
        permitDays: absent?.permission ?? 0,
        absentDays: absent?.absent ?? 0,
        publishedAt: isClosed ? termInfo.endDate : null,
      },
    });
    reportCardByStudentTerm.set(rcKey, rc.id);
  }

  // Group & pick deterministic winner per (reportCardId, canonicalSubject)
  interface RaportCandidate {
    sr: V1StudentRaport;
    reportCardId: string;
    canonicalCode: CanonicalSubjectCode;
    subjectId: string;
    reportOrder: number;
    taId: string;
    canonicalCayId: number;
    isSubjectActive: boolean;
    hasNarrative: boolean;
  }

  const raportCandidatesByKey = new Map<string, RaportCandidate[]>();
  const resolvedPhotoTargetByV1RaportId = new Map<
    number,
    {
      studentId: string;
      teachingAssignmentId: string;
      termId: string;
      uploaderUserId: string;
    }
  >();

  for (const sr of snap.raports) {
    const canonicalCode = mapV1SubjectIdToCanonical(sr.subject_id);
    const termInfo = termByV1Id.get(sr.semester_id);
    const enrollInfo = enrollmentByStudentAy.get(
      `${sr.student_id}:${sr.academic_year_id}`
    );
    const studentId = studentIdByV1StudentId.get(sr.student_id);
    const v1Subj = v1SubjectById.get(sr.subject_id);
    const canonicalSc = plan.canonicalScByStudentAy.get(
      `${sr.student_id}:${sr.academic_year_id}`
    );
    if (
      !canonicalCode ||
      !termInfo ||
      !enrollInfo ||
      !studentId ||
      !v1Subj ||
      !canonicalSc
    ) {
      continue;
    }

    const reportPeriodId = reportPeriodIdByTermId.get(termInfo.id);
    const reportCardId = reportPeriodId
      ? reportCardByStudentTerm.get(`${reportPeriodId}:${studentId}`)
      : undefined;
    const subjInfo = subjectByCode.get(canonicalCode);
    const taId = taByClassAndSubjectCode.get(`${enrollInfo.cgInfo.id}:${canonicalCode}`);
    if (!reportCardId || !subjInfo || !taId) continue;

    // Even if this v1 raport loses duplicate tie-break, its photos map cleanly here!
    resolvedPhotoTargetByV1RaportId.set(sr.student_raport_id, {
      studentId,
      teachingAssignmentId: taId,
      termId: termInfo.id,
      uploaderUserId: enrollInfo.cgInfo.homeroomUserId,
    });

    const key = `${reportCardId}:${subjInfo.id}`;
    const list = raportCandidatesByKey.get(key) ?? [];
    list.push({
      sr,
      reportCardId,
      canonicalCode,
      subjectId: subjInfo.id,
      reportOrder: subjInfo.reportOrder,
      taId,
      canonicalCayId: canonicalSc.class_academic_year_id,
      isSubjectActive: v1Subj.deleted_at === null,
      hasNarrative: Boolean(cleanOptionalText(sr.narrative)),
    });
    raportCandidatesByKey.set(key, list);
  }

  for (const list of raportCandidatesByKey.values()) {
    list.sort((a, b) => {
      if (a.isSubjectActive !== b.isSubjectActive) {
        return a.isSubjectActive ? -1 : 1;
      }
      const aCanonicalCay = a.sr.class_academic_year_id === a.canonicalCayId;
      const bCanonicalCay = b.sr.class_academic_year_id === b.canonicalCayId;
      if (aCanonicalCay !== bCanonicalCay) {
        return aCanonicalCay ? -1 : 1;
      }
      if (a.hasNarrative !== b.hasNarrative) {
        return a.hasNarrative ? -1 : 1;
      }
      return (
        b.sr.updated_at.getTime() - a.sr.updated_at.getTime() ||
        b.sr.student_raport_id - a.sr.student_raport_id
      );
    });

    const winner = list[0];
    const predicate =
      cleanOptionalText(winner.sr.grade) ??
      (winner.sr.final_score !== null
        ? mapPaudScoreToQualitative(winner.sr.final_score)
        : null);

    await prisma.reportCardSubject.create({
      data: {
        reportCardId: winner.reportCardId,
        subjectId: winner.subjectId,
        teachingAssignmentId: winner.taId,
        reportOrder: winner.reportOrder,
        finalScore: winner.sr.final_score,
        predicate,
        description: cleanOptionalText(winner.sr.narrative),
        descriptionSource: "AI",
        legacyV1Id: winner.sr.student_raport_id,
      },
    });
  }

  // Deduplicated HealthRecords
  const healthByStudentSem = new Map<string, V1HealthRecord>();
  for (const hr of snap.healthRecords) {
    healthByStudentSem.set(`${hr.student_id}:${hr.semester_id}`, hr);
  }
  const healthInserts: Array<{
    schoolId: string;
    studentId: string;
    termId: string;
    measuredAt: Date;
    heightCm: number | null;
    weightKg: number | null;
    notes: string | null;
    legacyV1Id: number;
  }> = [];
  for (const hr of healthByStudentSem.values()) {
    const studentId = studentIdByV1StudentId.get(hr.student_id);
    const termInfo = termByV1Id.get(hr.semester_id);
    if (!studentId || !termInfo) continue;
    healthInserts.push({
      schoolId: school.id,
      studentId,
      termId: termInfo.id,
      measuredAt: termInfo.endDate,
      heightCm: hr.student_height,
      weightKg: hr.student_weight,
      notes: hr.phase_name ? `Fase: ${hr.phase_name.trim()}` : null,
      legacyV1Id: hr.id,
    });
  }
  if (healthInserts.length > 0) {
    await prisma.healthRecord.createMany({ data: healthInserts });
  }
  console.log(
    `✓ ReportCards: ${reportCardByStudentTerm.size}, ReportCardSubjects: ${raportCandidatesByKey.size}, HealthRecords: ${healthInserts.length}.`
  );

  // 12. Migrate R2 Files (1 School Logo + 484 SubjectDocumentationPhoto)
  const r2Bucket = process.env.R2_BUCKET_NAME?.trim() || "zatzet-raport-assets";
  const usedKeys = new Set<string>();
  let logoCount = 0;

  interface PhotoQueueItem {
    file: V1File;
    key: string;
    target: {
      studentId: string;
      teachingAssignmentId: string;
      termId: string;
      uploaderUserId: string;
    };
  }
  const photosByGroup = new Map<string, PhotoQueueItem[]>();

  for (const f of snap.files) {
    let key = extractR2Key(f.url, f.id, f.filename);
    if (usedKeys.has(key)) key = `${f.id}-${key}`;
    usedKeys.add(key);

    if (f.module === "school-photo-profile") {
      const logoObj = await prisma.fileObject.create({
        data: {
          schoolId: school.id,
          bucket: r2Bucket,
          key,
          filename: f.filename,
          mime: f.mime,
          size: f.size,
          visibility: "PUBLIC",
          entityType: "School",
          entityId: school.id,
          uploadedById: adminUser.id,
          legacyV1Id: f.id,
          createdAt: f.created_at,
        },
      });
      await prisma.school.update({
        where: { id: school.id },
        data: { logoFileId: logoObj.id },
      });
      logoCount += 1;
      continue;
    }

    if (f.module === "student-raports") {
      const target = resolvedPhotoTargetByV1RaportId.get(f.entityId);
      if (!target) continue;
      const groupKey = `${target.studentId}:${target.teachingAssignmentId}:${target.termId}`;
      const list = photosByGroup.get(groupKey) ?? [];
      list.push({ file: f, key, target });
      photosByGroup.set(groupKey, list);
    }
  }

  let docPhotoCount = 0;
  for (const list of photosByGroup.values()) {
    list.sort(
      (a, b) =>
        a.file.created_at.getTime() - b.file.created_at.getTime() ||
        a.file.id - b.file.id
    );
    for (let idx = 0; idx < list.length; idx += 1) {
      const entry = list[idx];
      const fileObj = await prisma.fileObject.create({
        data: {
          schoolId: school.id,
          bucket: r2Bucket,
          key: entry.key,
          filename: entry.file.filename,
          mime: entry.file.mime,
          size: entry.file.size,
          visibility: "PRIVATE",
          entityType: "SubjectDocumentationPhoto",
          entityId: entry.target.teachingAssignmentId,
          uploadedById: entry.target.uploaderUserId,
          legacyV1Id: entry.file.id,
          createdAt: entry.file.created_at,
        },
      });
      await prisma.subjectDocumentationPhoto.create({
        data: {
          schoolId: school.id,
          teachingAssignmentId: entry.target.teachingAssignmentId,
          termId: entry.target.termId,
          studentId: entry.target.studentId,
          fileId: fileObj.id,
          caption: null,
          order: idx,
          showInReport: idx < 3,
          uploadedById: entry.target.uploaderUserId,
          createdAt: entry.file.created_at,
        },
      });
      docPhotoCount += 1;
    }
  }
  console.log(
    `✓ File R2 dimigrasi: ${logoCount} logo sekolah + ${docPhotoCount} SubjectDocumentationPhoto (siap tampil di PDF PAUD & Portal).`
  );
}

async function main(): Promise<void> {
  const isExecute = process.argv.includes("--execute");
  const legacyUrl = process.env.LEGACY_V1_DATABASE_URL?.trim();

  console.log(
    `[Clean Reset & Migrasi v1 -> v2] Mode: ${
      isExecute ? "EXECUTE (reset DB v2 & impor bersih)" : "DRY-RUN (aman, hanya audit baca)"
    }`
  );

  if (!legacyUrl) {
    throw new Error("LEGACY_V1_DATABASE_URL belum diatur di .env.local.");
  }

  const v1Pool = new pg.Pool({
    connectionString: normalizePgUrl(legacyUrl),
    max: 4,
    connectionTimeoutMillis: 15_000,
    idleTimeoutMillis: 5_000,
  });

  try {
    const snap = await fetchV1Snapshot(v1Pool);
    const plan = prepareCleanPlan(snap);
    printPlanReport(snap, plan);

    if (
      plan.unmappedAssessmentsCount > 0 ||
      plan.unmappedRaportsCount > 0 ||
      plan.unmappedPhotosCount > 0
    ) {
      throw new Error(
        `Terdapat data gagal terpetakan! assessments=${plan.unmappedAssessmentsCount}, raports=${plan.unmappedRaportsCount}, photos=${plan.unmappedPhotosCount}`
      );
    }

    if (!isExecute) {
      console.log(
        "\nDry-run lulus 100% tanpa unmapped data. Jalankan dengan --execute untuk mengeksekusi."
      );
      return;
    }

    console.log("\nMemulai reset bersih & migrasi ke DB Raport v2...");
    await executeCleanMigration(snap, plan);
    console.log("\nReset & migrasi bersih selesai dengan sukses!");
  } finally {
    await v1Pool.end();
    await prisma.$disconnect();
  }
}

main().catch((err: unknown) => {
  console.error("[Clean Reset & Migrasi] Gagal:", err);
  process.exit(1);
});
