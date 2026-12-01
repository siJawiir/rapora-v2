import {
  ArrowRight,
  BookOpen,
  CalendarRange,
  History,
  School,
  Users,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getServerAuthContext } from "@/server/auth/session";

export const dynamic = "force-dynamic";

const SETTING_CARDS = [
  {
    href: "/app/settings/school",
    icon: School,
    title: "Profil Sekolah & Gaya AI",
    description:
      "Identitas sekolah, NPSN, kepala sekolah penanda tangan rapor, alamat, dan nada bahasa AI.",
  },
  {
    href: "/app/settings/academic-years",
    icon: CalendarRange,
    title: "Tahun Ajaran & Semester",
    description:
      "Kelola tahun ajaran aktif, pilihan Kurikulum Nasional atau K-13, serta aktivasi semester.",
  },
  {
    href: "/app/settings/curriculum",
    icon: BookOpen,
    title: "Master Mapel, Kebijakan Nilai & Bank TP/KD",
    description:
      "Edit bebas master mata pelajaran (termasuk flag wali kelas), atur KKTP/KKM, dan kelola bank TP/KD.",
  },
  {
    href: "/app/settings/users",
    icon: Users,
    title: "Pengguna & Undangan Akun",
    description:
      "Lihat daftar anggota, buat link undangan staf/guru/orang tua/siswa, dan bagikan gratis via WhatsApp.",
  },
  {
    href: "/app/settings/audit",
    icon: History,
    title: "Audit Log Aktivitas",
    description:
      "Jejak perubahan data penting di sekolah (siapa mengubah apa dan kapan).",
  },
];

export default async function SettingsHubPage(): Promise<React.JSX.Element> {
  const ctx = await getServerAuthContext();
  if (!ctx) redirect("/login");

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Pengaturan Sekolah"
        description={`Pusat konfigurasi ${ctx.school.name}.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SETTING_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.href} href={card.href} className="group">
              <Card className="h-full transition-all group-hover:border-primary/50 group-hover:shadow-md">
                <CardHeader className="pb-2">
                  <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <CardTitle className="flex items-center justify-between text-base">
                    <span>{card.title}</span>
                    <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{card.description}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
