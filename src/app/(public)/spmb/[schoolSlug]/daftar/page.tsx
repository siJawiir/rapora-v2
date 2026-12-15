import { notFound } from "next/navigation";
import { PublicSpmbHeader } from "@/features/admissions/components/public/public-spmb-header";
import { PublicSpmbWizard } from "@/features/admissions/components/public/public-spmb-wizard";
import { getPublicSchoolSpmbData } from "@/features/admissions/repositories/admissions-public.repository";

export const dynamic = "force-dynamic";

export default async function PublicSchoolSpmbRegisterPage({
  params,
  searchParams,
}: {
  params: Promise<{ schoolSlug: string }>;
  searchParams: Promise<{ periodId?: string }>;
}): Promise<React.JSX.Element> {
  const [{ schoolSlug }, query] = await Promise.all([params, searchParams]);
  const data = await getPublicSchoolSpmbData(schoolSlug);
  if (!data) {
    notFound();
  }

  const period =
    data.openPeriods.find((p) => p.id === query.periodId) ??
    data.openPeriods.at(0) ??
    null;

  if (!period) {
    return (
      <div className="min-h-screen bg-muted/20">
        <PublicSpmbHeader school={data.school} backHref={`/spmb/${data.school.slug}`} />
        <main className="mx-auto max-w-2xl px-4 py-12">
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            Saat ini belum ada periode pendaftaran SPMB yang dibuka untuk sekolah ini.
          </div>
        </main>
      </div>
    );
  }

  return <PublicSpmbWizard school={data.school} period={period} />;
}
