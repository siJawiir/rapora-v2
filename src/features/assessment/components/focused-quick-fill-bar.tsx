"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { InputNumber } from "@/components/ui/input-number";

interface FocusedQuickFillBarProps {
  maxScore: number;
  onApply: (score: number, onlyEmpty: boolean) => void;
}

export function FocusedQuickFillBar({
  maxScore,
  onApply,
}: FocusedQuickFillBarProps): React.JSX.Element {
  const [fillValue, setFillValue] = useState<number | null>(null);

  function submitFill(onlyEmpty: boolean): void {
    if (fillValue === null || !Number.isFinite(fillValue)) return;
    onApply(Math.min(Math.max(fillValue, 0), maxScore), onlyEmpty);
    setFillValue(null);
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/30 p-2.5 text-xs">
      <span className="font-medium text-foreground">Isi nilai sama:</span>
      <InputNumber
        allowDecimal
        thousandSeparator={false}
        min={0}
        max={maxScore}
        size="sm"
        value={fillValue}
        onValueChange={setFillValue}
        placeholder={`0–${maxScore}`}
        containerClassName="h-8 w-24 rounded-lg"
        className="px-2 text-center text-xs"
      />
      <Button type="button" size="xs" onClick={() => { submitFill(true); }}>
        Untuk Yang Kosong
      </Button>
      <Button type="button" size="xs" variant="outline" onClick={() => { submitFill(false); }}>
        Timpa Semua Siswa
      </Button>
    </div>
  );
}
