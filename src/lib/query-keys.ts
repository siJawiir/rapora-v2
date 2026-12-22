/** Centralized TanStack Query key factory for consistent cache invalidation across modules. */
export const queryKeys = {
  notifications: {
    all: ["notifications"] as const,
    list: () => ["notifications", "list"] as const,
  },
  dashboard: {
    all: ["dashboard"] as const,
    overview: (termId?: string | null) =>
      ["dashboard", "overview", termId ?? "active"] as const,
  },
  lookup: {
    students: (q: string, scope?: string) =>
      ["lookup", "students", scope ?? "all", q] as const,
    guardians: (q: string) => ["lookup", "guardians", q] as const,
    staff: (q: string) => ["lookup", "staff", q] as const,
  },
  students: {
    all: ["students"] as const,
    list: (filters: Record<string, unknown>) =>
      ["students", "list", filters] as const,
    detail: (id: string) => ["students", "detail", id] as const,
  },
  staff: {
    all: ["staff"] as const,
    list: (filters: Record<string, unknown>) =>
      ["staff", "list", filters] as const,
  },
  classes: {
    all: ["classes"] as const,
    detail: (id: string) => ["classes", "detail", id] as const,
  },
  curriculum: {
    all: ["curriculum"] as const,
    objectives: (filters: Record<string, unknown>) =>
      ["curriculum", "objectives", filters] as const,
  },
  teaching: {
    all: ["teaching"] as const,
    detail: (assignmentId: string) =>
      ["teaching", "detail", assignmentId] as const,
  },
  photos: {
    all: ["subject-photos"] as const,
    list: (assignmentId: string, termId: string, studentId: string) =>
      ["subject-photos", assignmentId, termId, studentId] as const,
  },
  attendance: {
    all: ["attendance"] as const,
    classDate: (classId: string, date: string) =>
      ["attendance", "daily", classId, date] as const,
    recap: (classId: string, month: string) =>
      ["attendance", "recap", classId, month] as const,
  },
  assessments: {
    all: ["assessments"] as const,
    gradebook: (assignmentId: string, termId: string) =>
      ["assessments", "gradebook", assignmentId, termId] as const,
  },
  reportCards: {
    all: ["report-cards"] as const,
    qa: (periodId: string, classGroupId: string) =>
      ["report-cards", "qa", periodId, classGroupId] as const,
  },
  graduation: {
    all: ["graduation"] as const,
  },
  admissions: {
    all: ["admissions"] as const,
    publicStatus: (regNo: string) =>
      ["admissions", "public-status", regNo] as const,
  },
  analytics: {
    all: ["analytics"] as const,
    overview: (classId: string) => ["analytics", "overview", classId] as const,
  },
  messages: {
    all: ["messages"] as const,
    readers: (announcementId: string) =>
      ["messages", "readers", announcementId] as const,
    thread: (threadId: string) => ["messages", "thread", threadId] as const,
  },
  portal: {
    all: ["portal"] as const,
    overview: (studentId: string) => ["portal", "overview", studentId] as const,
    reportExplain: (reportCardId: string) =>
      ["portal", "report-explain", reportCardId] as const,
  },
} as const;
