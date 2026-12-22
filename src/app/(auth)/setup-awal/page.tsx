import Link from "next/link";
import { redirect } from "next/navigation";
import { BootstrapForm } from "@/features/onboarding/components/bootstrap-form";
import { prisma } from "@/server/db/prisma";

export const dynamic = "force-dynamic";

export default async function SetupAwalPage() {
  const schoolCount = await prisma.school.count().catch(() => 0);
  if (schoolCount > 0) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary-solid text-sm font-bold text-white shadow-2xs">
              R2
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">
                Inisialisasi Awal Raport Digital v2
              </h1>
              <p className="text-xs text-muted-foreground">
                Buat akun Admin Sekolah pertama dan siapkan struktur kurikulum.
              </p>
            </div>
          </Link>
        </div>

        <BootstrapForm />
      </div>
    </div>
  );
}
