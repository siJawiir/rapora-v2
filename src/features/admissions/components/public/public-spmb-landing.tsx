"use client";

import { ArrowRight, Calendar, MapPin, Phone, Users } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
  const fullAddress = data.school.city
    ? `${data.school.address}, ${data.school.city}`
    : data.school.address;

  return (
    <div className="min-h-screen bg-muted/20">
      <PublicSpmbHeader school={data.school} />

      <main className="mx-auto grid max-w-5xl items-start gap-5 px-4 py-5 sm:gap-6 sm:py-7 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="space-y-4">
          <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
            Penerimaan Murid Baru (SPMB)
          </h2>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Pilih gelombang pendaftaran yang sedang dibuka untuk mengisi formulir dan mengunggah
            berkas secara online tanpa perlu membuat akun terlebih dahulu.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 shrink-0 text-primary" />
              {fullAddress}
            </span>
            {data.school.phone ? (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="size-3.5 shrink-0 text-primary" />
                {data.school.phone}
              </span>
            ) : null}
          </div>

          {data.openPeriods.length === 0 ? (
            <Card padding="none" className="border-dashed p-8 text-center text-sm text-muted-foreground">
              Saat ini belum ada gelombang pendaftaran SPMB yang dibuka oleh sekolah. Anda tetap
              dapat mengecek status pendaftaran sebelumnya di panel sebelah kanan.
            </Card>
          ) : (
            <div className="space-y-3">
              {data.openPeriods.map((period) => (
                <Card key={period.id} padding="none" className="space-y-3.5 p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Badge variant="success" className="mb-1.5 text-[10px]">
                        Pendaftaran Dibuka
                      </Badge>
                      <h3 className="text-base font-bold text-foreground">{period.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {period.gradeLevelName} · TA {period.academicYearName}
                      </p>
                    </div>
                    <Badge variant="secondary" className="gap-1 text-xs tabular-nums">
                      <Users className="size-3" />
                      <span>{period.capacity} kursi</span>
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
                        {track.name} ({track.quotaCount})
                      </Badge>
                    ))}
                  </div>

                  <Button
                    className="h-11 w-full gap-1.5 sm:h-10 sm:w-auto sm:px-6"
                    render={
                      <Link href={`/spmb/${data.school.slug}/daftar?periodId=${period.id}`} />
                    }
                  >
                    <span>Daftar Sekarang</span>
                    <ArrowRight className="size-4" />
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </section>

        <aside className="lg:sticky lg:top-20">
          <PublicStatusTracker
            schoolSlug={data.school.slug}
            activePeriodId={firstOpenPeriodId}
          />
        </aside>
      </main>
    </div>
  );
}
