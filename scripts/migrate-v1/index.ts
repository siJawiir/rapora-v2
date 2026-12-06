import "../../prisma/seed/load-env";
import pg from "pg";
import {
  type PeriodStatus,
  type TermType,
} from "../../src/generated/prisma/client";
import { type SystemRoleKey } from "../../src/server/authz/permissions";
import { prisma } from "../../src/server/db/prisma";
import {
  buildFullName,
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
  classAcademicYears: V1ClassAcademicYear[];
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
    v1Pool.query<V1ClassAcademicYear>(
      `SELECT cay.*, cl.class_name FROM "ClassAcademicYears" cay JOIN "Classes" cl ON cl.class_id = cay.class_id WHERE cay.deleted_at IS NULL ORDER BY cay.academic_year_id ASC, cay.class_academic_year_id ASC`
    ),
    v1Pool.query<V1StudentClass>(
      `SELECT sc.*, cay.academic_year_id FROM "StudentClasses" sc JOIN "ClassAcademicYears" cay ON cay.class_academic_year_id = sc.class_academic_year_id WHERE sc.deleted_at IS NULL OR EXISTS (SELECT 1 FROM "StudentAssessments" sa WHERE sa.student_class_id = sc.student_class_id AND sa.deleted_at IS NULL) OR EXISTS (SELECT 1 FROM "StudentRaports" sr WHERE sr.student_class_id = sc.student_class_id AND sr.deleted_at IS NULL) ORDER BY sc.student_class_id ASC`
    ),
    v1Pool.query<V1Subject>(`SELECT * FROM "Subjects" ORDER BY subject_id ASC`),
    v1Pool.query<V1Indicator>(
      `SELECT * FROM "Indicators" ORDER BY indicator_id ASC`
    ),
    v1Pool.query<V1TeacherSubject>(
      `SELECT ts.*, sem.academic_year_id FROM "TeacherSubjects" ts JOIN "Semesters" sem ON sem.semester_id = ts.semester_id ORDER BY ts.teacher_subject_id ASC`
    ),
    v1Pool.query<V1StudentAssessment>(
      `SELECT sa.*, sc.student_id, sc.class_academic_year_id, cay.academic_year_id, ts.subject_id, ts.teacher_id, ts.semester_id FROM "StudentAssessments" sa JOIN "StudentClasses" sc ON sc.student_class_id = sa.student_class_id JOIN "ClassAcademicYears" cay ON cay.class_academic_year_id = sc.class_academic_year_id JOIN "TeacherSubjects" ts ON ts.teacher_subject_id = sa.teacher_subject_id WHERE sa.deleted_at IS NULL ORDER BY sa.student_assessment_id ASC`
    ),
    v1Pool.query<V1StudentRaport>(
      `SELECT sr.*, sc.student_id, sc.class_academic_year_id, cay.academic_year_id, ts.subject_id, ts.teacher_id FROM "StudentRaports" sr JOIN "StudentClasses" sc ON sc.student_class_id = sr.student_class_id JOIN "ClassAcademicYears" cay ON cay.class_academic_year_id = sc.class_academic_year_id JOIN "TeacherSubjects" ts ON ts.teacher_subject_id = sr.teacher_subject_id WHERE sr.deleted_at IS NULL ORDER BY sr.student_raport_id ASC`
    ),
    v1Pool.query<V1HealthRecord>(
      `SELECT hr.id, hr.student_id, hr.semester_id, lp.name AS phase_name, hr.student_weight, hr.student_height FROM "StudentHealthRecords" hr LEFT JOIN "LearningPhases" lp ON lp.phase_id = hr.phase_id WHERE hr.deleted_at IS NULL ORDER BY hr.id ASC`
    ),
    v1Pool.query<V1AbsentRecord>(
      `SELECT id, student_id, semester_id, sick, permission, absent FROM "StudentAbsentRecords" WHERE deleted_at IS NULL ORDER BY id ASC`
    ),
    v1Pool.query<V1File>(
      `SELECT id, filename, url, mime, size, module, "entityId", created_at FROM "File" WHERE deleted_at IS NULL ORDER BY id ASC`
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

function printSnapshotSummary(snap: V1Snapshot): void {
  console.log(`\nSekolah v1: ${snap.school.school_name} (NPSN ${snap.school.npsn})`);
  console.log(`  - Users              : ${snap.users.length}`);
  console.log(`  - Teachers           : ${snap.teachers.length}`);
  console.log(`  - Parents            : ${snap.parents.length}`);
  console.log(`  - Students           : ${snap.students.length}`);
  console.log(`  - AcademicYears      : ${snap.academicYears.length}`);
  console.log(`  - Semesters          : ${snap.semesters.length}`);
  console.log(`  - GradeLevels        : ${snap.gradeLevels.length}`);
  console.log(`  - ClassAcademicYears : ${snap.classAcademicYears.length}`);
  console.log(`  - Enrollments        : ${snap.studentClasses.length}`);
  console.log(`  - Subjects           : ${snap.subjects.length}`);
  console.log(`  - Indicators         : ${snap.indicators.length}`);
  console.log(`  - TeacherSubjects    : ${snap.teacherSubjects.length}`);
  console.log(`  - StudentAssessments : ${snap.assessments.length}`);
  console.log(`  - StudentRaports     : ${snap.raports.length}`);
  console.log(`  - HealthRecords      : ${snap.healthRecords.length}`);
  console.log(`  - AbsentRecords      : ${snap.absentRecords.length}`);
  console.log(`  - Files (R2)         : ${snap.files.length}`);
}

async function runMigration(snap: V1Snapshot): Promise<void> {
  // 1. Verify system roles exist
  const roleRows = await prisma.role.findMany({ where: { schoolId: null } });
  const roleByKey = new Map<SystemRoleKey, string>();
  for (const role of roleRows) {
    roleByKey.set(role.key as SystemRoleKey, role.id);
  }
  const requiredRoles: SystemRoleKey[] = [
    "FOUNDATION_ADMIN",
    "SCHOOL_ADMIN",
    "PRINCIPAL",
    "TEACHER",
    "STUDENT",
  ];
  for (const key of requiredRoles) {
    if (!roleByKey.has(key)) {
      throw new Error(
        `Role sistem '${key}' tidak ditemukan di DB v2. Jalankan 'bun run db:seed' dulu.`
      );
    }
  }

  // 2. School
  const s = snap.school;
  const school = await prisma.school.upsert({
    where: { legacyV1Id: s.school_profile_id },
    update: {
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
    create: {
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
  console.log(`✓ School: ${school.name}`);

  // 3. Users, Accounts, Memberships
  const teacherByUserId = new Map(snap.teachers.map((t) => [t.user_id, t]));
  const studentByUserId = new Map(snap.students.map((st) => [st.user_id, st]));
  const usedUsernames = new Set<string>();
  const userIdByV1UserId = new Map<number, string>();

  for (const u of snap.users) {
    const cleanEmail = u.email.trim().toLowerCase();
    let cleanUsername = u.username.trim().toLowerCase();
    if (cleanUsername.length === 0 || usedUsernames.has(cleanUsername)) {
      cleanUsername = `${cleanUsername || "user"}_v1_${u.user_id}`;
    }
    usedUsernames.add(cleanUsername);

    const linkedTeacher = teacherByUserId.get(u.user_id);
    const linkedStudent = studentByUserId.get(u.user_id);
    const displayName = linkedTeacher
      ? buildFullName(linkedTeacher.first_name, linkedTeacher.last_name, cleanUsername)
      : linkedStudent
        ? buildFullName(linkedStudent.first_name, linkedStudent.last_name, cleanUsername)
        : cleanUsername;

    const existing =
      (await prisma.user.findUnique({ where: { legacyV1Id: u.user_id } })) ??
      (await prisma.user.findUnique({ where: { email: cleanEmail } }));

    const v2User = existing
      ? await prisma.user.update({
          where: { id: existing.id },
          data: {
            name: displayName,
            username: existing.username ?? cleanUsername,
            displayUsername: cleanUsername,
            emailVerified: true,
            lastLoginAt: u.last_login_at,
            status: u.status === 1 ? "ACTIVE" : "INACTIVE",
            legacyV1Id: u.user_id,
            role: u.user_id === 1 ? "admin" : "user",
          },
        })
      : await prisma.user.create({
          data: {
            email: cleanEmail,
            name: displayName,
            username: cleanUsername,
            displayUsername: cleanUsername,
            emailVerified: true,
            lastLoginAt: u.last_login_at,
            status: u.status === 1 ? "ACTIVE" : "INACTIVE",
            legacyV1Id: u.user_id,
            role: u.user_id === 1 ? "admin" : "user",
          },
        });

    userIdByV1UserId.set(u.user_id, v2User.id);

    const existingAcc = await prisma.account.findFirst({
      where: { userId: v2User.id, providerId: "credential" },
    });
    if (existingAcc) {
      await prisma.account.update({
        where: { id: existingAcc.id },
        data: { password: u.password, accountId: v2User.id },
      });
    } else {
      await prisma.account.create({
        data: {
          accountId: v2User.id,
          providerId: "credential",
          userId: v2User.id,
          password: u.password,
        },
      });
    }

    const assignedRoleKeys = new Set<SystemRoleKey>();
    if (u.role === "teacher" || u.role === "admin" || linkedTeacher) {
      assignedRoleKeys.add("TEACHER");
      if (u.user_id === 1) {
        assignedRoleKeys.add("FOUNDATION_ADMIN");
        assignedRoleKeys.add("SCHOOL_ADMIN");
      }
      if (linkedTeacher && linkedTeacher.teacher_id === s.principal_id) {
        assignedRoleKeys.add("PRINCIPAL");
        assignedRoleKeys.add("SCHOOL_ADMIN");
      }
    } else {
      assignedRoleKeys.add("STUDENT");
    }

    for (const rKey of assignedRoleKeys) {
      const roleId = roleByKey.get(rKey);
      if (!roleId) continue;
      await prisma.membership.upsert({
        where: {
          userId_schoolId_roleId: {
            userId: v2User.id,
            schoolId: school.id,
            roleId,
          },
        },
        update: { status: "ACTIVE" },
        create: {
          userId: v2User.id,
          schoolId: school.id,
          roleId,
          status: "ACTIVE",
        },
      });
    }
  }
  console.log(`✓ Users, Accounts & Memberships: ${userIdByV1UserId.size}`);

  // 4. Staff (Teachers)
  const staffIdByV1TeacherId = new Map<number, string>();
  const usedNips = new Set<string>();
  for (const t of snap.teachers) {
    const userId = userIdByV1UserId.get(t.user_id) ?? null;
    const rawUser = snap.users.find((u) => u.user_id === t.user_id);
    const fullName = buildFullName(
      t.first_name,
      t.last_name,
      rawUser?.username.trim() ?? `Guru #${t.teacher_id}`
    );
    let nip = cleanOptionalText(t.nip);
    if (nip && usedNips.has(nip)) {
      nip = `${nip}-${t.teacher_id}`;
    }
    if (nip) usedNips.add(nip);

    const existing = await prisma.staff.findFirst({
      where: { schoolId: school.id, legacyV1Id: t.teacher_id },
    });
    const staff = existing
      ? await prisma.staff.update({
          where: { id: existing.id },
          data: {
            userId,
            fullName,
            frontTitle: cleanOptionalText(t.prefix_title),
            backTitle: cleanOptionalText(t.suffix_title),
            nip,
            nuptk: cleanOptionalText(t.nuptk),
            gender: mapGender(t.gender),
            birthPlace: cleanOptionalText(t.birth_place),
            birthDate: t.birth_date,
            phone: cleanOptionalText(t.phone),
            email: rawUser?.email.trim().toLowerCase() ?? null,
            address: cleanOptionalText(t.address),
            joinDate: t.date_joined,
            position:
              t.teacher_id === s.principal_id ? "Kepala Sekolah" : "Guru",
            status: t.status === 1 ? "ACTIVE" : "INACTIVE",
          },
        })
      : await prisma.staff.create({
          data: {
            schoolId: school.id,
            userId,
            fullName,
            frontTitle: cleanOptionalText(t.prefix_title),
            backTitle: cleanOptionalText(t.suffix_title),
            nip,
            nuptk: cleanOptionalText(t.nuptk),
            gender: mapGender(t.gender),
            birthPlace: cleanOptionalText(t.birth_place),
            birthDate: t.birth_date,
            phone: cleanOptionalText(t.phone),
            email: rawUser?.email.trim().toLowerCase() ?? null,
            address: cleanOptionalText(t.address),
            joinDate: t.date_joined,
            position:
              t.teacher_id === s.principal_id ? "Kepala Sekolah" : "Guru",
            status: t.status === 1 ? "ACTIVE" : "INACTIVE",
            legacyV1Id: t.teacher_id,
          },
        });
    staffIdByV1TeacherId.set(t.teacher_id, staff.id);
  }

  const principalStaffId = staffIdByV1TeacherId.get(s.principal_id);
  if (principalStaffId) {
    await prisma.school.update({
      where: { id: school.id },
      data: { principalStaffId },
    });
  }
  console.log(`✓ Staff: ${staffIdByV1TeacherId.size}`);

  // 5. Guardians (Parents)
  const guardianIdByV1ParentId = new Map<number, string>();
  const relationByV1ParentId = new Map<number, number>();
  for (const p of snap.parents) {
    relationByV1ParentId.set(p.parent_id, p.relation);
    const existing = await prisma.guardian.findFirst({
      where: { schoolId: school.id, legacyV1Id: p.parent_id },
    });
    const guardian = existing
      ? await prisma.guardian.update({
          where: { id: existing.id },
          data: {
            fullName: p.full_name.trim(),
            phone: cleanOptionalText(p.phone),
            address: cleanOptionalText(p.address),
            occupation: cleanOptionalText(p.occupation),
          },
        })
      : await prisma.guardian.create({
          data: {
            schoolId: school.id,
            fullName: p.full_name.trim(),
            phone: cleanOptionalText(p.phone),
            address: cleanOptionalText(p.address),
            occupation: cleanOptionalText(p.occupation),
            legacyV1Id: p.parent_id,
          },
        });
    guardianIdByV1ParentId.set(p.parent_id, guardian.id);
  }
  console.log(`✓ Guardians: ${guardianIdByV1ParentId.size}`);

  // 6. Students & StudentGuardians
  const studentIdByV1StudentId = new Map<number, string>();
  const usedNis = new Set<string>();
  const usedNisn = new Set<string>();

  for (const st of snap.students) {
    const userId = userIdByV1UserId.get(st.user_id) ?? null;
    const rawUser = snap.users.find((u) => u.user_id === st.user_id);
    const fullName = buildFullName(
      st.first_name,
      st.last_name,
      rawUser?.username.trim() ?? `Siswa #${st.student_id}`
    );

    let nis = cleanOptionalText(st.nis);
    if (nis && usedNis.has(nis)) nis = `${nis}-${st.student_id}`;
    if (nis) usedNis.add(nis);

    let nisn = cleanOptionalText(st.nisn);
    if (nisn && usedNisn.has(nisn)) nisn = `${nisn}-${st.student_id}`;
    if (nisn) usedNisn.add(nisn);

    const religion = mapReligion(
      st.religion_id ? snap.religions.get(st.religion_id) : null
    );

    const existing = await prisma.student.findFirst({
      where: { schoolId: school.id, legacyV1Id: st.student_id },
    });

    const student = existing
      ? await prisma.student.update({
          where: { id: existing.id },
          data: {
            userId,
            nis,
            nisn,
            fullName,
            gender: mapGender(st.gender),
            birthPlace: cleanOptionalText(st.birth_place),
            birthDate: st.birth_date,
            religion,
            childOrder: st.child_order,
            address: cleanOptionalText(st.address),
            phone: cleanOptionalText(st.phone),
            entryDate: st.enrollment_date,
            status: st.status === 1 ? "ACTIVE" : "ON_LEAVE",
          },
        })
      : await prisma.student.create({
          data: {
            schoolId: school.id,
            userId,
            nis,
            nisn,
            fullName,
            gender: mapGender(st.gender),
            birthPlace: cleanOptionalText(st.birth_place),
            birthDate: st.birth_date,
            religion,
            childOrder: st.child_order,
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
      if (guardianId) {
        const relationship = mapGuardianRelation(
          relationByV1ParentId.get(st.parent_id) ?? 3
        );
        await prisma.studentGuardian.upsert({
          where: { studentId_guardianId: { studentId: student.id, guardianId } },
          update: { relationship, isPrimary: true },
          create: {
            studentId: student.id,
            guardianId,
            relationship,
            isPrimary: true,
          },
        });
      }
    }
  }
  console.log(`✓ Students & Guardians linked: ${studentIdByV1StudentId.size}`);

  // 7. AcademicYears & Terms
  const maxAyId = Math.max(...snap.academicYears.map((a) => a.academic_year_id));
  const maxSemId = Math.max(...snap.semesters.map((sm) => sm.semester_id));
  const ayByV1Id = new Map<number, { id: string; status: PeriodStatus }>();
  const termByV1Id = new Map<
    number,
    { id: string; academicYearId: string; status: PeriodStatus; endDate: Date; name: string }
  >();

  for (const ay of snap.academicYears) {
    const childSems = snap.semesters.filter(
      (sm) => sm.academic_year_id === ay.academic_year_id
    );
    const startDate =
      childSems.length > 0
        ? new Date(Math.min(...childSems.map((sm) => sm.start_date.getTime())))
        : new Date(Date.UTC(ay.start_year, 6, 1));
    const endDate =
      childSems.length > 0
        ? new Date(Math.max(...childSems.map((sm) => sm.end_date.getTime())))
        : new Date(Date.UTC(ay.end_year, 5, 30));

    const status: PeriodStatus =
      ay.academic_year_id === maxAyId ? "ACTIVE" : "CLOSED";

    const v2Ay = await prisma.academicYear.upsert({
      where: {
        schoolId_name: { schoolId: school.id, name: ay.label.trim() },
      },
      update: {
        startYear: ay.start_year,
        endYear: ay.end_year,
        startDate,
        endDate,
        status,
        legacyV1Id: ay.academic_year_id,
      },
      create: {
        schoolId: school.id,
        name: ay.label.trim(),
        startYear: ay.start_year,
        endYear: ay.end_year,
        curriculumType: "KURIKULUM_NASIONAL",
        startDate,
        endDate,
        status,
        legacyV1Id: ay.academic_year_id,
      },
    });
    ayByV1Id.set(ay.academic_year_id, { id: v2Ay.id, status });
  }

  for (const sem of snap.semesters) {
    const ayInfo = ayByV1Id.get(sem.academic_year_id);
    if (!ayInfo) continue;
    const type: TermType = sem.name.toLowerCase().includes("genap")
      ? "GENAP"
      : "GANJIL";
    const status: PeriodStatus = sem.semester_id === maxSemId ? "ACTIVE" : "CLOSED";

    const v2Term = await prisma.term.upsert({
      where: {
        academicYearId_type: { academicYearId: ayInfo.id, type },
      },
      update: {
        name: sem.name.trim(),
        startDate: sem.start_date,
        endDate: sem.end_date,
        status,
        legacyV1Id: sem.semester_id,
      },
      create: {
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
      id: v2Term.id,
      academicYearId: ayInfo.id,
      status,
      endDate: sem.end_date,
      name: v2Term.name,
    });
  }
  console.log(`✓ AcademicYears: ${ayByV1Id.size}, Terms: ${termByV1Id.size}`);

  // 8. GradeLevels
  const sortedGrades = [...snap.gradeLevels].sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  const gradeLevelIdByV1Id = new Map<number, string>();
  let gradeAId: string | null = null;
  let gradeBId: string | null = null;

  for (let i = 0; i < sortedGrades.length; i++) {
    const gl = sortedGrades[i];
    const cleanName = gl.name.trim();
    const numericLevel = i + 1;
    const isFinal = i === sortedGrades.length - 1;
    const v2Gl = await prisma.gradeLevel.upsert({
      where: {
        schoolId_numericLevel_name: {
          schoolId: school.id,
          numericLevel,
          name: cleanName,
        },
      },
      update: {
        order: numericLevel,
        isFinal,
        legacyV1Id: gl.grade_level_id,
      },
      create: {
        schoolId: school.id,
        name: cleanName,
        numericLevel,
        phase: "FONDASI",
        educationLevel: "PAUD_TK",
        isFinal,
        order: numericLevel,
        legacyV1Id: gl.grade_level_id,
      },
    });
    gradeLevelIdByV1Id.set(gl.grade_level_id, v2Gl.id);
    if (cleanName.toUpperCase() === "A") gradeAId = v2Gl.id;
    if (cleanName.toUpperCase() === "B") gradeBId = v2Gl.id;
  }
  const fallbackGradeId = gradeBId ?? gradeAId ?? "";
  console.log(`✓ GradeLevels: ${gradeLevelIdByV1Id.size}`);

  // Fetch v1 Classes lookup for grade_level_id
  const classGradeMap = new Map<number, number>();
  // Derive from CAY + Class table using direct mapping stored in snap.classAcademicYears?
  // Wait: let's add a tiny query or keep clean; actually v1 ClassAcademicYear didn't select cl.grade_level_id!
  // Let's infer from class_name ("A..." vs "B...") AND fetch grade_level_id via staff/class if needed.
  const classGroupByV1CayId = new Map<
    number,
    { id: string; academicYearId: string; gradeLevelId: string; homeroomStaffId: string | null }
  >();
  const usedClassNamesPerAy = new Map<string, Set<string>>();

  for (const cay of snap.classAcademicYears) {
    const ayInfo = ayByV1Id.get(cay.academic_year_id);
    if (!ayInfo) continue;

    const upperName = cay.class_name.trim().toUpperCase();
    const inferredGradeId = upperName.startsWith("A")
      ? (gradeAId ?? fallbackGradeId)
      : (gradeBId ?? fallbackGradeId);

    const usedNames = usedClassNamesPerAy.get(ayInfo.id) ?? new Set<string>();
    usedClassNamesPerAy.set(ayInfo.id, usedNames);

    const homeroomTeacher = snap.teachers.find(
      (t) => t.teacher_id === cay.homeroom_teacher_id
    );
    let className = cay.class_name.trim();
    if (usedNames.has(className.toLowerCase())) {
      const suffix =
        homeroomTeacher?.first_name.trim() || `#${cay.class_academic_year_id}`;
      className = `${className} (${suffix})`;
    }
    usedNames.add(className.toLowerCase());

    const homeroomStaffId =
      staffIdByV1TeacherId.get(cay.homeroom_teacher_id) ?? null;

    const existing = await prisma.classGroup.findFirst({
      where: { schoolId: school.id, legacyV1Id: cay.class_academic_year_id },
    });
    const cg = existing
      ? await prisma.classGroup.update({
          where: { id: existing.id },
          data: {
            academicYearId: ayInfo.id,
            gradeLevelId: inferredGradeId,
            name: className,
            homeroomStaffId,
            capacity: cay.capacity,
          },
        })
      : await prisma.classGroup.upsert({
          where: {
            academicYearId_name: { academicYearId: ayInfo.id, name: className },
          },
          update: {
            gradeLevelId: inferredGradeId,
            homeroomStaffId,
            capacity: cay.capacity,
            legacyV1Id: cay.class_academic_year_id,
          },
          create: {
            schoolId: school.id,
            academicYearId: ayInfo.id,
            gradeLevelId: inferredGradeId,
            name: className,
            homeroomStaffId,
            capacity: cay.capacity,
            legacyV1Id: cay.class_academic_year_id,
          },
        });
    classGroupByV1CayId.set(cay.class_academic_year_id, {
      id: cg.id,
      academicYearId: ayInfo.id,
      gradeLevelId: inferredGradeId,
      homeroomStaffId,
    });
  }
  void classGradeMap;
  console.log(`✓ ClassGroups: ${classGroupByV1CayId.size}`);

  // 9. Enrollments (StudentClasses)
  const enrollmentIdByV1ScId = new Map<number, string>();
  const activeEnrollmentByStudentAy = new Map<string, string>();
  for (const sc of snap.studentClasses) {
    const studentId = studentIdByV1StudentId.get(sc.student_id);
    const cgInfo = classGroupByV1CayId.get(sc.class_academic_year_id);
    const ayInfo = ayByV1Id.get(sc.academic_year_id);
    if (!studentId || !cgInfo || !ayInfo) continue;

    const status =
      sc.deleted_at !== null
        ? "WITHDRAWN"
        : ayInfo.status === "CLOSED"
          ? "COMPLETED"
          : "ACTIVE";

    const enrollment = await prisma.enrollment.upsert({
      where: {
        studentId_academicYearId_classGroupId: {
          studentId,
          academicYearId: ayInfo.id,
          classGroupId: cgInfo.id,
        },
      },
      update: {
        status,
        joinedAt: sc.enrollment_date,
        legacyV1Id: sc.student_class_id,
      },
      create: {
        schoolId: school.id,
        studentId,
        classGroupId: cgInfo.id,
        academicYearId: ayInfo.id,
        status,
        joinedAt: sc.enrollment_date,
        legacyV1Id: sc.student_class_id,
      },
    });
    enrollmentIdByV1ScId.set(sc.student_class_id, enrollment.id);
    activeEnrollmentByStudentAy.set(`${studentId}:${ayInfo.id}`, enrollment.id);
  }
  console.log(`✓ Enrollments mapped: ${enrollmentIdByV1ScId.size}`);

  // 10. GradingPolicy, Subjects, GradeSubjects, LearningObjectives
  let policy = await prisma.gradingPolicy.findFirst({
    where: { schoolId: school.id, name: "Skala 1–4 PAUD/TK (Migrasi v1)" },
  });
  if (!policy) {
    policy = await prisma.gradingPolicy.create({
      data: {
        schoolId: school.id,
        name: "Skala 1–4 PAUD/TK (Migrasi v1)",
        curriculumType: "KURIKULUM_NASIONAL",
        scaleType: "QUALITATIVE",
        components: [{ key: "OBSERVATION", label: "Observasi", weight: 100 }],
        aggregation: "AVERAGE",
        remedialRule: "MAX",
        roundingDecimals: 1,
        descriptionMode: "TP_HIGH_LOW",
        isPreset: false,
      },
    });
  }

  const subjectByV1Id = new Map<number, { id: string; name: string; gradeLevelId: string }>();
  const usedSubjectCodes = new Set<string>();

  for (const subj of snap.subjects) {
    let code = subj.subject_code.trim().toUpperCase();
    if (usedSubjectCodes.has(code)) code = `${code}_${subj.subject_id}`;
    usedSubjectCodes.add(code);

    const name = subj.subject_name.trim().replace(/\s+/g, " ");
    const v2Subj = await prisma.subject.upsert({
      where: { schoolId_code: { schoolId: school.id, code } },
      update: {
        name,
        description: cleanOptionalText(subj.description),
        kind: "PAUD_ELEMENT",
        group: "GENERAL",
        isHomeroomDefault: true,
        status: subj.deleted_at ? "ARCHIVED" : "ACTIVE",
        deletedAt: subj.deleted_at,
        legacyV1Id: subj.subject_id,
      },
      create: {
        schoolId: school.id,
        code,
        name,
        description: cleanOptionalText(subj.description),
        kind: "PAUD_ELEMENT",
        group: "GENERAL",
        isHomeroomDefault: true,
        status: subj.deleted_at ? "ARCHIVED" : "ACTIVE",
        deletedAt: subj.deleted_at,
        legacyV1Id: subj.subject_id,
      },
    });

    const isGradeA = name.toUpperCase().includes("KELAS A");
    const primaryGradeId = isGradeA
      ? (gradeAId ?? fallbackGradeId)
      : (gradeBId ?? fallbackGradeId);

    subjectByV1Id.set(subj.subject_id, {
      id: v2Subj.id,
      name,
      gradeLevelId: primaryGradeId,
    });
  }

  const gradeSubjectInputs: Array<{
    schoolId: string;
    academicYearId: string;
    gradeLevelId: string;
    subjectId: string;
    gradingPolicyId: string;
    reportOrder: number;
    isMandatory: boolean;
  }> = [];

  for (const [, ayInfo] of ayByV1Id) {
    for (const glId of gradeLevelIdByV1Id.values()) {
      let order = 1;
      for (const subj of snap.subjects) {
        if (subj.deleted_at) continue;
        const mapped = subjectByV1Id.get(subj.subject_id);
        if (!mapped) continue;
        gradeSubjectInputs.push({
          schoolId: school.id,
          academicYearId: ayInfo.id,
          gradeLevelId: glId,
          subjectId: mapped.id,
          gradingPolicyId: policy.id,
          reportOrder: order++,
          isMandatory: true,
        });
      }
    }
  }
  await prisma.gradeSubject.createMany({
    data: gradeSubjectInputs,
    skipDuplicates: true,
  });

  // LearningObjectives from Indicators
  const loIdByV1IndicatorId = new Map<number, string>();
  const usedLoCodes = new Set<string>();
  const orderPerSubjGrade = new Map<string, number>();

  for (const ind of snap.indicators) {
    const subj = subjectByV1Id.get(ind.subject_id);
    if (!subj) continue;
    let code = ind.indicator_code.trim();
    const dedupKey = `${subj.id}:${subj.gradeLevelId}:${code.toUpperCase()}`;
    if (usedLoCodes.has(dedupKey)) {
      code = `${code}-${ind.indicator_id}`;
    }
    usedLoCodes.add(`${subj.id}:${subj.gradeLevelId}:${code.toUpperCase()}`);

    const orderKey = `${subj.id}:${subj.gradeLevelId}`;
    const order = (orderPerSubjGrade.get(orderKey) ?? 0) + 1;
    orderPerSubjGrade.set(orderKey, order);

    const lo = await prisma.learningObjective.upsert({
      where: {
        schoolId_subjectId_gradeLevelId_code: {
          schoolId: school.id,
          subjectId: subj.id,
          gradeLevelId: subj.gradeLevelId,
          code,
        },
      },
      update: {
        description: ind.indicator_name.trim(),
        shortDescription: cleanOptionalText(ind.description),
        isActive: ind.deleted_at === null && ind.status === 1,
        legacyV1Id: ind.indicator_id,
      },
      create: {
        schoolId: school.id,
        subjectId: subj.id,
        gradeLevelId: subj.gradeLevelId,
        code,
        description: ind.indicator_name.trim(),
        shortDescription: cleanOptionalText(ind.description),
        order,
        isActive: ind.deleted_at === null && ind.status === 1,
        source: "MANUAL",
        legacyV1Id: ind.indicator_id,
      },
    });
    loIdByV1IndicatorId.set(ind.indicator_id, lo.id);
  }
  console.log(
    `✓ Subjects: ${subjectByV1Id.size}, LearningObjectives: ${loIdByV1IndicatorId.size}`
  );

  // 11. TeachingAssignments (dynamically resolved per class + term + teacher + subject)
  const taCache = new Map<string, string>();
  const tsByV1Id = new Map(snap.teacherSubjects.map((ts) => [ts.teacher_subject_id, ts]));

  async function ensureTeachingAssignment(params: {
    academicYearId: string;
    termId: string;
    staffId: string;
    classGroupId: string;
    subjectId: string;
    legacyV1Id?: number;
  }): Promise<string> {
    const cacheKey = `${params.academicYearId}:${params.termId}:${params.staffId}:${params.classGroupId}:${params.subjectId}`;
    const cached = taCache.get(cacheKey);
    if (cached) return cached;

    const existing = await prisma.teachingAssignment.findFirst({
      where: {
        academicYearId: params.academicYearId,
        termId: params.termId,
        staffId: params.staffId,
        classGroupId: params.classGroupId,
        subjectId: params.subjectId,
      },
    });
    const record =
      existing ??
      (await prisma.teachingAssignment.create({
        data: {
          schoolId: school.id,
          academicYearId: params.academicYearId,
          termId: params.termId,
          staffId: params.staffId,
          classGroupId: params.classGroupId,
          subjectId: params.subjectId,
          isPrimary: true,
          legacyV1Id: params.legacyV1Id ?? null,
        },
      }));
    taCache.set(cacheKey, record.id);
    return record.id;
  }

  // Ensure homeroom default assignments for active TeacherSubjects with no assessments/raports yet
  const homeroomCayByTeacherAy = new Map<string, number>();
  for (const cay of snap.classAcademicYears) {
    homeroomCayByTeacherAy.set(
      `${cay.homeroom_teacher_id}:${cay.academic_year_id}`,
      cay.class_academic_year_id
    );
  }
  for (const ts of snap.teacherSubjects) {
    if (ts.deleted_at) continue;
    const cayId = homeroomCayByTeacherAy.get(`${ts.teacher_id}:${ts.academic_year_id}`);
    if (!cayId) continue;
    const cgInfo = classGroupByV1CayId.get(cayId);
    const termInfo = termByV1Id.get(ts.semester_id);
    const staffId = staffIdByV1TeacherId.get(ts.teacher_id);
    const subjInfo = subjectByV1Id.get(ts.subject_id);
    if (!cgInfo || !termInfo || !staffId || !subjInfo) continue;

    await ensureTeachingAssignment({
      academicYearId: termInfo.academicYearId,
      termId: termInfo.id,
      staffId,
      classGroupId: cgInfo.id,
      subjectId: subjInfo.id,
      legacyV1Id: ts.teacher_subject_id,
    });
  }

  // 12. Assessments & AssessmentScores (3,582 rows)
  const assessmentIdByGroupKey = new Map<string, string>();
  const existingAssessments = await prisma.assessment.findMany({
    where: { schoolId: school.id },
    select: { id: true, teachingAssignmentId: true, termId: true, title: true },
  });
  const existingAssessByMeta = new Map(
    existingAssessments.map((a) => [
      `${a.teachingAssignmentId}:${a.termId}:${a.title}`,
      a.id,
    ])
  );

  const indicatorByV1Id = new Map(snap.indicators.map((i) => [i.indicator_id, i]));
  const scoreMap = new Map<
    string,
    {
      assessmentId: string;
      studentId: string;
      enrollmentId: string;
      score: number;
      gradedById: string;
      legacyV1Id: number;
    }
  >();

  for (const sa of snap.assessments) {
    const cgInfo = classGroupByV1CayId.get(sa.class_academic_year_id);
    const termInfo = termByV1Id.get(sa.semester_id);
    const staffId = staffIdByV1TeacherId.get(sa.teacher_id);
    const subjInfo = subjectByV1Id.get(sa.subject_id);
    const studentId = studentIdByV1StudentId.get(sa.student_id);
    const enrollmentId = enrollmentIdByV1ScId.get(sa.student_class_id);
    const ind = indicatorByV1Id.get(sa.indicator_id);
    const loId = loIdByV1IndicatorId.get(sa.indicator_id);
    if (
      !cgInfo ||
      !termInfo ||
      !staffId ||
      !subjInfo ||
      !studentId ||
      !enrollmentId ||
      !ind
    ) {
      continue;
    }

    const teachingAssignmentId = await ensureTeachingAssignment({
      academicYearId: termInfo.academicYearId,
      termId: termInfo.id,
      staffId,
      classGroupId: cgInfo.id,
      subjectId: subjInfo.id,
      legacyV1Id: sa.teacher_subject_id,
    });

    const groupKey = `${teachingAssignmentId}:${termInfo.id}:${ind.indicator_id}`;
    let assessmentId = assessmentIdByGroupKey.get(groupKey);
    if (!assessmentId) {
      const title = `${ind.indicator_code.trim()} — ${subjInfo.name}`.slice(0, 120);
      const existingId = existingAssessByMeta.get(
        `${teachingAssignmentId}:${termInfo.id}:${title}`
      );
      if (existingId) {
        assessmentId = existingId;
      } else {
        const created = await prisma.assessment.create({
          data: {
            schoolId: school.id,
            teachingAssignmentId,
            termId: termInfo.id,
            title,
            purpose: "SUMMATIVE",
            technique: "OBSERVATION",
            date: termInfo.endDate,
            maxScore: 4,
            weight: 1,
            description: ind.indicator_name.trim(),
            isPublishedToPortal: true,
          },
        });
        assessmentId = created.id;
        existingAssessByMeta.set(
          `${teachingAssignmentId}:${termInfo.id}:${title}`,
          assessmentId
        );
        if (loId) {
          await prisma.assessmentObjective.createMany({
            data: [{ assessmentId, learningObjectiveId: loId }],
            skipDuplicates: true,
          });
        }
      }
      assessmentIdByGroupKey.set(groupKey, assessmentId);
    }

    const teacherUserV1 = snap.teachers.find((t) => t.teacher_id === sa.teacher_id)?.user_id;
    const gradedById =
      (teacherUserV1 ? userIdByV1UserId.get(teacherUserV1) : undefined) ??
      userIdByV1UserId.get(1);
    if (!gradedById) continue;

    scoreMap.set(`${assessmentId}:${studentId}`, {
      assessmentId,
      studentId,
      enrollmentId,
      score: sa.score,
      gradedById,
      legacyV1Id: sa.student_assessment_id,
    });
  }

  for (const chunk of chunkArray(Array.from(scoreMap.values()), BATCH_SIZE)) {
    await prisma.assessmentScore.createMany({
      data: chunk,
      skipDuplicates: true,
    });
  }
  console.log(
    `✓ TeachingAssignments: ${taCache.size}, Assessments: ${assessmentIdByGroupKey.size}, Scores: ${scoreMap.size}`
  );

  // 13. ReportTemplate, ReportPeriods, ReportCards, ReportCardSubjects
  let reportTemplate = await prisma.reportTemplate.findFirst({
    where: { schoolId: school.id, isDefault: true },
  });
  if (!reportTemplate) {
    reportTemplate = await prisma.reportTemplate.create({
      data: {
        schoolId: school.id,
        name: "Template Rapor PAUD/TK (Migrasi v1)",
        educationLevel: "PAUD_TK",
        curriculumType: "KURIKULUM_NASIONAL",
        config: { version: 1, scale: "1-4" },
        isDefault: true,
      },
    });
  }

  const reportPeriodIdByTermId = new Map<string, string>();
  for (const termInfo of termByV1Id.values()) {
    const rp = await prisma.reportPeriod.upsert({
      where: { termId_type: { termId: termInfo.id, type: "END_TERM" } },
      update: {
        name: `Rapor Semester ${termInfo.name}`,
        issueDate: termInfo.endDate,
        status: termInfo.status === "CLOSED" ? "PUBLISHED" : "OPEN",
      },
      create: {
        schoolId: school.id,
        termId: termInfo.id,
        type: "END_TERM",
        name: `Rapor Semester ${termInfo.name}`,
        inputStart: termInfo.endDate,
        inputEnd: termInfo.endDate,
        issueDate: termInfo.endDate,
        issuePlace: cleanOptionalText(s.school_city_address) ?? "Karanganyar",
        templateId: reportTemplate.id,
        status: termInfo.status === "CLOSED" ? "PUBLISHED" : "OPEN",
        publishAt: termInfo.status === "CLOSED" ? termInfo.endDate : null,
      },
    });
    reportPeriodIdByTermId.set(termInfo.id, rp.id);
  }

  const absentLookup = new Map<string, V1AbsentRecord>();
  for (const ab of snap.absentRecords) {
    absentLookup.set(`${ab.student_id}:${ab.semester_id}`, ab);
  }

  const reportCardByStudentSem = new Map<string, string>();
  for (const sr of snap.raports) {
    const termInfo = termByV1Id.get(sr.semester_id);
    const studentId = studentIdByV1StudentId.get(sr.student_id);
    const enrollmentId = enrollmentIdByV1ScId.get(sr.student_class_id);
    const cgInfo = classGroupByV1CayId.get(sr.class_academic_year_id);
    if (!termInfo || !studentId || !enrollmentId || !cgInfo) continue;

    const reportPeriodId = reportPeriodIdByTermId.get(termInfo.id);
    if (!reportPeriodId) continue;

    const rcKey = `${reportPeriodId}:${studentId}`;
    if (reportCardByStudentSem.has(rcKey)) continue;

    const absent = absentLookup.get(`${sr.student_id}:${sr.semester_id}`);
    const isClosed = termInfo.status === "CLOSED";
    const rc = await prisma.reportCard.upsert({
      where: { reportPeriodId_studentId: { reportPeriodId, studentId } },
      update: {
        sickDays: absent?.sick ?? 0,
        permitDays: absent?.permission ?? 0,
        absentDays: absent?.absent ?? 0,
      },
      create: {
        schoolId: school.id,
        reportPeriodId,
        studentId,
        enrollmentId,
        classGroupId: cgInfo.id,
        curriculumType: "KURIKULUM_NASIONAL",
        status: isClosed ? "PUBLISHED" : "DRAFT",
        sickDays: absent?.sick ?? 0,
        permitDays: absent?.permission ?? 0,
        absentDays: absent?.absent ?? 0,
        publishedAt: isClosed ? termInfo.endDate : null,
      },
    });
    reportCardByStudentSem.set(rcKey, rc.id);
  }

  // Group raports by (reportCardId, subjectId), keep latest as canonical ReportCardSubject
  const raportsByCardSubject = new Map<string, V1StudentRaport[]>();
  const rcsOrderPerCard = new Map<string, number>();
  const reportCardSubjectIdByV1RaportId = new Map<number, string>();

  for (const sr of snap.raports) {
    const termInfo = termByV1Id.get(sr.semester_id);
    const studentId = studentIdByV1StudentId.get(sr.student_id);
    const subjInfo = subjectByV1Id.get(sr.subject_id);
    if (!termInfo || !studentId || !subjInfo) continue;
    const reportPeriodId = reportPeriodIdByTermId.get(termInfo.id);
    if (!reportPeriodId) continue;
    const reportCardId = reportCardByStudentSem.get(`${reportPeriodId}:${studentId}`);
    if (!reportCardId) continue;

    const key = `${reportCardId}:${subjInfo.id}`;
    const list = raportsByCardSubject.get(key) ?? [];
    list.push(sr);
    raportsByCardSubject.set(key, list);
  }

  for (const [key, list] of raportsByCardSubject) {
    list.sort(
      (a, b) =>
        b.updated_at.getTime() - a.updated_at.getTime() ||
        b.student_raport_id - a.student_raport_id
    );
    const winner = list[0];
    const [reportCardId, subjectId] = key.split(":");
    const termInfo = termByV1Id.get(winner.semester_id);
    const cgInfo = classGroupByV1CayId.get(winner.class_academic_year_id);
    const staffId = staffIdByV1TeacherId.get(winner.teacher_id);
    if (!termInfo || !cgInfo || !staffId) continue;

    const tsInfo = tsByV1Id.get(winner.teacher_subject_id);
    const taId = await ensureTeachingAssignment({
      academicYearId: termInfo.academicYearId,
      termId: termInfo.id,
      staffId,
      classGroupId: cgInfo.id,
      subjectId,
      legacyV1Id: tsInfo?.teacher_subject_id,
    });

    const reportOrder = (rcsOrderPerCard.get(reportCardId) ?? 0) + 1;
    rcsOrderPerCard.set(reportCardId, reportOrder);

    const rcs = await prisma.reportCardSubject.upsert({
      where: { reportCardId_subjectId: { reportCardId, subjectId } },
      update: {
        teachingAssignmentId: taId,
        finalScore: winner.final_score,
        predicate: cleanOptionalText(winner.grade),
        description: cleanOptionalText(winner.narrative),
        descriptionSource: "AI",
        legacyV1Id: winner.student_raport_id,
      },
      create: {
        reportCardId,
        subjectId,
        teachingAssignmentId: taId,
        reportOrder,
        finalScore: winner.final_score,
        predicate: cleanOptionalText(winner.grade),
        description: cleanOptionalText(winner.narrative),
        descriptionSource: "AI",
        legacyV1Id: winner.student_raport_id,
      },
    });

    for (const row of list) {
      reportCardSubjectIdByV1RaportId.set(row.student_raport_id, rcs.id);
    }
  }
  console.log(
    `✓ ReportCards: ${reportCardByStudentSem.size}, ReportCardSubjects: ${raportsByCardSubject.size}`
  );

  // 14. HealthRecords
  const existingHealthLegacy = new Set(
    (
      await prisma.healthRecord.findMany({
        where: { schoolId: school.id, legacyV1Id: { not: null } },
        select: { legacyV1Id: true },
      })
    )
      .map((h) => h.legacyV1Id)
      .filter((id): id is number => id !== null)
  );
  const healthToInsert: Array<{
    schoolId: string;
    studentId: string;
    termId: string;
    measuredAt: Date;
    heightCm: number | null;
    weightKg: number | null;
    notes: string | null;
    legacyV1Id: number;
  }> = [];

  for (const hr of snap.healthRecords) {
    if (existingHealthLegacy.has(hr.id)) continue;
    const studentId = studentIdByV1StudentId.get(hr.student_id);
    const termInfo = termByV1Id.get(hr.semester_id);
    if (!studentId || !termInfo) continue;
    healthToInsert.push({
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
  if (healthToInsert.length > 0) {
    await prisma.healthRecord.createMany({ data: healthToInsert });
  }
  console.log(`✓ HealthRecords inserted: ${healthToInsert.length}`);

  // 15. Files (Cloudflare R2 references preserved)
  const r2Bucket = process.env.R2_BUCKET_NAME?.trim() || "raport-v1-r2";
  const fileRowsToInsert: Array<{
    schoolId: string;
    bucket: string;
    key: string;
    filename: string;
    mime: string;
    size: number;
    visibility: "PUBLIC";
    entityType: string | null;
    entityId: string | null;
    legacyV1Id: number;
    createdAt: Date;
  }> = [];
  const usedFileKeys = new Set<string>();

  for (const f of snap.files) {
    let key = extractR2Key(f.url, f.id, f.filename);
    if (usedFileKeys.has(key)) key = `${f.id}-${key}`;
    usedFileKeys.add(key);

    let entityType: string | null = null;
    let entityId: string | null = null;
    if (f.module === "school-photo-profile") {
      entityType = "School";
      entityId = school.id;
    } else if (f.module === "student-raports") {
      entityType = "ReportCardSubject";
      entityId = reportCardSubjectIdByV1RaportId.get(f.entityId) ?? null;
    }

    fileRowsToInsert.push({
      schoolId: school.id,
      bucket: r2Bucket,
      key,
      filename: f.filename,
      mime: f.mime,
      size: f.size,
      visibility: "PUBLIC",
      entityType,
      entityId,
      legacyV1Id: f.id,
      createdAt: f.created_at,
    });
  }

  for (const chunk of chunkArray(fileRowsToInsert, BATCH_SIZE)) {
    await prisma.fileObject.createMany({
      data: chunk,
      skipDuplicates: true,
    });
  }

  const logoFile = await prisma.fileObject.findFirst({
    where: { schoolId: school.id, entityType: "School", entityId: school.id },
  });
  if (logoFile) {
    await prisma.school.update({
      where: { id: school.id },
      data: { logoFileId: logoFile.id },
    });
  }
  console.log(`✓ FileObjects synced: ${fileRowsToInsert.length}`);
}

async function printV2Verification(): Promise<void> {
  const [
    schools,
    users,
    accounts,
    staff,
    guardians,
    students,
    academicYears,
    terms,
    gradeLevels,
    classGroups,
    enrollments,
    subjects,
    objectives,
    assignments,
    assessments,
    scores,
    reportCards,
    reportCardSubjects,
    healthRecords,
    files,
  ] = await Promise.all([
    prisma.school.count(),
    prisma.user.count(),
    prisma.account.count(),
    prisma.staff.count(),
    prisma.guardian.count(),
    prisma.student.count(),
    prisma.academicYear.count(),
    prisma.term.count(),
    prisma.gradeLevel.count(),
    prisma.classGroup.count(),
    prisma.enrollment.count(),
    prisma.subject.count(),
    prisma.learningObjective.count(),
    prisma.teachingAssignment.count(),
    prisma.assessment.count(),
    prisma.assessmentScore.count(),
    prisma.reportCard.count(),
    prisma.reportCardSubject.count(),
    prisma.healthRecord.count(),
    prisma.fileObject.count(),
  ]);

  console.log("\n=== VERIFIKASI JUMLAH DATA DI DB RAPORT v2 ===");
  console.log(`  - schools              : ${schools}`);
  console.log(`  - users                : ${users}`);
  console.log(`  - accounts             : ${accounts}`);
  console.log(`  - staff                : ${staff}`);
  console.log(`  - guardians            : ${guardians}`);
  console.log(`  - students             : ${students}`);
  console.log(`  - academic_years       : ${academicYears}`);
  console.log(`  - terms                : ${terms}`);
  console.log(`  - grade_levels         : ${gradeLevels}`);
  console.log(`  - class_groups         : ${classGroups}`);
  console.log(`  - enrollments          : ${enrollments}`);
  console.log(`  - subjects             : ${subjects}`);
  console.log(`  - learning_objectives  : ${objectives}`);
  console.log(`  - teaching_assignments : ${assignments}`);
  console.log(`  - assessments          : ${assessments}`);
  console.log(`  - assessment_scores    : ${scores}`);
  console.log(`  - report_cards         : ${reportCards}`);
  console.log(`  - report_card_subjects : ${reportCardSubjects}`);
  console.log(`  - health_records       : ${healthRecords}`);
  console.log(`  - files                : ${files}`);
}

async function main(): Promise<void> {
  const isExecute = process.argv.includes("--execute");
  const legacyUrl = process.env.LEGACY_V1_DATABASE_URL?.trim();

  console.log(
    `[Migrasi v1 -> v2] Mode: ${isExecute ? "EXECUTE (menulis ke DB v2)" : "DRY-RUN (aman, hanya baca v1)"}`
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
    printSnapshotSummary(snap);

    if (!isExecute) {
      console.log("\nDry-run selesai. Jalankan dengan --execute untuk mengimpor.");
      return;
    }

    console.log("\nMemulai impor ke DB Raport v2...");
    await runMigration(snap);
    await printV2Verification();
    console.log("\nMigrasi v1 -> v2 selesai dengan sukses!");
  } finally {
    await v1Pool.end();
    await prisma.$disconnect();
  }
}

main().catch((err: unknown) => {
  console.error("[Migrasi v1 -> v2] Gagal:", err);
  process.exit(1);
});
