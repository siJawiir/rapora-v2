"use client";

import { Lock, Plus, Shield } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Scrollable } from "@/components/ui/scrollable";
import { SearchInput } from "@/components/ui/search-input";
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
    <Card className="flex flex-col overflow-hidden shadow-2xs lg:max-h-[calc(100dvh-6rem)]">
      <CardHeader className="shrink-0 space-y-3 border-b border-border pb-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Daftar Peran ({roles.length})</CardTitle>
          <Button
            type="button"
            size="sm"
            onClick={onOpenCreate}
          >
            <Plus />
            <span>Buat Role</span>
          </Button>
        </div>

        <SearchInput
          size="sm"
          value={search}
          onChange={setSearch}
          placeholder="Cari nama peran..."
        />
      </CardHeader>

      <CardContent className="flex min-h-0 flex-1 flex-col p-0">
        <Scrollable className="min-h-0 lg:flex-1">
          <div className="divide-y divide-border/70">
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
                      "flex w-full items-start justify-between gap-3 border-l-2 border-l-transparent px-3.5 py-2.5 text-left transition-colors hover:bg-muted/40",
                      isSelected &&
                        "border-l-primary bg-primary/6 hover:bg-primary/8"
                    )}
                  >
                    <div className="min-w-0 space-y-0.5">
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
          </div>
        </Scrollable>
      </CardContent>
    </Card>
  );
}
