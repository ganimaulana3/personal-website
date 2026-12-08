-- CreateTable
CREATE TABLE "ProjectFeatureCategory" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "ProjectFeatureCategory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProjectFeatureCategory_slug_key" ON "ProjectFeatureCategory"("slug");

-- CreateIndex
CREATE INDEX "ProjectFeatureCategory_sortOrder_idx" ON "ProjectFeatureCategory"("sortOrder");

-- AlterTable
ALTER TABLE "ProjectFeature" ADD COLUMN "categoryId" TEXT;

-- Seed default categories (dipetakan dari kolom `category` lama)
INSERT INTO "ProjectFeatureCategory" ("id", "slug", "label", "sortOrder", "isActive")
VALUES
    ('featcat-frontend', 'frontend', 'Frontend', 0, true),
    ('featcat-admin', 'admin', 'Admin', 1, true);

-- Backfill: "admin" -> featcat-admin, sisanya -> featcat-frontend
UPDATE "ProjectFeature" SET "categoryId" = 'featcat-admin' WHERE "category" = 'admin';
UPDATE "ProjectFeature" SET "categoryId" = 'featcat-frontend' WHERE "categoryId" IS NULL;

-- DropColumn
ALTER TABLE "ProjectFeature" DROP COLUMN "category";

-- CreateIndex
CREATE INDEX "ProjectFeature_categoryId_idx" ON "ProjectFeature"("categoryId");

-- AddForeignKey
ALTER TABLE "ProjectFeature" ADD CONSTRAINT "ProjectFeature_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ProjectFeatureCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;
