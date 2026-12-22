"use client";

import { X } from "lucide-react";
import type * as React from "react";
import { BaseDialog, type DialogSize } from "@/components/ui/base-dialog";
import { DialogClose } from "@/components/ui/dialog";
import { Scrollable } from "@/components/ui/scrollable";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useIsSmallScreen } from "@/hooks/use-is-small-screen";
import { cn } from "@/lib/utils";

export interface ResponsiveSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  headerTop?: React.ReactNode;
  headerRight?: React.ReactNode;
  headerBottom?: React.ReactNode;
  size?: DialogSize;
  footer?: React.ReactNode;
  viewportRef?: React.Ref<HTMLDivElement>;
  className?: string;
  children: React.ReactNode;
}

export function ResponsiveSheet({
  open,
  onOpenChange,
  title,
  description,
  headerTop,
  headerRight,
  headerBottom,
  size = "lg",
  footer,
  viewportRef,
  className,
  children,
}: ResponsiveSheetProps): React.JSX.Element {
  const isSmallScreen = useIsSmallScreen();

  if (isSmallScreen) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className={cn(
            "flex max-h-[92dvh] flex-col gap-0 rounded-t-[32px] border-t border-border bg-card p-0 pb-[env(safe-area-inset-bottom)]",
            className
          )}
        >
          <div className="mx-auto mt-2.5 h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/25" />
          <SheetHeader className="shrink-0 gap-1 border-b border-border px-5 pt-3 pb-3 text-left">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1 space-y-0.5">
                {headerTop}
                <SheetTitle className="truncate text-base font-bold leading-snug text-foreground">
                  {title}
                </SheetTitle>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {headerRight}
                <DialogClose className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
                  <X className="size-4" />
                  <span className="sr-only">Tutup</span>
                </DialogClose>
              </div>
            </div>
            {description ? (
              <SheetDescription className="text-xs text-muted-foreground">
                {description}
              </SheetDescription>
            ) : null}
            {headerBottom}
          </SheetHeader>
          <Scrollable
            viewportRef={viewportRef}
            className="min-h-0 flex-1 px-5 py-4"
          >
            {children}
          </Scrollable>
          {footer ? <div className="shrink-0">{footer}</div> : null}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      size={size}
      headerRight={headerRight}
      headerBottom={headerBottom}
      className={className}
      footer={footer}
      viewportRef={viewportRef}
      title={
        headerTop ? (
          <div className="flex flex-col items-start gap-1">
            {headerTop}
            <span>{title}</span>
          </div>
        ) : (
          title
        )
      }
      description={description}
    >
      <div className="py-1">{children}</div>
    </BaseDialog>
  );
}
