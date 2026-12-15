import type { RequiredDocRule } from "@/features/admissions/types/admission.types";
import type {
  AdmissionPeriodStatus,
  AdmissionTrackType,
  ApplicationStatus,
} from "@/generated/prisma/client";

export const DEFAULT_REQUIRED_DOCS: RequiredDocRule[] = [
  { type: "KK", label: "Kartu Keluarga (KK)", required: true },
  { type: "AKTA_LAHIR", label: "Akta Kelahiran Anak", required: true },
  { type: "PAS_FOTO", label: "Pas Foto Terbaru (3x4)", required: true },
  { type: "KTP_WALI", label: "KTP Orang Tua / Wali", required: false },
];

export function maskNikDisplay(nik: string): string {
  const cleaned = nik.replace(/\s+/g, "");
  if (cleaned.length <= 8) return "****************";
  return `${cleaned.slice(0, 4)}${"*".repeat(cleaned.length - 8)}${cleaned.slice(-4)}`;
}

export function getApplicationStatusLabel(status: ApplicationStatus): string {
  switch (status) {
    case "DRAFT":
      return "Draft";
    case "SUBMITTED":
      return "Menunggu Verifikasi";
    case "VERIFYING":
      return "Sedang Diperiksa";
    case "REVISION_NEEDED":
      return "Perlu Revisi Berkas";
    case "VERIFIED":
      return "Terverifikasi";
    case "ACCEPTED":
      return "Diterima";
    case "WAITLISTED":
      return "Cadangan";
    case "REJECTED":
      return "Ditolak";
    case "RE_REGISTERED":
      return "Sudah Daftar Ulang";
    case "ENROLLED":
      return "Sudah Jadi Siswa";
    case "WITHDRAWN":
      return "Mengundurkan Diri";
  }
}

export function getPeriodStatusLabel(status: AdmissionPeriodStatus): string {
  switch (status) {
    case "DRAFT":
      return "Draft";
    case "OPEN":
      return "Dibuka";
    case "CLOSED":
      return "Pendaftaran Tutup";
    case "SELECTION":
      return "Proses Seleksi";
    case "ANNOUNCED":
      return "Hasil Diumumkan";
    case "FINISHED":
      return "Selesai";
  }
}

export function getTrackTypeLabel(type: AdmissionTrackType): string {
  switch (type) {
    case "DOMICILE":
      return "Domisili";
    case "AFFIRMATION":
      return "Afirmasi";
    case "ACHIEVEMENT":
      return "Prestasi";
    case "TRANSFER_DUTY":
      return "Mutasi Tugas";
    case "REGULAR":
      return "Reguler";
  }
}
