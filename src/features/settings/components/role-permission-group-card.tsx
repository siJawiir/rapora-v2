"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import type { PermissionCatalogGroup } from "@/server/authz/permission-catalog";
import type { Permission } from "@/server/authz/permissions";

interface RolePermissionGroupCardProps {
  group: PermissionCatalogGroup;
  selectedPermissions: ReadonlySet<string>;
  disabled: boolean;
  onTogglePermission: (permission: Permission, checked: boolean) => void;
  onToggleGroup: (
    permissions: readonly Permission[],
    checked: boolean
  ) => void;
}

export function RolePermissionGroupCard({
  group,
  selectedPermissions,
  disabled,
  onTogglePermission,
  onToggleGroup,
}: RolePermissionGroupCardProps): React.JSX.Element {
  const groupKeys = group.items.map((item) => item.key);
  const activeCount = groupKeys.filter((k) => selectedPermissions.has(k)).length;
  const allActive = activeCount === groupKeys.length;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/20 py-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <CardTitle>{group.title}</CardTitle>
            <Badge variant="secondary" className="tabular-nums">
              {activeCount}/{groupKeys.length}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">{group.description}</p>
        </div>

        {!disabled && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-7 rounded-lg px-2 text-xs text-primary hover:text-primary"
            onClick={() => {
              onToggleGroup(groupKeys, !allActive);
            }}
          >
            {allActive ? "Hapus Semua" : "Pilih Semua"}
          </Button>
        )}
      </CardHeader>

      <CardContent className="grid gap-2.5 p-4 sm:grid-cols-2">
        {group.items.map((item) => {
          const checked = selectedPermissions.has(item.key);
          return (
            <label
              key={item.key}
              className="flex cursor-pointer items-start justify-between gap-3 rounded-lg border border-border px-3 py-2.5 transition-colors hover:bg-muted/30 has-disabled:cursor-not-allowed has-disabled:opacity-65"
            >
              <div className="min-w-0 space-y-0.5">
                <span className="block text-sm font-medium text-foreground">
                  {item.label}
                </span>
                <span className="block text-xs leading-snug text-muted-foreground">
                  {item.description}
                </span>
              </div>
              <Switch
                size="sm"
                checked={checked}
                disabled={disabled}
                onCheckedChange={(nextChecked) => {
                  onTogglePermission(item.key, nextChecked);
                }}
                aria-label={item.label}
              />
            </label>
          );
        })}
      </CardContent>
    </Card>
  );
}
