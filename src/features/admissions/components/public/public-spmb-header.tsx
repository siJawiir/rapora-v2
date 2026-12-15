"use client";

import { ArrowLeft, MapPin, Phone, School } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { PublicSpmbSchoolData } from "@/features/admissions/types/admission.types";

interface PublicSpmbHeaderProps {
  school: PublicSpmbSchoolData["school"];
  backHref?: string;
  backLabel?: string;
}

export function PublicSpmbHeader({
  school,
  backHref,
  backLabel = "Kembali ke Info SPMB",
}: PublicSpmbHeaderProps): React.JSX.Element {
  return (
    <header className="border-b border-border/80 bg-card/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <School className="size-5" />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-base font-bold text-foreground sm:text-lg">
                {school.name}
              </h1>
              <Badge variant="info" className="text-[10px]">
                SPMB {school.level}
              </Badge>
            </div>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
              <MapPin className="size-3 shrink-0" />
              <span>{school.city ? `${school.address}, ${school.city}` : school.address}</span>
              {school.phone && <Phone className="size-3 shrink-0" />}
              {school.phone && <span className="tabular-nums">{school.phone}</span>}
            </p>
          </div>
        </div>

        {backHref && (
          <Button
            size="sm"
            variant="outline"
            className="h-8 gap-1.5 self-start text-xs sm:self-center"
            render={<Link href={backHref} />}
          >
            <ArrowLeft className="size-3.5" />
            <span>{backLabel}</span>
          </Button>
        )}
      </div>
    </header>
  );
}
