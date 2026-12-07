-- AlterTable
ALTER TABLE "roles" ADD COLUMN     "baseRoleKey" TEXT;

-- CreateIndex
CREATE INDEX "roles_schoolId_idx" ON "roles"("schoolId");
