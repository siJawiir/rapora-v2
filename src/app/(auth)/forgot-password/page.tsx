import { AuthPageShell } from "@/components/shared/auth-page-shell";
import { ForgotPasswordForm } from "./forgot-password-form";

export default function ForgotPasswordPage(): React.JSX.Element {
  return (
    <AuthPageShell
      title="Reset kata sandi"
      subtitle="Masukkan email terdaftar untuk menerima tautan pengaturan ulang."
      headerHref="/login"
      headerLabel="Masuk"
    >
      <ForgotPasswordForm />
    </AuthPageShell>
  );
}
