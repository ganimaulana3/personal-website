-- CreateTable
CREATE TABLE IF NOT EXISTS "TimelineCategory" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "showCertificate" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "TimelineCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "TimelineCategoryTranslation" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "label" TEXT NOT NULL,

    CONSTRAINT "TimelineCategoryTranslation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "TimelineCategory_slug_key" ON "TimelineCategory"("slug");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "TimelineCategoryTranslation_categoryId_locale_key" ON "TimelineCategoryTranslation"("categoryId", "locale");

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'TimelineCategoryTranslation_categoryId_fkey'
    ) THEN
        ALTER TABLE "TimelineCategoryTranslation"
        ADD CONSTRAINT "TimelineCategoryTranslation_categoryId_fkey"
        FOREIGN KEY ("categoryId") REFERENCES "TimelineCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- AlterTable
ALTER TABLE "TimelineItem" ADD COLUMN IF NOT EXISTS "categoryId" TEXT;

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'TimelineItem_categoryId_fkey'
    ) THEN
        ALTER TABLE "TimelineItem"
        ADD CONSTRAINT "TimelineItem_categoryId_fkey"
        FOREIGN KEY ("categoryId") REFERENCES "TimelineCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

-- Seed default categories
INSERT INTO "TimelineCategory" ("id", "slug", "icon", "sortOrder", "showCertificate")
VALUES
    ('tlcat-career', 'career', 'briefcase', 0, true),
    ('tlcat-education', 'education', 'graduation-cap', 1, false)
ON CONFLICT ("slug") DO NOTHING;

-- Seed default category translations
INSERT INTO "TimelineCategoryTranslation" ("id", "categoryId", "locale", "label")
VALUES
    ('tlcattr-career-id', 'tlcat-career', 'id', 'Karir'),
    ('tlcattr-career-en', 'tlcat-career', 'en', 'Career'),
    ('tlcattr-career-jp', 'tlcat-career', 'jp', 'キャリア'),
    ('tlcattr-education-id', 'tlcat-education', 'id', 'Pendidikan'),
    ('tlcattr-education-en', 'tlcat-education', 'en', 'Education'),
    ('tlcattr-education-jp', 'tlcat-education', 'jp', '学歴')
ON CONFLICT ("categoryId", "locale") DO NOTHING;

-- Backfill existing TimelineItem rows
UPDATE "TimelineItem" SET "categoryId" = 'tlcat-career' WHERE "type" = 'career' AND "categoryId" IS NULL;
UPDATE "TimelineItem" SET "categoryId" = 'tlcat-education' WHERE "type" = 'education' AND "categoryId" IS NULL;
