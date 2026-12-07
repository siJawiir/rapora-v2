"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import {
  deleteCustomRoleAction,
  resetSystemRoleAction,
  updateRolePermissionsAction,
} from "@/features/settings/actions/role.actions";
import { RoleEditorHeaderCard } from "@/features/settings/components/role-editor-header-card";
import { RolePermissionGroupCard } from "@/features/settings/components/role-permission-group-card";
import { RoleStickySaveBar } from "@/features/settings/components/role-sticky-save-bar";
import type { EffectiveSchoolRole } from "@/features/settings/repositories/roles.repository";
import { PERMISSION_CATALOG } from "@/server/authz/permission-catalog";
import {
  expandImpliedPermissions,
  togglePermissionWithImplies,
} from "@/server/authz/permission-catalog-helpers";
import type { Permission } from "@/server/authz/permissions";

interface RolePermissionsEditorProps {
  role: EffectiveSchoolRole;
  onDuplicate: (role: EffectiveSchoolRole) => void;
  onRoleIdChange: (nextRoleId: string) => void;
}

export function RolePermissionsEditor({
  role,
  onDuplicate,
  onRoleIdChange,
}: RolePermissionsEditorProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState(role.name);
  const [description, setDescription] = useState(role.description ?? "");
  const [permissions, setPermissions] = useState<string[]>(() =>
    expandImpliedPermissions(role.permissions)
  );
  const [confirmMode, setConfirmMode] = useState<"reset" | "delete" | null>(null);

  const initialNormalized = useMemo(
    () => expandImpliedPermissions(role.permissions),
    [role.permissions]
  );
  const selectedSet = useMemo(() => new Set(permissions), [permissions]);

  const isDirty = useMemo(() => {
    if (name.trim() !== role.name) return true;
    if (description.trim() !== (role.description ?? "")) return true;
    if (permissions.length !== initialNormalized.length) return true;
    const initSet = new Set<string>(initialNormalized);
    return permissions.some((p) => !initSet.has(p));
  }, [name, description, permissions, initialNormalized, role]);

  function handleDiscard(): void {
    setName(role.name);
    setDescription(role.description ?? "");
    setPermissions(initialNormalized);
  }

  function handleTogglePermission(perm: Permission, checked: boolean): void {
    setPermissions((prev) => togglePermissionWithImplies(prev, perm, checked));
  }

  function handleToggleGroup(groupPermissions: readonly Permission[], checked: boolean): void {
    setPermissions((prev) =>
      groupPermissions.reduce(
        (acc, perm) => togglePermissionWithImplies(acc, perm, checked),
        prev
      )
    );
  }

  function handleSave(): void {
    startTransition(async () => {
      const res = await updateRolePermissionsAction({
        roleId: role.id,
        name,
        description,
        permissions,
      });
      if (res.serverError || res.validationErrors) {
        toast.error(res.serverError ?? "Periksa kembali nama peran atau izin yang dipilih.");
        return;
      }
      toast.success("Perubahan peran & hak akses disimpan.");
      if (res.data?.id && res.data.id !== role.id) onRoleIdChange(res.data.id);
      router.refresh();
    });
  }

  function handleConfirmAction(): void {
    startTransition(async () => {
      const isReset = confirmMode === "reset";
      const res = isReset
        ? await resetSystemRoleAction({ roleId: role.id })
        : await deleteCustomRoleAction({ roleId: role.id });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(isReset ? "Peran dikembalikan ke setelan bawaan." : "Peran khusus berhasil dihapus.");
      setConfirmMode(null);
      onRoleIdChange(isReset ? (res.data?.id ?? "") : "");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <RoleEditorHeaderCard
        role={role}
        name={name}
        description={description}
        activePermissionCount={permissions.length}
        isDirty={isDirty}
        isPending={isPending}
        onNameChange={setName}
        onDescriptionChange={setDescription}
        onSave={handleSave}
        onDuplicate={() => { onDuplicate(role); }}
        onRequestReset={() => { setConfirmMode("reset"); }}
        onRequestDelete={() => { setConfirmMode("delete"); }}
      />

      {!role.isLocked && (
        <div className="space-y-3">
          {PERMISSION_CATALOG.map((group) => (
            <RolePermissionGroupCard
              key={group.id}
              group={group}
              selectedPermissions={selectedSet}
              disabled={isPending}
              onTogglePermission={handleTogglePermission}
              onToggleGroup={handleToggleGroup}
            />
          ))}
        </div>
      )}

      <RoleStickySaveBar
        visible={!role.isLocked && isDirty}
        activeCount={permissions.length}
        isPending={isPending}
        canSave={name.trim().length >= 2}
        onDiscard={handleDiscard}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={confirmMode !== null}
        onOpenChange={(open) => { if (!open) setConfirmMode(null); }}
        title={confirmMode === "reset" ? "Reset ke Setelan Bawaan?" : "Hapus Peran Khusus?"}
        description={
          confirmMode === "reset"
            ? `Semua penyesuaian izin pada "${role.name}" akan dikembalikan ke preset default.`
            : `Peran "${role.name}" akan dihapus permanen dari daftar peran sekolah ini.`
        }
        confirmLabel={confirmMode === "reset" ? "Reset Default" : "Hapus"}
        isLoading={isPending}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}
