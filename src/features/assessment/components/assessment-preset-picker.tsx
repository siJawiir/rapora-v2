"use client";

import {
  ASSESSMENT_PRESETS,
  type AssessmentPresetKey,
} from "@/features/assessment/utils/assessment-ux-helpers";
import { cn } from "@/lib/utils";

interface AssessmentPresetPickerProps {
  activePreset: AssessmentPresetKey;
  onSelect: (presetKey: AssessmentPresetKey) => void;
}

export function AssessmentPresetPicker({
  activePreset,
  onSelect,
}: AssessmentPresetPickerProps): React.JSX.Element {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
        Pilih Cepat Jenis Penilaian
      </p>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {ASSESSMENT_PRESETS.map((preset) => (
          <button
            key={preset.key}
            type="button"
            onClick={() => { onSelect(preset.key); }}
            className={cn(
              "rounded-xl border px-3 py-2 text-left transition-colors",
              activePreset === preset.key
                ? "border-primary bg-primary/8 text-foreground ring-1 ring-primary/20"
                : "border-border bg-card text-muted-foreground hover:bg-muted/40 hover:text-foreground"
            )}
          >
            <p className="text-xs font-semibold text-foreground">{preset.label}</p>
            <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
              {preset.shortHint}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
