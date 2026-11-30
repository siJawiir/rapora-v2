import { ArrowLeft, FileQuestion } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <FileQuestion className="h-7 w-7" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Tautan yang Anda buka tidak tersedia atau sudah dipindahkan.
      </p>
      <div className="mt-6 flex gap-2">
        <Button asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Ke Beranda
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/app">Area Staf</Link>
        </Button>
      </div>
    </div>
  );
}
