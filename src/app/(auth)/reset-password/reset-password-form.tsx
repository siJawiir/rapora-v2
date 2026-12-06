"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "@bprogress/next/app";
import { useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { FormInput } from "@/components/forms/form-input";
import { Button } from "@/components/ui/button";
import { resetPassword } from "@/server/auth/auth-client";

const resetPasswordSchema = z
  .object({
    newPassword: z.string().min(8, "Kata sandi minimal 8 karakter."),
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi wajib diisi."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    error: "Konfirmasi kata sandi tidak cocok.",
  });

type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

interface ResetPasswordFormProps {
  token?: string;
  tokenError?: string;
}

export function ResetPasswordForm({
  token,
  tokenError,
}: ResetPasswordFormProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const methods = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  if (tokenError || !token) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <AlertCircle className="size-4 text-destructive" />
          <span>Tautan tidak valid</span>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Tautan reset kata sandi tidak ditemukan atau sudah kedaluwarsa.
          Silakan minta tautan baru.
        </p>
        <Button
          className="w-full rounded-lg"
          render={<Link href="/forgot-password" />}
        >
          Minta Tautan Baru
        </Button>
      </div>
    );
  }

  const activeToken = token;

  function onSubmit(values: ResetPasswordInput): void {
    startTransition(async () => {
      try {
        const result = await resetPassword({
          newPassword: values.newPassword,
          token: activeToken,
        });

        if (result.error) {
          toast.error(result.error.message ?? "Gagal memperbarui kata sandi.");
          return;
        }

        toast.success("Kata sandi berhasil diperbarui. Silakan masuk.");
        router.push("/login");
        router.refresh();
      } catch {
        toast.error("Gagal menghubungi server autentikasi.");
      }
    });
  }

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
        className="space-y-3.5"
      >
        <FormInput<ResetPasswordInput>
          name="newPassword"
          type="password"
          label="Kata Sandi Baru"
          placeholder="Minimal 8 karakter"
          autoComplete="new-password"
          leftIcon={<Lock className="size-4" />}
          className="h-10 rounded-lg bg-background text-sm"
          required
        />
        <FormInput<ResetPasswordInput>
          name="confirmPassword"
          type="password"
          label="Ulangi Kata Sandi"
          placeholder="Masukkan ulang kata sandi"
          autoComplete="new-password"
          leftIcon={<Lock className="size-4" />}
          className="h-10 rounded-lg bg-background text-sm"
          required
        />
        <Button type="submit" className="w-full rounded-lg" disabled={isPending}>
          <span>{isPending ? "Menyimpan..." : "Simpan Kata Sandi"}</span>
          <ArrowRight className="size-4" />
        </Button>
      </form>
    </FormProvider>
  );
}
