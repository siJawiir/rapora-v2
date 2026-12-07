import { z } from "zod";

export const createCustomRoleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama peran minimal 2 karakter.")
    .max(60, "Nama peran maksimal 60 karakter."),
  description: z.string().trim().max(200).optional().or(z.literal("")),
  permissions: z.array(z.string()),
  copyFromRoleId: z.uuid().optional().or(z.literal("")),
});

export type CreateCustomRoleInput = z.infer<typeof createCustomRoleSchema>;

export const updateRolePermissionsSchema = z.object({
  roleId: z.uuid("ID peran tidak valid."),
  name: z
    .string()
    .trim()
    .min(2, "Nama peran minimal 2 karakter.")
    .max(60, "Nama peran maksimal 60 karakter."),
  description: z.string().trim().max(200).optional().or(z.literal("")),
  permissions: z.array(z.string()),
});

export type UpdateRolePermissionsInput = z.infer<
  typeof updateRolePermissionsSchema
>;

export const resetSystemRoleSchema = z.object({
  roleId: z.uuid("ID peran tidak valid."),
});

export const deleteCustomRoleSchema = z.object({
  roleId: z.uuid("ID peran tidak valid."),
});

export const updateUserRolesSchema = z.object({
  userId: z.uuid("ID pengguna tidak valid."),
  roleIds: z.array(z.uuid()).min(1, "Minimal pilih satu peran."),
});

export type UpdateUserRolesInput = z.infer<typeof updateUserRolesSchema>;
