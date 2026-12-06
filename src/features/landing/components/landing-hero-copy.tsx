import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function LandingHeroCopy(): React.JSX.Element {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
        Portal Akademik
      </p>

      <h1 className="mt-3 text-3xl font-semibold leading-[1.16] tracking-[-0.03em] text-foreground sm:text-4xl lg:text-[42px]">
        Layanan rapor dan
        <span className="block font-normal text-muted-foreground">
          catatan belajar sekolah.
        </span>
      </h1>

      <p className="mt-5 max-w-[42ch] text-sm leading-[1.7] text-muted-foreground">
        Akses bagi pendidik, siswa, dan wali murid untuk pencatatan nilai,
        kehadiran, serta penerbitan dokumen rapor setiap semester.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button size="lg" className="rounded-lg" render={<Link href="/login" />}>
          <span>Masuk ke Portal</span>
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
