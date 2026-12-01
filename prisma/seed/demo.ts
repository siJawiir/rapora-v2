import "./load-env";
import crypto from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import {
  GRADE_LEVEL_PRESETS,
  GRADING_POLICY_PRESETS,
  PROFILE_DIMENSIONS_SEED,
  getSubjectPresetForLevel,
} from "../../src/config/curriculum-presets";
import { type SystemRoleKey } from "../../src/server/authz/permissions";
import { DEFAULT_ROLE_PERMISSIONS } from "../../src/server/authz/role-presets";
import { prisma } from "../../src/server/db/prisma";

const DEMO_SCHOOL_SLUG = "sdit-harapan-nusantara-demo";
const DEMO_PASSWORD = "Demo1234!";

async function ensureSystemRolesAndDimensions(): Promise<
  Record<SystemRoleKey, string>
> {
  for (const dim of PROFILE_DIMENSIONS_SEED) {
    await prisma.profileDimension.upsert({
      where: { code: dim.code },
      update: {
        group: dim.group,
        name: dim.name,
        description: dim.description,
        order: dim.order,
      },
      create: dim,
    });
  }

  const roleMap = {} as Record<SystemRoleKey, string>;
  const entries = Object.entries(DEFAULT_ROLE_PERMISSIONS) as [
    SystemRoleKey,
    (typeof DEFAULT_ROLE_PERMISSIONS)[SystemRoleKey],
  ][];

  for (const [key, cfg] of entries) {
    const existing = await prisma.role.findFirst({
      where: { schoolId: null, key },
    });
    if (existing) {
      roleMap[key] = existing.id;
    } else {
      const created = await prisma.role.create({
        data: {
          schoolId: null,
          key,
          name: cfg.name,
          description: cfg.description,
          permissions: cfg.permissions,
          isSystem: true,
        },
      });
      roleMap[key] = created.id;
    }
  }
  return roleMap;
}

async function upsertDemoUser(params: {
  email: string;
  name: string;
  username: string;
  passwordHash: string;
  schoolId: string;
  roleId: string;
}): Promise<string> {
  const existing = await prisma.user.findUnique({
    where: { email: params.email },
  });
  const user =
    existing ??
    (await prisma.user.create({
      data: {
        email: params.email,
        name: params.name,
        username: params.username,
        displayUsername: params.username,
        emailVerified: true,
        status: "ACTIVE",
      },
    }));

  const existingAccount = await prisma.account.findFirst({
    where: { userId: user.id, providerId: "credential" },
  });
  if (!existingAccount) {
    await prisma.account.create({
      data: {
        accountId: user.id,
        providerId: "credential",
        userId: user.id,
        password: params.passwordHash,
      },
    });
  }

  await prisma.membership.upsert({
    where: {
      userId_schoolId_roleId: {
        userId: user.id,
        schoolId: params.schoolId,
        roleId: params.roleId,
      },
    },
    update: { status: "ACTIVE" },
    create: {
      userId: user.id,
      schoolId: params.schoolId,
      roleId: params.roleId,
      status: "ACTIVE",
    },
  });

  return user.id;
}

async function seedDemoSchool(): Promise<void> {
  console.log("Menyiapkan role sistem & dimensi profil...");
  const roleMap = await ensureSystemRolesAndDimensions();

  const existingDemo = await prisma.school.findUnique({
    where: { slug: DEMO_SCHOOL_SLUG },
  });
  if (existingDemo) {
    console.log(
      `Sekolah demo "${existingDemo.name}" sudah tersedia (id: ${existingDemo.id}). Melewati duplikasi.`
    );
    return;
  }

  console.log("Membuat sekolah demo & data dummy...");
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  const school = await prisma.school.create({
    data: {
      slug: DEMO_SCHOOL_SLUG,
      name: "SDIT Harapan Nusantara",
      level: "SD",
      isMadrasah: false,
      ownership: "SWASTA",
      governingBody: "Yayasan Pendidikan Harapan Nusantara",
      npsn: "20299001",
      accreditation: "A",
      address: "Jl. Cendekia Pendidikan No. 45",
      village: "Cibeunying",
      district: "Cidadap",
      city: "Kota Bandung",
      province: "Jawa Barat",
      postalCode: "40141",
      phone: "022-2501234",
      email: "halo@sditharapannusantara.sch.id",
      website: "https://sditharapannusantara.sch.id",
      settings: { aiTone: "ISLAMI" },
    },
  });

  // 1. Users
  const adminUserId = await upsertDemoUser({
    email: "admin@demo.rapora.id",
    name: "Ahmad Fauzan, S.Kom.",
    username: "admin.demo",
    passwordHash,
    schoolId: school.id,
    roleId: roleMap.SCHOOL_ADMIN,
  });
  const kepsekUserId = await upsertDemoUser({
    email: "kepsek@demo.rapora.id",
    name: "Dr. Hj. Siti Rahmawati, M.Pd.",
    username: "kepsek.demo",
    passwordHash,
    schoolId: school.id,
    roleId: roleMap.PRINCIPAL,
  });
  const guruUserId = await upsertDemoUser({
    email: "guru@demo.rapora.id",
    name: "Budi Santoso, S.Pd.",
    username: "guru.demo",
    passwordHash,
    schoolId: school.id,
    roleId: roleMap.TEACHER,
  });
  const waliUserId = await upsertDemoUser({
    email: "wali@demo.rapora.id",
    name: "Ratna Sari",
    username: "wali.demo",
    passwordHash,
    schoolId: school.id,
    roleId: roleMap.GUARDIAN,
  });
  const siswaUserId = await upsertDemoUser({
    email: "siswa@demo.rapora.id",
    name: "Aisyah Putri Pratama",
    username: "0156789001",
    passwordHash,
    schoolId: school.id,
    roleId: roleMap.STUDENT,
  });

  // 2. Academic Years & Terms (2 tahun ajaran, 4 semester)
  const yearPrev = await prisma.academicYear.create({
    data: {
      schoolId: school.id,
      name: "2025/2026",
      startYear: 2025,
      endYear: 2026,
      curriculumType: "KURIKULUM_NASIONAL",
      startDate: new Date("2025-07-14"),
      endDate: new Date("2026-06-19"),
      status: "CLOSED",
    },
  });
  await prisma.term.createMany({
    data: [
      {
        schoolId: school.id,
        academicYearId: yearPrev.id,
        type: "GANJIL",
        name: "Semester Ganjil",
        startDate: new Date("2025-07-14"),
        endDate: new Date("2025-12-20"),
        status: "CLOSED",
      },
      {
        schoolId: school.id,
        academicYearId: yearPrev.id,
        type: "GENAP",
        name: "Semester Genap",
        startDate: new Date("2026-01-05"),
        endDate: new Date("2026-06-19"),
        status: "CLOSED",
      },
    ],
  });

  const yearActive = await prisma.academicYear.create({
    data: {
      schoolId: school.id,
      name: "2026/2027",
      startYear: 2026,
      endYear: 2027,
      curriculumType: "KURIKULUM_NASIONAL",
      startDate: new Date("2026-07-13"),
      endDate: new Date("2027-06-18"),
      status: "ACTIVE",
    },
  });
  await prisma.term.createMany({
    data: [
      {
        schoolId: school.id,
        academicYearId: yearActive.id,
        type: "GANJIL",
        name: "Semester Ganjil",
        startDate: new Date("2026-07-13"),
        endDate: new Date("2026-12-19"),
        status: "ACTIVE",
      },
      {
        schoolId: school.id,
        academicYearId: yearActive.id,
        type: "GENAP",
        name: "Semester Genap",
        startDate: new Date("2027-01-04"),
        endDate: new Date("2027-06-18"),
        status: "PLANNING",
      },
    ],
  });

  // 3. Policies, GradeLevels, Master Subjects, Learning Objectives
  const policies = await Promise.all(
    GRADING_POLICY_PRESETS.map((preset) =>
      prisma.gradingPolicy.create({
        data: {
          schoolId: school.id,
          name: preset.name,
          curriculumType: preset.curriculumType,
          scaleType: preset.scaleType,
          defaultKktp: preset.defaultKktp,
          components: preset.components,
          predicateRanges: preset.predicateRanges ?? undefined,
          qualitativeScale: preset.qualitativeScale ?? undefined,
          isPreset: true,
        },
      })
    )
  );
  const defaultPolicy =
    policies.find((p) => p.scaleType === "NUMERIC_100") ?? policies[0];

  const gradeLevels = await Promise.all(
    GRADE_LEVEL_PRESETS.SD.map((gl) =>
      prisma.gradeLevel.create({
        data: {
          schoolId: school.id,
          name: gl.name,
          numericLevel: gl.numericLevel,
          phase: gl.phase,
          educationLevel: "SD",
          isFinal: gl.isFinal,
          order: gl.order,
        },
      })
    )
  );

  const subjects = await Promise.all(
    getSubjectPresetForLevel("SD").map((sub) =>
      prisma.subject.create({
        data: {
          schoolId: school.id,
          code: sub.code,
          name: sub.name,
          shortName: sub.shortName,
          kind: sub.kind,
          group: sub.group,
          isHomeroomDefault: sub.isHomeroomDefault,
          status: "ACTIVE",
        },
      })
    )
  );

  await prisma.gradeSubject.createMany({
    data: gradeLevels.flatMap((gl) =>
      subjects.map((sub, idx) => ({
        schoolId: school.id,
        academicYearId: yearActive.id,
        gradeLevelId: gl.id,
        subjectId: sub.id,
        curriculumType: "KURIKULUM_NASIONAL" as const,
        gradingPolicyId: defaultPolicy.id,
        reportOrder: idx + 1,
        isMandatory: sub.group !== "ELECTIVE",
      }))
    ),
  });

  const kelas1 = gradeLevels.find((g) => g.numericLevel === 1) ?? gradeLevels[0];
  const kelas2 = gradeLevels.find((g) => g.numericLevel === 2) ?? gradeLevels[1];
  const kelas5 = gradeLevels.find((g) => g.numericLevel === 5) ?? gradeLevels[4];
  const mtk = subjects.find((s) => s.code === "MTK") ?? subjects[0];
  const bin = subjects.find((s) => s.code === "BIN") ?? subjects[1];

  await prisma.learningObjective.createMany({
    data: [
      {
        schoolId: school.id,
        subjectId: mtk.id,
        gradeLevelId: kelas5.id,
        termType: "GANJIL",
        domain: "GENERAL",
        code: "MAT.5.1",
        description:
          "Menentukan nilai pecahan senilai serta membandingkan dan mengurutkan berbagai bentuk pecahan.",
        kktp: 75,
        order: 1,
        source: "MANUAL",
      },
      {
        schoolId: school.id,
        subjectId: mtk.id,
        gradeLevelId: kelas5.id,
        termType: "GANJIL",
        domain: "GENERAL",
        code: "MAT.5.2",
        description:
          "Menyelesaikan masalah sehari-hari yang berkaitan dengan operasi hitung penjumlahan dan pengurangan pecahan.",
        kktp: 75,
        order: 2,
        source: "MANUAL",
      },
      {
        schoolId: school.id,
        subjectId: bin.id,
        gradeLevelId: kelas5.id,
        termType: "GANJIL",
        domain: "GENERAL",
        code: "BIN.5.1",
        description:
          "Mengidentifikasi ide pokok dan informasi penting dari teks bacaan informatif dengan tepat.",
        kktp: 75,
        order: 1,
        source: "MANUAL",
      },
      {
        schoolId: school.id,
        subjectId: bin.id,
        gradeLevelId: kelas1.id,
        termType: "GANJIL",
        domain: "GENERAL",
        code: "BIN.1.1",
        description:
          "Mengenali bunyi huruf vokal dan konsonan serta membaca suku kata sederhana dengan lancar.",
        kktp: 70,
        order: 1,
        source: "MANUAL",
      },
    ],
  });

  // 4. Staff
  const staffAdmin = await prisma.staff.create({
    data: {
      schoolId: school.id,
      userId: adminUserId,
      fullName: "Ahmad Fauzan",
      backTitle: "S.Kom.",
      nip: "199004122020011001",
      gender: "L",
      email: "admin@demo.rapora.id",
      phone: "081210000001",
      position: "Administrator Sekolah",
      employmentStatus: "GTY",
      lastEducation: "S1 Teknik Informatika",
    },
  });
  const staffKepsek = await prisma.staff.create({
    data: {
      schoolId: school.id,
      userId: kepsekUserId,
      fullName: "Siti Rahmawati",
      frontTitle: "Dr. Hj.",
      backTitle: "M.Pd.",
      nip: "197805152005012002",
      gender: "P",
      email: "kepsek@demo.rapora.id",
      phone: "081210000002",
      position: "Kepala Sekolah",
      employmentStatus: "GTY",
      lastEducation: "S3 Manajemen Pendidikan",
    },
  });
  await prisma.school.update({
    where: { id: school.id },
    data: { principalStaffId: staffKepsek.id },
  });

  const staffGuru5A = await prisma.staff.create({
    data: {
      schoolId: school.id,
      userId: guruUserId,
      fullName: "Budi Santoso",
      backTitle: "S.Pd.",
      nip: "198908202015011003",
      gender: "L",
      email: "guru@demo.rapora.id",
      phone: "081210000003",
      position: "Wali Kelas 5A",
      employmentStatus: "GTY",
      lastEducation: "S1 PGSD",
    },
  });
  const staffGuru1A = await prisma.staff.create({
    data: {
      schoolId: school.id,
      fullName: "Dewi Lestari",
      backTitle: "S.Pd.",
      nip: "199202142018012004",
      gender: "P",
      email: "dewi@demo.rapora.id",
      phone: "081210000004",
      position: "Wali Kelas 1A",
      employmentStatus: "GTY",
      lastEducation: "S1 PGSD",
    },
  });
  const staffGuru2A = await prisma.staff.create({
    data: {
      schoolId: school.id,
      fullName: "Rizky Maulana",
      backTitle: "S.Pd.",
      gender: "L",
      phone: "081210000005",
      position: "Wali Kelas 2A",
      employmentStatus: "GTT",
      lastEducation: "S1 Pendidikan Matematika",
    },
  });
  const staffAgama = await prisma.staff.create({
    data: {
      schoolId: school.id,
      fullName: "Hendra Wijaya",
      backTitle: "S.Ag.",
      gender: "L",
      phone: "081210000006",
      position: "Guru PAI & Budi Pekerti",
      employmentStatus: "GTY",
      lastEducation: "S1 PAI",
    },
  });
  const staffPjok = await prisma.staff.create({
    data: {
      schoolId: school.id,
      fullName: "Dimas Prakoso",
      backTitle: "S.Or.",
      gender: "L",
      phone: "081210000007",
      position: "Guru PJOK",
      employmentStatus: "GTT",
      lastEducation: "S1 Ilmu Keolahragaan",
    },
  });

  // 5. Guardians & Students (including siblings sharing guardian!)
  const guardianRatna = await prisma.guardian.create({
    data: {
      schoolId: school.id,
      userId: waliUserId,
      fullName: "Ratna Sari",
      phone: "081234560001",
      email: "wali@demo.rapora.id",
      occupation: "Wiraswasta",
      address: "Jl. Sukajadi No. 12, Bandung",
    },
  });
  const guardianHendro = await prisma.guardian.create({
    data: {
      schoolId: school.id,
      fullName: "Hendro Pratama",
      phone: "081234560002",
      occupation: "Karyawan Swasta",
      address: "Jl. Sukajadi No. 12, Bandung",
    },
  });
  const guardianYanti = await prisma.guardian.create({
    data: {
      schoolId: school.id,
      fullName: "Yanti Kusuma",
      phone: "081234560003",
      occupation: "Guru",
      address: "Jl. Setiabudi No. 88, Bandung",
    },
  });
  const guardianBambang = await prisma.guardian.create({
    data: {
      schoolId: school.id,
      fullName: "Bambang Sudrajat",
      phone: "081234560004",
      occupation: "ASN",
      address: "Jl. Dago Asri No. 7, Bandung",
    },
  });

  const studentDefs = [
    {
      userId: siswaUserId,
      fullName: "Aisyah Putri Pratama",
      nickname: "Aisyah",
      nis: "2022001",
      nisn: "0156789001",
      gender: "P" as const,
      birthPlace: "Bandung",
      birthDate: new Date("2015-05-12"),
      classGroupKey: "5A",
      guardianId: guardianRatna.id,
      rel: "IBU" as const,
    },
    {
      fullName: "Zaidan Pratama",
      nickname: "Zaidan",
      nis: "2026001",
      nisn: "0196789002",
      gender: "L" as const,
      birthPlace: "Bandung",
      birthDate: new Date("2019-09-04"),
      classGroupKey: "1A",
      guardianId: guardianRatna.id,
      rel: "IBU" as const,
    },
    {
      fullName: "Bima Sakti Kusuma",
      nickname: "Bima",
      nis: "2022002",
      nisn: "0156789003",
      gender: "L" as const,
      birthPlace: "Cimahi",
      birthDate: new Date("2015-03-21"),
      classGroupKey: "5A",
      guardianId: guardianYanti.id,
      rel: "IBU" as const,
    },
    {
      fullName: "Nadia Azzahra",
      nickname: "Nadia",
      nis: "2022003",
      nisn: "0156789004",
      gender: "P" as const,
      birthPlace: "Bandung",
      birthDate: new Date("2015-11-08"),
      classGroupKey: "5A",
      guardianId: guardianBambang.id,
      rel: "AYAH" as const,
    },
    {
      fullName: "Rafi Alfarizi",
      nickname: "Rafi",
      nis: "2025001",
      nisn: "0186789005",
      gender: "L" as const,
      birthPlace: "Bandung",
      birthDate: new Date("2018-02-17"),
      classGroupKey: "2A",
      guardianId: guardianYanti.id,
      rel: "IBU" as const,
    },
    {
      fullName: "Khansa Salsabila",
      nickname: "Khansa",
      nis: "2026002",
      nisn: "0196789006",
      gender: "P" as const,
      birthPlace: "Bandung",
      birthDate: new Date("2019-07-19"),
      classGroupKey: "1A",
      guardianId: guardianBambang.id,
      rel: "AYAH" as const,
    },
    {
      fullName: "Fathan Mubarak",
      nickname: "Fathan",
      nis: "2026003",
      nisn: "0196789007",
      gender: "L" as const,
      birthPlace: "Garut",
      birthDate: new Date("2019-10-25"),
      classGroupKey: null,
      guardianId: guardianHendro.id,
      rel: "WALI" as const,
    },
    {
      fullName: "Safa Kirana",
      nickname: "Safa",
      nis: "2025002",
      nisn: "0186789008",
      gender: "P" as const,
      birthPlace: "Bandung",
      birthDate: new Date("2018-06-30"),
      classGroupKey: null,
      guardianId: guardianYanti.id,
      rel: "WALI" as const,
    },
  ];

  // 6. ClassGroups
  const cg1A = await prisma.classGroup.create({
    data: {
      schoolId: school.id,
      academicYearId: yearActive.id,
      gradeLevelId: kelas1.id,
      name: "1A",
      homeroomStaffId: staffGuru1A.id,
      capacity: 28,
    },
  });
  const cg2A = await prisma.classGroup.create({
    data: {
      schoolId: school.id,
      academicYearId: yearActive.id,
      gradeLevelId: kelas2.id,
      name: "2A",
      homeroomStaffId: staffGuru2A.id,
      capacity: 28,
    },
  });
  const cg5A = await prisma.classGroup.create({
    data: {
      schoolId: school.id,
      academicYearId: yearActive.id,
      gradeLevelId: kelas5.id,
      name: "5A",
      program: "Tahfidz Reguler",
      homeroomStaffId: staffGuru5A.id,
      capacity: 30,
    },
  });

  const classMap = { "1A": cg1A.id, "2A": cg2A.id, "5A": cg5A.id };

  for (let i = 0; i < studentDefs.length; i++) {
    const def = studentDefs[i];
    const student = await prisma.student.create({
      data: {
        schoolId: school.id,
        userId: def.userId ?? null,
        fullName: def.fullName,
        nickname: def.nickname,
        nis: def.nis,
        nisn: def.nisn,
        gender: def.gender,
        birthPlace: def.birthPlace,
        birthDate: def.birthDate,
        religion: "ISLAM",
        address: "Kota Bandung, Jawa Barat",
        entryDate: new Date("2026-07-13"),
        entryType: "NEW",
      },
    });

    await prisma.studentGuardian.create({
      data: {
        studentId: student.id,
        guardianId: def.guardianId,
        relationship: def.rel,
        isPrimary: true,
        receivesNotification: true,
      },
    });

    if (def.fullName === "Aisyah Putri Pratama") {
      await prisma.studentGuardian.create({
        data: {
          studentId: student.id,
          guardianId: guardianHendro.id,
          relationship: "AYAH",
          isPrimary: false,
          receivesNotification: true,
        },
      });
    }

    if (def.classGroupKey) {
      await prisma.enrollment.create({
        data: {
          schoolId: school.id,
          studentId: student.id,
          classGroupId: classMap[def.classGroupKey as keyof typeof classMap],
          academicYearId: yearActive.id,
          rollNumber: i + 1,
          status: "ACTIVE",
          joinedAt: new Date("2026-07-13"),
        },
      });
    }
  }

  // 7. Teaching Assignments
  const homeroomSubjects = subjects.filter((s) => s.isHomeroomDefault);
  const pabp = subjects.find((s) => s.code === "PABP");
  const pjok = subjects.find((s) => s.code === "PJOK");

  for (const [cgId, waliId] of [
    [cg1A.id, staffGuru1A.id],
    [cg2A.id, staffGuru2A.id],
    [cg5A.id, staffGuru5A.id],
  ] as const) {
    for (const sub of homeroomSubjects) {
      await prisma.teachingAssignment.create({
        data: {
          schoolId: school.id,
          academicYearId: yearActive.id,
          staffId: waliId,
          classGroupId: cgId,
          subjectId: sub.id,
          isPrimary: true,
        },
      });
    }
    if (pabp) {
      await prisma.teachingAssignment.create({
        data: {
          schoolId: school.id,
          academicYearId: yearActive.id,
          staffId: staffAgama.id,
          classGroupId: cgId,
          subjectId: pabp.id,
          isPrimary: true,
        },
      });
    }
    if (pjok) {
      await prisma.teachingAssignment.create({
        data: {
          schoolId: school.id,
          academicYearId: yearActive.id,
          staffId: staffPjok.id,
          classGroupId: cgId,
          subjectId: pjok.id,
          isPrimary: true,
        },
      });
    }
  }

  // 8. Sample Invitation + Audit Logs
  await prisma.invitation.create({
    data: {
      schoolId: school.id,
      roleId: roleMap.TEACHER,
      channel: "WHATSAPP",
      target: staffGuru1A.phone ?? "081210000004",
      token: crypto.randomBytes(18).toString("hex"),
      staffId: staffGuru1A.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdById: adminUserId,
    },
  });

  await prisma.auditLog.createMany({
    data: [
      {
        schoolId: school.id,
        actorId: adminUserId,
        action: "school.bootstrap",
        entityType: "School",
        entityId: school.id,
        after: { schoolName: school.name, level: school.level },
      },
      {
        schoolId: school.id,
        actorId: adminUserId,
        action: "teaching_assignment.homeroom_bulk",
        entityType: "ClassGroup",
        entityId: cg5A.id,
        after: { classGroup: "5A", wali: staffGuru5A.fullName },
      },
      {
        schoolId: school.id,
        actorId: adminUserId,
        action: "staff.create",
        entityType: "Staff",
        entityId: staffAdmin.id,
        after: { fullName: staffAdmin.fullName },
      },
    ],
  });

  console.log("========================================");
  console.log("Data dummy Rapora v2 berhasil dibuat!");
  console.log(`Sekolah   : ${school.name}`);
  console.log(`Password  : ${DEMO_PASSWORD} (untuk semua akun demo)`);
  console.log("Akun Demo :");
  console.log("  - Admin   : admin@demo.rapora.id");
  console.log("  - Kepsek  : kepsek@demo.rapora.id");
  console.log("  - Guru    : guru@demo.rapora.id");
  console.log("  - Wali    : wali@demo.rapora.id");
  console.log("  - Siswa   : siswa@demo.rapora.id (atau username: 0156789001)");
  console.log("========================================");
}

seedDemoSchool()
  .catch((err) => {
    console.error("Gagal seed data dummy:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
