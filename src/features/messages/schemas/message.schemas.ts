import { z } from "zod";

export const createAnnouncementSchema = z.object({
  title: z.string().trim().min(3, "Judul pengumuman minimal 3 karakter.").max(140),
  body: z.string().trim().min(5, "Isi pengumuman minimal 5 karakter.").max(2000),
  target: z.enum(["ALL", "STAFF", "GUARDIANS"]).default("ALL"),
  isPinned: z.boolean().default(false),
});

export const deleteAnnouncementSchema = z.object({
  id: z.uuid(),
});

export const markAnnouncementReadSchema = z.object({
  id: z.uuid(),
});

export const createMessageThreadSchema = z.object({
  subject: z.string().trim().min(3, "Subjek pesan minimal 3 karakter.").max(120),
  studentId: z.uuid().optional().or(z.literal("")),
  body: z.string().trim().min(1, "Pesan tidak boleh kosong.").max(2000),
});

export const sendThreadMessageSchema = z.object({
  threadId: z.uuid(),
  body: z.string().trim().min(1, "Pesan tidak boleh kosong.").max(2000),
});
