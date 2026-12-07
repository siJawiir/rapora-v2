"use client";

import { Plus, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputOption } from "@/components/ui/input-option";
import type { EffectiveSchoolRole } from "@/features/settings/repositories/roles.repository";

interface RolesMobileBarProps {
  roles: EffectiveSchoolRole[];
  selectedRoleId: string;
  onSelectRole: (roleId: string) => void;
  onOpenCreate: () => void;
}

export function RolesMobileBar({
  roles,
  selectedRoleId,
  onSelectRole,
  onOpenCreate,
}: RolesMobileBarProps): React.JSX.Element {
  const options = roles.map((r) => ({
    value: r.id,
    label: r.name,
    description: `${r.memberCount} anggota`,
  }));

  return (
    <div className="sticky top-14 z-20 -mx-4 flex items-center gap-2 border-y border-border bg-background/95 px-4 py-2.5 backdrop-blur-md sm:-mx-6 sm:px-6 lg:hidden">
      <div className="min-w-0 flex-1">
        <InputOption
          size="sm"
          value={selectedRoleId}
          onValueChange={onSelectRole}
          options={options}
          searchable={roles.length > 6}
          searchPlaceholder="Cari peran..."
          placeholder="Pilih peran..."
          leftIcon={<Shield className="size-3.5 text-primary" />}
        />
      </div>
      <Button
        type="button"
        size="sm"
        className="h-8 shrink-0 gap-1 rounded-lg text-xs"
        onClick={onOpenCreate}
      >
        <Plus className="size-3.5" />
        <span>Buat</span>
      </Button>
    </div>
  );
}
