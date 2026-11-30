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

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/login">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Login
          </Link>
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Reset Kata Sandi</CardTitle>
            <CardDescription>
              Masukkan email terdaftar atau hubungi Admin Sekolah untuk
              mengirimkan ulang tautan undangan aktivasi.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Terdaftar</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="nama@sekolah.sch.id"
                  className="pl-9"
                />
              </div>
            </div>
            <Button className="w-full" disabled>
              Kirim Tautan Reset (Aktif setelah Email Resend dikonfigurasi)
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
