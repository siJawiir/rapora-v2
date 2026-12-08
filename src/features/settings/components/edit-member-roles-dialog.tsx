"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Scrollable } from "@/components/ui/scrollable";
import { Switch } from "@/components/ui/switch";
import { updateUserRolesAction } from "@/features/settings/actions/member-role.actions";

export interface AssignableRoleOption {
  id: string;
  key: string;
  name: string;
  description: string | null;
}

export interface MemberRoleTarget {
  userId: string;
  name: string;
  email: string;
  roleIds: string[];
}

interface EditMemberRolesDialogProps {
  target: MemberRoleTarget | null;
  roles: AssignableRoleOption[];
  onOpenChange: (open: boolean) => void;
}

export function EditMemberRolesDialog({
  target,
  roles,
  onOpenChange,
}: EditMemberRolesDialogProps): React.JSX.Element {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>(
    () => target?.roleIds ?? []
  );
  const [isPending, startTransition] = useTransition();

  function toggleRole(roleId: string, checked: boolean): void {
    setSelectedIds((prev) => {
      if (checked) {
        return prev.includes(roleId) ? prev : [...prev, roleId];
      }
      return prev.filter((id) => id !== roleId);
    });
  }

  function handleSave(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    if (!target) return;
    if (selectedIds.length === 0) {
      toast.error("Minimal pilih satu peran untuk pengguna ini.");
      return;
    }

    startTransition(async () => {
      const res = await updateUserRolesAction({
        userId: target.userId,
        roleIds: selectedIds,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(`Peran untuk ${target.name} berhasil diperbarui.`);
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={Boolean(target)}
      onOpenChange={onOpenChange}
      title={target ? `Atur Peran · ${target.name}` : "Atur Peran"}
      description={target?.email ?? "Pilih satu atau beberapa peran untuk pengguna."}
      size="md"
    >
      <form onSubmit={handleSave} className="space-y-4 pt-4">
        <Scrollable className="max-h-80 pr-1">
          <div className="space-y-2">
            {roles.map((role) => {
              const checked = selectedIds.includes(role.id);
              return (
                <label
                  key={role.id}
                  className="flex cursor-pointer items-start justify-between gap-3 rounded-lg border border-border px-3 py-2.5 transition-colors hover:bg-muted/35"
                >
                  <div className="min-w-0 space-y-0.5">
                    <span className="block text-sm font-medium text-foreground">
                      {role.name}
                    </span>
                    {role.description && (
                      <span className="block text-xs text-muted-foreground">
                        {role.description}
                      </span>
                    )}
                  </div>
                  <Switch
                    size="sm"
                    checked={checked}
                    disabled={isPending}
                    onCheckedChange={(next) => {
                      toggleRole(role.id, next);
                    }}
                    aria-label={role.name}
                  />
                </label>
              );
            })}
          </div>
        </Scrollable>

        <FormDialogFooter
          isSubmitting={isPending}
          submitLabel="Simpan Peran"
          onCancel={() => {
            onOpenChange(false);
          }}
        />
      </form>
    </BaseDialog>
  );
}
