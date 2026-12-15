import { notFound } from "next/navigation";
import { PublicSpmbLanding } from "@/features/admissions/components/public/public-spmb-landing";
import { getPublicSchoolSpmbData } from "@/features/admissions/repositories/admissions-public.repository";

export const dynamic = "force-dynamic";

export default async function PublicSchoolSpmbPage({
  params,
}: {
  params: Promise<{ schoolSlug: string }>;
}): Promise<React.JSX.Element> {
  const { schoolSlug } = await params;
  const data = await getPublicSchoolSpmbData(schoolSlug);
  if (!data) {
    notFound();
  }

  return <PublicSpmbLanding data={data} />;
}
