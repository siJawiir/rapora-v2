"use client";

import { BookOpen, Sparkles } from "lucide-react";
import { FormInputOption } from "@/components/forms/form-input-option";
import { Button } from "@/components/ui/button";

const CURRICULUM_OPTIONS = [
  { value: "KURIKULUM_NASIONAL", label: "Kurikulum Nasional" },
  { value: "KURIKULUM_2013", label: "Kurikulum 2013" },
];

export interface SetupPresetFormShape {
  level: string;
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013";
}

export function SetupPresetFooter({
  isPending,
}: {
  isPending: boolean;
}): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
      <div className="w-full sm:w-64">
        <FormInputOption<SetupPresetFormShape>
          name="curriculumType"
          leftIcon={<BookOpen className="size-4 text-primary" />}
          options={CURRICULUM_OPTIONS}
          placeholder="Pilih kurikulum"
          searchable={false}
          clearable={false}
        />
      </div>

      <Button type="submit" disabled={isPending}>
        <Sparkles className="size-4" />
        <span>
          {isPending ? "Menerapkan..." : "Terapkan Preset Jenjang"}
        </span>
      </Button>
    </div>
  );
}
