"use client";

import { ArrowLeft, School } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getEducationLevelLabel } from "@/config/education-levels";
import type { PublicSpmbSchoolData } from "@/features/admissions/types/admission.types";

interface PublicSpmbHeaderProps {
  school: PublicSpmbSchoolData["school"];
  backHref?: string;
  backLabel?: string;
}

export function PublicSpmbHeader({
  school,
  backHref,
  backLabel = "Kembali",
}: PublicSpmbHeaderProps): React.JSX.Element {
  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2.5 px-4 sm:h-16">
        <div className="flex min-w-0 items-center gap-2.5">
          {backHref ? (
            <Button
              size="icon-sm"
              variant="outline"
              aria-label={backLabel}
              className="size-9 shrink-0 sm:w-auto sm:gap-1.5 sm:px-3"
              render={<Link href={backHref} />}
            >
              <ArrowLeft className="size-4" />
              <span className="hidden text-xs sm:inline">{backLabel}</span>
            </Button>
          ) : (
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <School className="size-4" />
            </div>
          )}

          <div className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-sm font-bold text-foreground sm:text-base">
              {school.name}
            </h1>
            <Badge variant="info" className="hidden shrink-0 text-[10px] sm:inline-flex">
              SPMB {getEducationLevelLabel(school.level)}
            </Badge>
          </div>
        </div>

        <ThemeToggle />
      </div>
    </header>
  );
}
