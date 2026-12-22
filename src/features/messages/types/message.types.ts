export type AnnouncementTarget = "ALL" | "STAFF" | "GUARDIANS" | "CLASS_GROUP";

export interface AnnouncementClassOption {
  id: string;
  name: string;
  gradeLevelName: string;
}

export interface AnnouncementReaderItem {
  userId: string;
  userName: string;
  readAt: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  target: AnnouncementTarget;
  classGroupId: string | null;
  classGroupName: string | null;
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
  classes: AnnouncementClassOption[];
}
