-- AlterTable
ALTER TABLE "ProjectFeature" ADD COLUMN "category" TEXT NOT NULL DEFAULT 'frontend';

-- CreateTable
CREATE TABLE "ProjectFeatureImage" (
    "id" TEXT NOT NULL,
    "featureId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT,
    "showInGallery" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectFeatureImage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProjectFeatureImage_featureId_idx" ON "ProjectFeatureImage"("featureId");

-- AddForeignKey
ALTER TABLE "ProjectFeatureImage" ADD CONSTRAINT "ProjectFeatureImage_featureId_fkey" FOREIGN KEY ("featureId") REFERENCES "ProjectFeature"("id") ON DELETE CASCADE ON UPDATE CASCADE;
