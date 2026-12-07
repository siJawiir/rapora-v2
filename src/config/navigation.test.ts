import { describe, expect, it } from "vitest";
import {
  filterBottomNav,
  filterNavGroups,
  filterSettingsNav,
} from "@/config/navigation";
import { DEFAULT_ROLE_PERMISSIONS } from "@/server/authz/role-presets";

function getHrefs(permissions: readonly string[]): string[] {
  return filterNavGroups(permissions).flatMap((g) =>
    g.items.map((i) => i.href)
  );
}

describe("RBAC navigation feature mapping", () => {
  it("SCHOOL_ADMIN melihat seluruh menu staf dan seluruh kartu pengaturan", () => {
    const perms = DEFAULT_ROLE_PERMISSIONS.SCHOOL_ADMIN.permissions;
    const hrefs = getHrefs(perms);
    expect(hrefs).toContain("/app/setup");
    expect(hrefs).toContain("/app/admissions");
    expect(hrefs).toContain("/app/settings");
    expect(filterSettingsNav(perms)).toHaveLength(6);
    expect(filterSettingsNav(perms).map((s) => s.href)).toContain(
      "/app/settings/roles"
    );
    expect(filterBottomNav(perms)).toHaveLength(5);
  });

  it("TEACHER melihat modul mengajar/penilaian/rapor tetapi bukan setup, staf, spmb, atau pengaturan", () => {
    const perms = DEFAULT_ROLE_PERMISSIONS.TEACHER.permissions;
    const hrefs = getHrefs(perms);
    expect(hrefs).toEqual([
      "/app",
      "/app/students",
      "/app/classes",
      "/app/teaching",
      "/app/attendance",
      "/app/assessments",
      "/app/report-cards",
      "/app/graduation",
      "/app/analytics",
      "/app/messages",
    ]);
    expect(filterSettingsNav(perms)).toHaveLength(0);
    expect(filterBottomNav(perms).map((i) => i.href)).toEqual([
      "/app",
      "/app/classes",
      "/app/students",
      "/app/report-cards",
    ]);
  });

  it("PRINCIPAL dapat melihat Audit Log di pengaturan tanpa menu edit sekolah/kurikulum/users", () => {
    const perms = DEFAULT_ROLE_PERMISSIONS.PRINCIPAL.permissions;
    const hrefs = getHrefs(perms);
    expect(hrefs).toContain("/app/report-cards");
    expect(hrefs).toContain("/app/graduation");
    expect(hrefs).toContain("/app/settings");
    expect(hrefs).not.toContain("/app/setup");
    expect(hrefs).not.toContain("/app/teaching");
    expect(hrefs).not.toContain("/app/admissions");
    expect(filterSettingsNav(perms).map((s) => s.href)).toEqual([
      "/app/settings/audit",
    ]);
  });

  it("VICE_PRINCIPAL hanya melihat mapel/kurikulum pada hub pengaturan", () => {
    const perms = DEFAULT_ROLE_PERMISSIONS.VICE_PRINCIPAL.permissions;
    expect(filterSettingsNav(perms).map((s) => s.href)).toEqual([
      "/app/settings/academic-years",
      "/app/settings/curriculum",
    ]);
  });

  it("STAFF_TU fokus pada data induk, kelas, absensi, rapor, dan pesan", () => {
    const perms = DEFAULT_ROLE_PERMISSIONS.STAFF_TU.permissions;
    const hrefs = getHrefs(perms);
    expect(hrefs).toEqual([
      "/app",
      "/app/students",
      "/app/staff",
      "/app/classes",
      "/app/attendance",
      "/app/report-cards",
      "/app/messages",
    ]);
  });

  it("COUNSELOR melihat siswa, absensi, analitik, dan pesan saja", () => {
    const perms = DEFAULT_ROLE_PERMISSIONS.COUNSELOR.permissions;
    const hrefs = getHrefs(perms);
    expect(hrefs).toEqual([
      "/app",
      "/app/students",
      "/app/attendance",
      "/app/analytics",
      "/app/messages",
    ]);
  });

  it("ADMISSION_OFFICER hanya melihat Beranda dan SPMB", () => {
    const perms = DEFAULT_ROLE_PERMISSIONS.ADMISSION_OFFICER.permissions;
    expect(getHrefs(perms)).toEqual(["/app", "/app/admissions"]);
    expect(filterBottomNav(perms).map((i) => i.href)).toEqual(["/app"]);
  });
});
