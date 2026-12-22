"use client";

import { ArrowLeft } from "lucide-react";
import type * as React from "react";
import { Button } from "@/components/ui/button";
import { Scrollable } from "@/components/ui/scrollable";
import { cn } from "@/lib/utils";

interface MasterDetailShellProps {
  sidebar: React.ReactNode;
  detail: React.ReactNode;
  mobileShowDetail: boolean;
  onMobileBack: () => void;
  mobileBackLabel?: string;
  sidebarClassName?: string;
  className?: string;
}

/**
 * Consistent split master-detail workspace:
 * - Desktop (`lg+`): sticky scrollable left card rail + right detail workspace.
 * - Mobile (`<lg`): clean full-screen drill-down with a capsule back button.
 */
export function MasterDetailShell({
  sidebar,
  detail,
  mobileShowDetail,
  onMobileBack,
  mobileBackLabel = "Kembali ke daftar",
  sidebarClassName,
  className,
}: MasterDetailShellProps): React.JSX.Element {
  return (
    <div className={cn("grid gap-4 lg:grid-cols-12 lg:items-start", className)}>
      <aside
        className={cn(
          "lg:sticky lg:top-18 lg:col-span-4 xl:col-span-3",
          mobileShowDetail ? "hidden lg:block" : "block",
          sidebarClassName
        )}
      >
        <Scrollable className="lg:max-h-[calc(100dvh-6.5rem)]">
          <div className="space-y-2 pb-2">{sidebar}</div>
        </Scrollable>
      </aside>

      <div
        className={cn(
          "min-w-0 space-y-3 lg:col-span-8 xl:col-span-9",
          mobileShowDetail ? "block" : "hidden lg:block"
        )}
      >
        <div className="lg:hidden">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onMobileBack}
          >
            <ArrowLeft className="size-3.5" />
            <span>{mobileBackLabel}</span>
          </Button>
        </div>
        {detail}
      </div>
    </div>
  );
}
