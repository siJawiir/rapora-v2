import { ArrowLeft, Mail } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage(): React.JSX.Element {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <Button variant="ghost" size="sm" render={<Link href="/login" />}>
          <ArrowLeft className="size-4" />
          <span>Kembali ke Login</span>
        </Button>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-lg">Reset Kata Sandi</CardTitle>
          <CardDescription>
            Masukkan email terdaftar atau hubungi Admin Sekolah untuk
            mengirimkan ulang tautan undangan aktivasi.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="flex items-center gap-1.5">
              <Mail className="size-3.5 text-muted-foreground" />
              <span>Email Terdaftar</span>
            </Label>
            <Input id="email" type="email" placeholder="nama@sekolah.sch.id" />
          </div>
          <Button className="w-full" disabled>
            Kirim Tautan Reset (Aktif setelah Email Resend dikonfigurasi)
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
