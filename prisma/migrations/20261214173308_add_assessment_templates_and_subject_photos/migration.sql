-- AlterTable
ALTER TABLE "assessments" ADD COLUMN     "templateId" UUID;

-- CreateTable
CREATE TABLE "assessment_templates" (
    "id" UUID NOT NULL,
    "schoolId" UUID NOT NULL,
    "academicYearId" UUID NOT NULL,
    "gradeLevelId" UUID NOT NULL,
    "subjectId" UUID NOT NULL,
    "termId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "purpose" "AssessmentPurpose" NOT NULL DEFAULT 'SUMMATIVE',
    "domain" "ObjectiveDomain" NOT NULL DEFAULT 'GENERAL',
    "componentKey" TEXT,
    "technique" "AssessmentTechnique" NOT NULL DEFAULT 'WRITTEN_TEST',
    "defaultDate" DATE NOT NULL,
    "maxScore" DECIMAL(6,2) NOT NULL DEFAULT 100,
    "weight" DECIMAL(5,2) NOT NULL DEFAULT 1,
    "description" TEXT,
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    "createdById" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "assessment_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assessment_template_objectives" (
    "templateId" UUID NOT NULL,
    "learningObjectiveId" UUID NOT NULL,

    CONSTRAINT "assessment_template_objectives_pkey" PRIMARY KEY ("templateId","learningObjectiveId")
);

-- CreateTable
CREATE TABLE "subject_documentation_photos" (
    "id" UUID NOT NULL,
    "schoolId" UUID NOT NULL,
    "teachingAssignmentId" UUID NOT NULL,
    "termId" UUID NOT NULL,
    "studentId" UUID NOT NULL,
    "fileId" UUID NOT NULL,
    "caption" TEXT,
    "takenAt" DATE,
    "order" INTEGER NOT NULL DEFAULT 0,
    "showInReport" BOOLEAN NOT NULL DEFAULT true,
    "uploadedById" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subject_documentation_photos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "assessment_templates_schoolId_academicYearId_gradeLevelId_s_idx" ON "assessment_templates"("schoolId", "academicYearId", "gradeLevelId", "subjectId", "termId");

-- CreateIndex
CREATE INDEX "subject_documentation_photos_teachingAssignmentId_termId_st_idx" ON "subject_documentation_photos"("teachingAssignmentId", "termId", "studentId", "showInReport", "order");

-- CreateIndex
CREATE INDEX "subject_documentation_photos_schoolId_studentId_termId_idx" ON "subject_documentation_photos"("schoolId", "studentId", "termId");

-- CreateIndex
CREATE INDEX "assessments_templateId_teachingAssignmentId_idx" ON "assessments"("templateId", "teachingAssignmentId");

-- AddForeignKey
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "assessment_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessment_templates" ADD CONSTRAINT "assessment_templates_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "schools"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessment_templates" ADD CONSTRAINT "assessment_templates_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "academic_years"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessment_templates" ADD CONSTRAINT "assessment_templates_gradeLevelId_fkey" FOREIGN KEY ("gradeLevelId") REFERENCES "grade_levels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessment_templates" ADD CONSTRAINT "assessment_templates_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessment_templates" ADD CONSTRAINT "assessment_templates_termId_fkey" FOREIGN KEY ("termId") REFERENCES "terms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessment_templates" ADD CONSTRAINT "assessment_templates_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessment_template_objectives" ADD CONSTRAINT "assessment_template_objectives_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "assessment_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assessment_template_objectives" ADD CONSTRAINT "assessment_template_objectives_learningObjectiveId_fkey" FOREIGN KEY ("learningObjectiveId") REFERENCES "learning_objectives"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_documentation_photos" ADD CONSTRAINT "subject_documentation_photos_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "schools"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_documentation_photos" ADD CONSTRAINT "subject_documentation_photos_teachingAssignmentId_fkey" FOREIGN KEY ("teachingAssignmentId") REFERENCES "teaching_assignments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_documentation_photos" ADD CONSTRAINT "subject_documentation_photos_termId_fkey" FOREIGN KEY ("termId") REFERENCES "terms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_documentation_photos" ADD CONSTRAINT "subject_documentation_photos_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_documentation_photos" ADD CONSTRAINT "subject_documentation_photos_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "files"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_documentation_photos" ADD CONSTRAINT "subject_documentation_photos_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
