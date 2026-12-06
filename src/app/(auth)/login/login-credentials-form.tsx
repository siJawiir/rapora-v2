"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Lock, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "@bprogress/next/app";
import { useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { FormInput } from "@/components/forms/form-input";
import { Button } from "@/components/ui/button";
import { signIn } from "@/server/auth/auth-client";

const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Email atau username wajib diisi."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

type LoginInput = z.infer<typeof loginSchema>;

export function LoginCredentialsForm(): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const methods = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "" },
  });

  function onSubmit(values: LoginInput): void {
    startTransition(async () => {
      try {
        const isEmail = values.identifier.includes("@");
        const result = isEmail
          ? await signIn.email({
              email: values.identifier,
              password: values.password,
            })
          : await signIn.username({
              username: values.identifier,
              password: values.password,
            });

        if (result.error) {
          toast.error(
            result.error.message ?? "Email/username atau kata sandi salah."
          );
          return;
        }

        toast.success("Berhasil masuk.");
        router.push("/app");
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
        <FormInput<LoginInput>
          name="identifier"
          label="Email / Username"
          placeholder="nama@sekolah.sch.id atau NISN"
          autoComplete="username"
          leftIcon={<User className="size-4" />}
          className="h-10 rounded-lg bg-background text-sm"
          required
        />
        <FormInput<LoginInput>
          name="password"
          type="password"
          label="Kata Sandi"
          placeholder="Masukkan kata sandi"
          autoComplete="current-password"
          leftIcon={<Lock className="size-4" />}
          className="h-10 rounded-lg bg-background text-sm"
          required
        />
        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Lupa kata sandi?
          </Link>
        </div>
        <Button type="submit" className="w-full rounded-lg" disabled={isPending}>
          <span>{isPending ? "Memverifikasi..." : "Masuk"}</span>
          <ArrowRight className="size-4" />
        </Button>
      </form>
    </FormProvider>
  );
}
