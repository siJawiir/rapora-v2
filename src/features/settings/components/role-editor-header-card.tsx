"use client";

import { Check, Copy, Loader2, Lock, RotateCcw, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { EffectiveSchoolRole } from "@/features/settings/repositories/roles.repository";

interface RoleEditorHeaderCardProps {
  role: EffectiveSchoolRole;
  name: string;
  description: string;
  activePermissionCount: number;
  isDirty: boolean;
  isPending: boolean;
  onNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onSave: () => void;
  onDuplicate: () => void;
  onRequestReset: () => void;
  onRequestDelete: () => void;
}

export function RoleEditorHeaderCard({
  role,
  name,
  description,
  activePermissionCount,
  isDirty,
  isPending,
  onNameChange,
  onDescriptionChange,
  onSave,
  onDuplicate,
  onRequestReset,
  onRequestDelete,
}: RoleEditorHeaderCardProps): React.JSX.Element {
  const isCustomOnly = !role.isSystem && !role.baseRoleKey;
  const canDelete = isCustomOnly && role.memberCount === 0;

  if (role.isLocked) {
    return (
      <Card className="border-primary/25 bg-primary/4">
        <CardContent className="flex flex-wrap items-start justify-between gap-3 p-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Lock className="size-4 text-primary" />
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
                {role.name}
              </h2>
              <Badge variant="default">Akses Penuh Permanen</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {role.description ??
                "Administrator utama memiliki akses penuh ke seluruh fitur sekolah dan tidak dapat dimodifikasi untuk mencegah kehilangan akses."}
            </p>
          </div>
          <Badge variant="secondary" className="tabular-nums">
            {role.memberCount} anggota aktif
          </Badge>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
                {role.name}
              </h2>
              <Badge variant="secondary" className="tabular-nums">
                {activePermissionCount} izin aktif
              </Badge>
              <Badge variant="outline" className="tabular-nums">
                {role.memberCount} anggota
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Kode peran: {role.key}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="outline" disabled={isPending} onClick={onDuplicate}>
              <Copy className="size-3.5" />
              Duplikasi
            </Button>
            {role.isOverridden && (
              <Button type="button" size="sm" variant="outline" disabled={isPending} onClick={onRequestReset}>
                <RotateCcw className="size-3.5" />
                Reset Default
              </Button>
            )}
            {canDelete && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="text-destructive hover:text-destructive"
                disabled={isPending}
                onClick={onRequestDelete}
              >
                <Trash2 className="size-3.5" />
                Hapus
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              disabled={!isDirty || isPending || name.trim().length < 2}
              onClick={onSave}
            >
              {isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
              {isPending ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </div>

        <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="edit-role-name">Nama Peran</Label>
            <Input
              id="edit-role-name"
              value={name}
              onChange={(e) => {
                onNameChange(e.target.value);
              }}
              placeholder="Nama peran..."
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-role-desc">Deskripsi Ringkas</Label>
            <Textarea
              id="edit-role-desc"
              rows={1}
              value={description}
              onChange={(e) => {
                onDescriptionChange(e.target.value);
              }}
              placeholder="Tugas utama peran ini..."
              className="min-h-9 py-2"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
