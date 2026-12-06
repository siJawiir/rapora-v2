"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useRouter } from "@bprogress/next/app";
import { useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { FormInput } from "@/components/forms/form-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { acceptInvitationAction } from "@/features/settings/actions/invitation.actions";
import { acceptInvitationSchema } from "@/features/settings/schemas/settings.schemas";

type AcceptInviteInput = z.infer<typeof acceptInvitationSchema>;

export function AcceptInviteForm({
  token,
  schoolName,
  roleName,
  defaultName,
  defaultEmail,
}: {
  token: string;
  schoolName: string;
  roleName: string;
  defaultName: string;
  defaultEmail: string;
}): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const methods = useForm<AcceptInviteInput>({
    resolver: zodResolver(acceptInvitationSchema),
    defaultValues: {
      token,
      name: defaultName,
      email: defaultEmail,
      password: "",
    },
  });

  function onSubmit(values: AcceptInviteInput): void {
    startTransition(async () => {
      const res = await acceptInvitationAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Periksa nama, email, dan kata sandi (min. 8 karakter).");
        return;
      }
      toast.success("Akun Anda berhasil diaktifkan!");
      router.push(res.data?.redirectTo ?? "/app");
      router.refresh();
    });
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <div className="mb-1 flex items-center gap-2">
          <Badge variant="success" className="gap-1">
            <CheckCircle2 className="size-3" />
            <span>Undangan Resmi</span>
          </Badge>
          <Badge variant="outline">{roleName}</Badge>
        </div>
        <CardTitle className="text-lg">Aktivasi Akun · {schoolName}</CardTitle>
        <CardDescription>
          Lengkapi data berikut untuk mengaktifkan akun dan masuk ke sistem.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FormProvider {...methods}>
          <form
            onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
            className="space-y-4"
          >
            <FormInput<AcceptInviteInput>
              name="name"
              label="Nama Lengkap"
              required
            />
            <FormInput<AcceptInviteInput>
              name="email"
              type="email"
              label="Email untuk Login"
              placeholder="nama@email.com"
              required
            />
            <FormInput<AcceptInviteInput>
              name="password"
              type="password"
              label="Buat Kata Sandi (min. 8 karakter)"
              required
            />
            <Button type="submit" className="w-full" disabled={isPending}>
              <span>{isPending ? "Mengaktifkan Akun..." : "Aktifkan & Masuk"}</span>
              <ArrowRight className="size-4" />
            </Button>
          </form>
        </FormProvider>
      </CardContent>
    </Card>
  );
}
