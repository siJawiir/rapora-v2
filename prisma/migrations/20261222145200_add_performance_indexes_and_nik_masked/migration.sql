-- AlterTable
ALTER TABLE "admission_applications" ADD COLUMN     "nikMasked" TEXT;

-- AlterTable
ALTER TABLE "staff" ADD COLUMN     "nikMasked" TEXT;

-- AlterTable
ALTER TABLE "students" ADD COLUMN     "nikMasked" TEXT;

-- CreateIndex
CREATE INDEX "admission_applications_schoolId_periodId_rank_idx" ON "admission_applications"("schoolId", "periodId", "rank");

-- CreateIndex
CREATE INDEX "admission_documents_applicationId_idx" ON "admission_documents"("applicationId");

-- CreateIndex
CREATE INDEX "admission_status_logs_applicationId_createdAt_idx" ON "admission_status_logs"("applicationId", "createdAt");

-- CreateIndex
CREATE INDEX "assessment_scores_enrollmentId_idx" ON "assessment_scores"("enrollmentId");

-- CreateIndex
CREATE INDEX "assessments_schoolId_termId_idx" ON "assessments"("schoolId", "termId");

-- CreateIndex
CREATE INDEX "attendances_schoolId_date_idx" ON "attendances"("schoolId", "date");

-- CreateIndex
CREATE INDEX "enrollments_schoolId_academicYearId_status_idx" ON "enrollments"("schoolId", "academicYearId", "status");

-- CreateIndex
CREATE INDEX "extracurricular_members_studentId_academicYearId_idx" ON "extracurricular_members"("studentId", "academicYearId");

-- CreateIndex
CREATE INDEX "graduates_studentId_idx" ON "graduates"("studentId");

-- CreateIndex
CREATE INDEX "graduates_sklNumber_idx" ON "graduates"("sklNumber");

-- CreateIndex
CREATE INDEX "guardians_userId_schoolId_idx" ON "guardians"("userId", "schoolId");

-- CreateIndex
CREATE INDEX "notifications_schoolId_userId_createdAt_idx" ON "notifications"("schoolId", "userId", "createdAt");

-- CreateIndex
CREATE INDEX "report_card_extracurriculars_reportCardId_idx" ON "report_card_extracurriculars"("reportCardId");

-- CreateIndex
CREATE INDEX "report_cards_schoolId_status_idx" ON "report_cards"("schoolId", "status");

-- CreateIndex
CREATE INDEX "report_cards_schoolId_studentId_status_idx" ON "report_cards"("schoolId", "studentId", "status");

-- CreateIndex
CREATE INDEX "report_periods_schoolId_termId_idx" ON "report_periods"("schoolId", "termId");

-- CreateIndex
CREATE INDEX "student_guardians_guardianId_idx" ON "student_guardians"("guardianId");

-- CreateIndex
CREATE INDEX "student_transfers_letterNumber_idx" ON "student_transfers"("letterNumber");

-- CreateIndex
CREATE INDEX "student_transfers_schoolId_date_idx" ON "student_transfers"("schoolId", "date");

-- CreateIndex
CREATE INDEX "teaching_assignments_schoolId_academicYearId_staffId_idx" ON "teaching_assignments"("schoolId", "academicYearId", "staffId");

-- CreateIndex
CREATE INDEX "thread_participants_userId_idx" ON "thread_participants"("userId");
