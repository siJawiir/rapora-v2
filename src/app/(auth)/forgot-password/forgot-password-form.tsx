"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { FormInput } from "@/components/forms/form-input";
import { Button } from "@/components/ui/button";
import { requestPasswordReset } from "@/server/auth/auth-client";

const forgotPasswordSchema = z.object({
  email: z.email("Masukkan alamat email yang valid."),
});

type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm(): React.JSX.Element {
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const methods = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  function onSubmit(values: ForgotPasswordInput): void {
    startTransition(async () => {
      try {
        const cleanEmail = values.email.trim();
        const redirectTo = `${window.location.origin}/reset-password`;
        const result = await requestPasswordReset({
          email: cleanEmail,
          redirectTo,
        });

        if (result.error) {
          toast.error(result.error.message ?? "Gagal mengirim tautan reset.");
          return;
        }

        setSentEmail(cleanEmail);
        toast.success("Permintaan reset kata sandi diproses.");
      } catch {
        toast.error("Gagal menghubungi server autentikasi.");
      }
    });
  }

  if (sentEmail) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <CheckCircle2 className="size-4 text-emerald-600" />
          <span>Tautan terkirim</span>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Jika email <span className="font-medium text-foreground">{sentEmail}</span>{" "}
          terdaftar, tautan reset kata sandi telah dikirim ke kotak masuk Anda.
        </p>
        <div className="flex flex-col gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            className="w-full rounded-lg"
            onClick={() => {
              setSentEmail(null);
            }}
          >
            Kirim ke email lain
          </Button>
          <Button className="w-full rounded-lg" render={<Link href="/login" />}>
            Kembali ke Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
        className="space-y-3.5"
      >
        <FormInput<ForgotPasswordInput>
          name="email"
          type="email"
          label="Email Terdaftar"
          placeholder="nama@sekolah.sch.id"
          autoComplete="email"
          leftIcon={<Mail className="size-4" />}
          className="h-10 rounded-lg bg-background text-sm"
          required
        />
        <Button type="submit" className="w-full rounded-lg" disabled={isPending}>
          <span>{isPending ? "Mengirim..." : "Kirim Tautan Reset"}</span>
          <ArrowRight className="size-4" />
        </Button>
        <div className="pt-1 text-center">
          <Link
            href="/login"
            className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Kembali ke Login
          </Link>
        </div>
      </form>
    </FormProvider>
  );
}
