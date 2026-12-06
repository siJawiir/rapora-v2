import { AuthPageShell } from "@/components/shared/auth-page-shell";
import { ResetPasswordForm } from "./reset-password-form";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}): Promise<React.JSX.Element> {
  const { token, error } = await searchParams;

  return (
    <AuthPageShell
      title="Buat kata sandi baru"
      subtitle="Gunakan minimal 8 karakter untuk keamanan akun Anda."
      headerHref="/login"
      headerLabel="Masuk"
    >
      <ResetPasswordForm token={token} tokenError={error} />
    </AuthPageShell>
  );
}
