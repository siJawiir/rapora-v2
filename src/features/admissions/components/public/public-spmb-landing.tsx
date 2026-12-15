"use client";

import { ArrowRight, Calendar, Users } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PublicSpmbHeader } from "@/features/admissions/components/public/public-spmb-header";
import { PublicStatusTracker } from "@/features/admissions/components/public/public-status-tracker";
import type { PublicSpmbSchoolData } from "@/features/admissions/types/admission.types";

interface PublicSpmbLandingProps {
  data: PublicSpmbSchoolData;
}

export function PublicSpmbLanding({
  data,
}: PublicSpmbLandingProps): React.JSX.Element {
  const firstOpenPeriodId = data.openPeriods.at(0)?.id;

  return (
    <div className="min-h-screen bg-muted/20">
      <PublicSpmbHeader school={data.school} />

      <main className="mx-auto grid max-w-5xl items-start gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-foreground sm:text-lg">
              Penerimaan Murid Baru (SPMB) Online
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Pilih gelombang pendaftaran yang sedang dibuka untuk mengisi formulir dan mengunggah
              berkas secara online tanpa perlu membuat akun terlebih dahulu.
            </p>
          </div>

          {data.openPeriods.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
              Saat ini belum ada gelombang pendaftaran SPMB yang dibuka oleh sekolah. Anda tetap
              dapat mengecek status pendaftaran sebelumnya di panel sebelah kanan.
            </div>
          ) : (
            <div className="space-y-3">
              {data.openPeriods.map((period) => (
                <div
                  key={period.id}
                  className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Badge variant="success" className="mb-1.5 text-[10px]">
                        Pendaftaran Dibuka
                      </Badge>
                      <h3 className="text-base font-bold text-foreground">{period.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {period.gradeLevelName} · Tahun Ajaran {period.academicYearName}
                      </p>
                    </div>
                    <Badge variant="secondary" className="gap-1 text-xs tabular-nums">
                      <Users className="size-3" />
                      <span>Kuota {period.capacity} kursi</span>
                    </Badge>
                  </div>

                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                    <Calendar className="size-3.5" />
                    <span>
                      Periode {period.openAt} s.d. {period.closeAt}
                    </span>
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {period.tracks.map((track) => (
                      <Badge key={track.id} variant="outline" className="text-[11px] tabular-nums">
                        {track.name} ({track.quotaCount} kursi)
                      </Badge>
                    ))}
                  </div>

                  <Button
                    className="w-full gap-1.5 sm:w-auto"
                    render={
                      <Link href={`/spmb/${data.school.slug}/daftar?periodId=${period.id}`} />
                    }
                  >
                    <span>Daftar Sekarang</span>
                    <ArrowRight className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>

        <aside className="lg:sticky lg:top-6">
          <PublicStatusTracker
            schoolSlug={data.school.slug}
            activePeriodId={firstOpenPeriodId}
          />
        </aside>
      </main>
    </div>
  );
}
