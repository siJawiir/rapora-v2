"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CreateRoleDialog } from "@/features/settings/components/create-role-dialog";
import { RolePermissionsEditor } from "@/features/settings/components/role-permissions-editor";
import { RolesListPanel } from "@/features/settings/components/roles-list-panel";
import type { EffectiveSchoolRole } from "@/features/settings/repositories/roles.repository";

interface RolesManagerProps {
  roles: EffectiveSchoolRole[];
}

export function RolesManager({ roles }: RolesManagerProps): React.JSX.Element {
  const router = useRouter();
  const [selectedRoleId, setSelectedRoleId] = useState(
    () => roles.at(0)?.id ?? ""
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [duplicateFrom, setDuplicateFrom] =
    useState<EffectiveSchoolRole | null>(null);

  const activeRole =
    roles.find((r) => r.id === selectedRoleId) ?? roles.at(0) ?? null;

  function openCreateBlank(): void {
    setDuplicateFrom(null);
    setCreateOpen(true);
  }

  function openDuplicate(role: EffectiveSchoolRole): void {
    setDuplicateFrom(role);
    setCreateOpen(true);
  }

  function handleCreated(newRoleId: string): void {
    setSelectedRoleId(newRoleId);
    router.refresh();
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <RolesListPanel
          roles={roles}
          selectedRoleId={activeRole?.id ?? ""}
          onSelectRole={setSelectedRoleId}
          onOpenCreate={openCreateBlank}
        />
      </div>

      <div className="lg:col-span-8">
        {activeRole ? (
          <RolePermissionsEditor
            key={`${activeRole.id}:${activeRole.name}:${activeRole.description ?? ""}:${activeRole.permissions.join(",")}`}
            role={activeRole}
            onDuplicate={openDuplicate}
            onRoleIdChange={setSelectedRoleId}
          />
        ) : null}
      </div>

      <CreateRoleDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        roles={roles}
        initialCopyFromRole={duplicateFrom}
        onCreated={handleCreated}
      />
    </div>
  );
}
