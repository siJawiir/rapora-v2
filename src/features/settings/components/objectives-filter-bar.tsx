"use client";

import { Copy, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { ListSearchInput } from "@/components/ui/pagination-bar";

interface ObjectivesFilterBarProps {
  levelFilter: string;
  subjectFilter: string;
  termFilter: string;
  search: string;
  totalItems: number;
  levelOptions: OptionItem[];
  subjectOptions: OptionItem[];
  contextMessage: string;
  canCopyToLevel: boolean;
  onLevelChange: (val: string) => void;
  onSubjectChange: (val: string) => void;
  onTermChange: (val: string) => void;
  onSearchChange: (val: string) => void;
  onOpenCopy: () => void;
  onOpenCreate: () => void;
}

const TERM_FILTER_OPTIONS: OptionItem[] = [
  { value: "", label: "Semua Semester" },
  { value: "GANJIL", label: "Semester Ganjil" },
  { value: "GENAP", label: "Semester Genap" },
];

export function ObjectivesFilterBar({
  levelFilter,
  subjectFilter,
  termFilter,
  search,
  totalItems,
  levelOptions,
  subjectOptions,
  contextMessage,
  canCopyToLevel,
  onLevelChange,
  onSubjectChange,
  onTermChange,
  onSearchChange,
  onOpenCopy,
  onOpenCreate,
}: ObjectivesFilterBarProps): React.JSX.Element {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
        <InputOption
          value={levelFilter}
          onValueChange={onLevelChange}
          options={levelOptions}
          searchable={false}
          clearable={false}
          placeholder="Semua Tingkat"
        />
        <InputOption
          value={subjectFilter}
          onValueChange={onSubjectChange}
          options={subjectOptions}
          clearable={false}
          placeholder="Semua Mapel"
        />
        <InputOption
          value={termFilter}
          onValueChange={onTermChange}
          options={TERM_FILTER_OPTIONS}
          searchable={false}
          clearable={false}
          placeholder="Semua Semester"
        />
        <ListSearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Cari kode atau uraian..."
          totalCount={totalItems}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs">
        <p className="text-muted-foreground">{contextMessage}</p>
        <div className="flex flex-wrap items-center gap-2">
          {canCopyToLevel ? (
            <Button size="xs" variant="outline" onClick={onOpenCopy}>
              <Copy className="size-3.5" />
              <span>Salin ke Tingkat Ini</span>
            </Button>
          ) : null}
          <Button size="sm" onClick={onOpenCreate}>
            <Plus className="size-4" />
            <span>Tambah TP / KD</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
