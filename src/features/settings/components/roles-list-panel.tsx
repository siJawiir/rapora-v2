"use client";

import { Lock, Plus, Shield } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ListSearchInput } from "@/components/ui/pagination-bar";
import type { EffectiveSchoolRole } from "@/features/settings/repositories/roles.repository";
import { cn } from "@/lib/utils";

interface RolesListPanelProps {
  roles: EffectiveSchoolRole[];
  selectedRoleId: string;
  onSelectRole: (roleId: string) => void;
  onOpenCreate: () => void;
}

function getRoleTypeLabel(role: EffectiveSchoolRole): string {
  if (role.isOverridden) return "Disesuaikan";
  if (role.isSystem) return "Bawaan";
  return "Custom";
}

export function RolesListPanel({
  roles,
  selectedRoleId,
  onSelectRole,
  onOpenCreate,
}: RolesListPanelProps): React.JSX.Element {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.key.toLowerCase().includes(q) ||
        (r.description?.toLowerCase().includes(q) ?? false)
    );
  }, [roles, search]);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-3 border-b border-border pb-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Daftar Peran ({roles.length})</CardTitle>
          <Button
            type="button"
            size="sm"
            className="h-8 gap-1.5 rounded-lg text-xs"
            onClick={onOpenCreate}
          >
            <Plus className="size-3.5" />
            <span>Buat Role</span>
          </Button>
        </div>
        <ListSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari nama peran..."
        />
      </CardHeader>

      <CardContent className="divide-y divide-border/70 p-0">
        {filtered.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            Tidak ada peran yang cocok.
          </p>
        ) : (
          filtered.map((role) => {
            const isSelected = role.id === selectedRoleId;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => {
                  onSelectRole(role.id);
                }}
                className={cn(
                  "flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40",
                  isSelected && "bg-primary/6 hover:bg-primary/8"
                )}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5">
                    {role.isLocked ? (
                      <Lock className="size-3.5 shrink-0 text-muted-foreground" />
                    ) : (
                      <Shield className="size-3.5 shrink-0 text-primary" />
                    )}
                    <span
                      className={cn(
                        "truncate text-sm font-medium",
                        isSelected ? "text-primary" : "text-foreground"
                      )}
                    >
                      {role.name}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {role.memberCount} anggota
                  </p>
                </div>

                <Badge
                  variant={role.isOverridden ? "warning" : "secondary"}
                  className="shrink-0"
                >
                  {getRoleTypeLabel(role)}
                </Badge>
              </button>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
