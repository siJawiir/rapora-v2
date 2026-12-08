export type AnnouncementTarget = "ALL" | "STAFF" | "GUARDIANS";

export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  target: AnnouncementTarget;
  isPinned: boolean;
  publishAt: string;
  createdByName: string;
  readCount: number;
  isReadByMe: boolean;
}

export interface ThreadSummaryItem {
  id: string;
  subject: string;
  studentId: string | null;
  studentName: string | null;
  participantNames: string[];
  lastMessagePreview: string | null;
  lastMessageAt: string;
}

export interface ThreadMessageItem {
  id: string;
  senderId: string;
  senderName: string;
  body: string;
  createdAt: string;
}

export interface ThreadStudentOption {
  id: string;
  fullName: string;
  nis: string | null;
}

export interface MessagesWorkspaceData {
  announcements: AnnouncementItem[];
  threads: ThreadSummaryItem[];
  activeThread: ThreadSummaryItem | null;
  activeMessages: ThreadMessageItem[];
  students: ThreadStudentOption[];
}
