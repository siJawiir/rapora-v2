import {
  CalendarCheck2,
  FileText,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/feedback/empty-state";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const PORTAL_SECTIONS = {
  "report-cards": {
    title: "Rapor Digital Anak",
    icon: FileText,
    description:
      "Lihat & unduh rapor resmi PDF, baca penjelasan ramah orang tua dari AI, serta berikan tanda terima & tanggapan.",
  },
  attendance: {
    title: "Kehadiran & Izin Online",
    icon: CalendarCheck2,
    description:
      "Pantau absensi harian anak dan ajukan surat izin/sakit secara daring langsung ke wali kelas.",
  },
  habits: {
    title: "Jurnal 7 Kebiasaan Anak Indonesia Hebat",
    icon: Sparkles,
    description:
      "Catat kebiasaan baik harian anak di rumah yang terhubung dengan laporan kokurikuler sekolah.",
  },
  messages: {
    title: "Pesan dengan Wali Kelas",
    icon: MessageCircle,
    description:
      "Komunikasi dua arah yang rapi dan tercatat antara orang tua dan guru terkait perkembangan anak.",
  },
} as const;

type PortalSectionKey = keyof typeof PORTAL_SECTIONS;

export default async function PortalSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<React.JSX.Element> {
  const { section } = await params;
  if (!(section in PORTAL_SECTIONS)) {
    notFound();
  }

  const meta = PORTAL_SECTIONS[section as PortalSectionKey];
  const Icon = meta.icon;

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title={meta.title}
        description={meta.description}
        badge={<Badge variant="default">Portal Monitoring</Badge>}
      />
      <EmptyState
        icon={<Icon className="size-6" />}
        title={`${meta.title} siap digunakan pada Fase 2–5`}
        description="Struktur database dan keamanan akses khusus orang tua/siswa sudah siap di Fase 0."
        action={
          <Button render={<Link href="/portal" />}>Kembali ke Ringkasan</Button>
        }
      />
    </div>
  );
}
