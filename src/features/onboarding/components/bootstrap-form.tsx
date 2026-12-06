"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "@bprogress/next/app";
import { useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { bootstrapFirstSchoolAction } from "@/features/onboarding/actions/bootstrap.actions";
import { BootstrapAdminCard } from "@/features/onboarding/components/bootstrap-admin-card";
import { BootstrapSchoolCard } from "@/features/onboarding/components/bootstrap-school-card";
import {
  bootstrapSchoolSchema,
  type BootstrapSchoolInput,
} from "@/features/onboarding/schemas/onboarding.schemas";

export function BootstrapForm(): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const methods = useForm<BootstrapSchoolInput>({
    resolver: zodResolver(bootstrapSchoolSchema),
    defaultValues: {
      adminName: "",
      adminEmail: "",
      adminPassword: "",
      adminGender: "L",
      schoolName: "",
      level: "SD",
      ownership: "SWASTA",
      curriculumType: "KURIKULUM_NASIONAL",
      npsn: "",
      city: "",
      address: "",
      academicYearName: "2026/2027",
    },
  });

  function onSubmit(values: BootstrapSchoolInput): void {
    startTransition(async () => {
      const res = await bootstrapFirstSchoolAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Periksa kembali data formulir yang belum sesuai.");
        return;
      }
      toast.success("Sekolah & akun Admin berhasil dibuat!");
      router.push("/app");
      router.refresh();
    });
  }

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
        className="space-y-6"
      >
        <BootstrapAdminCard />
        <BootstrapSchoolCard isPending={isPending} />
      </form>
    </FormProvider>
  );
}
