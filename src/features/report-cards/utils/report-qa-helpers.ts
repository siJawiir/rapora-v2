export interface ReportQaCardInput {
  id: string;
  fullName: string;
  homeroomNote: string | null;
  subjects: {
    subjectName: string;
    description: string | null;
  }[];
}

export interface ReportQaIssue {
  reportCardId: string;
  studentName: string;
  severity: "HIGH" | "MEDIUM";
  category: "EMPTY_NOTE" | "EMPTY_SUBJECT_DESC" | "WRONG_NAME" | "DUPLICATE_NOTE";
  message: string;
}

export interface ReportQaAuditResult {
  totalChecked: number;
  readyCount: number;
  readinessPercent: number;
  issues: ReportQaIssue[];
  aiSummary: string | null;
  usedAi: boolean;
}

function getSignificantFirstNames(fullName: string): string[] {
  return fullName
    .trim()
    .split(/\s+/)
    .map((part) => part.replace(/[^a-zA-Z]/g, "").toLowerCase())
    .filter((part) => part.length >= 4);
}

export function auditReportCardsDeterministic(
  cards: ReportQaCardInput[]
): ReportQaAuditResult {
  const issues: ReportQaIssue[] = [];
  const noteGroups = new Map<string, { reportCardId: string; studentName: string }[]>();

  const peerNamesByCard = cards.map((card) => ({
    cardId: card.id,
    ownTokens: new Set(getSignificantFirstNames(card.fullName)),
    firstToken: getSignificantFirstNames(card.fullName).at(0) ?? "",
  }));

  for (const card of cards) {
    const trimmedNote = (card.homeroomNote ?? "").trim();

    if (trimmedNote.length === 0) {
      issues.push({
        reportCardId: card.id,
        studentName: card.fullName,
        severity: "HIGH",
        category: "EMPTY_NOTE",
        message: "Catatan wali kelas masih kosong.",
      });
    } else {
      const normalized = trimmedNote.toLowerCase().replace(/\s+/g, " ");
      const group = noteGroups.get(normalized) ?? [];
      group.push({ reportCardId: card.id, studentName: card.fullName });
      noteGroups.set(normalized, group);

      const ownMeta = peerNamesByCard.find((p) => p.cardId === card.id);
      const noteLower = trimmedNote.toLowerCase();
      for (const peer of peerNamesByCard) {
        if (peer.cardId === card.id || !peer.firstToken) continue;
        if (ownMeta?.ownTokens.has(peer.firstToken)) continue;

        const nameRegex = new RegExp(`\\b${peer.firstToken}\\b`, "i");
        if (nameRegex.test(noteLower)) {
          issues.push({
            reportCardId: card.id,
            studentName: card.fullName,
            severity: "HIGH",
            category: "WRONG_NAME",
            message: `Catatan wali kelas mengandung kata "${peer.firstToken}" yang mirip nama siswa lain.`,
          });
          break;
        }
      }
    }

    const emptySubjects = card.subjects.filter(
      (s) => !s.description || s.description.trim().length === 0
    );
    if (emptySubjects.length > 0) {
      issues.push({
        reportCardId: card.id,
        studentName: card.fullName,
        severity: "MEDIUM",
        category: "EMPTY_SUBJECT_DESC",
        message: `${emptySubjects.length} mapel/elemen belum memiliki deskripsi capaian (${emptySubjects
          .slice(0, 2)
          .map((s) => s.subjectName)
          .join(", ")}).`,
      });
    }
  }

  for (const group of noteGroups.values()) {
    if (group.length >= 2) {
      for (const member of group) {
        issues.push({
          reportCardId: member.reportCardId,
          studentName: member.studentName,
          severity: "MEDIUM",
          category: "DUPLICATE_NOTE",
          message: `Catatan wali kelas sama persis dengan ${group.length - 1} siswa lain di rombel ini.`,
        });
      }
    }
  }

  const flaggedCardIds = new Set(issues.map((i) => i.reportCardId));
  const totalChecked = cards.length;
  const readyCount = Math.max(0, totalChecked - flaggedCardIds.size);
  const readinessPercent =
    totalChecked > 0 ? Math.round((readyCount / totalChecked) * 100) : 100;

  return {
    totalChecked,
    readyCount,
    readinessPercent,
    issues,
    aiSummary: null,
    usedAi: false,
  };
}
