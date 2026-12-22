"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { FormInputNumber } from "@/components/forms/form-input-number";
import { Button } from "@/components/ui/button";

interface FocusedQuickFillBarProps {
  maxScore: number;
  onApply: (score: number, onlyEmpty: boolean) => void;
}

interface QuickFillFormValues {
  score: number | null;
}

export function FocusedQuickFillBar({
  maxScore,
  onApply,
}: FocusedQuickFillBarProps): React.JSX.Element {
  const schema = useMemo(
    () =>
      z.object({
        score: z
          .number()
          .min(0, "Minimal 0.")
          .max(maxScore, `Maksimal ${maxScore}.`)
          .nullable(),
      }),
    [maxScore]
  );

  const methods = useForm<QuickFillFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { score: null },
  });

  function submitFill(onlyEmpty: boolean): void {
    void methods.handleSubmit((values) => {
      if (values.score === null || !Number.isFinite(values.score)) return;
      onApply(Math.min(Math.max(values.score, 0), maxScore), onlyEmpty);
      methods.reset({ score: null });
    })();
  }

  return (
    <FormProvider {...methods}>
      <div className="flex flex-wrap items-center gap-2 rounded-3xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs">
        <span className="font-semibold text-foreground">Isi nilai sama:</span>
        <div className="w-24">
          <FormInputNumber<QuickFillFormValues>
            name="score"
            allowDecimal
            thousandSeparator={false}
            min={0}
            max={maxScore}
            size="sm"
            fallbackValue={null}
            placeholder={`0–${maxScore}`}
          />
        </div>
        <Button
          type="button"
          size="sm"
          onClick={() => {
            submitFill(true);
          }}
        >
          Untuk Yang Kosong
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            submitFill(false);
          }}
        >
          Timpa Semua Siswa
        </Button>
      </div>
    </FormProvider>
  );
}
