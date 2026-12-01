import { ArrowRight, School, Settings, UserCheck, Users } from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const QUICK_LINKS = [
  {
    href: "/app/staff",
    label: "Kelola Guru & Staf",
    icon: UserCheck,
    tone: "text-primary",
  },
  {
    href: "/app/students",
    label: "Kelola Siswa & Wali",
    icon: Users,
    tone: "text-emerald-600 dark:text-emerald-400",
  },
  {
    href: "/app/classes",
    label: "Rombel & Penugasan",
    icon: School,
    tone: "text-amber-600 dark:text-amber-400",
  },
  {
    href: "/app/settings/curriculum",
    label: "Mapel & Bank TP/KD",
    icon: Settings,
    tone: "text-primary",
  },
];

export function QuickLinksCard(): React.JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Akses Cepat</CardTitle>
        <CardDescription>Navigasi cepat pengelolaan sekolah.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {QUICK_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center justify-between rounded-xl border border-border/70 px-3 py-2.5 transition-colors hover:bg-muted/60"
            >
              <span className="flex items-center gap-2.5 text-sm font-medium">
                <Icon className={`size-4 ${item.tone}`} />
                {item.label}
              </span>
              <ArrowRight className="size-4 text-muted-foreground" />
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
