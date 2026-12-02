-- CreateTable
CREATE TABLE "TimelineItem" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "year" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "TimelineItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TimelineItemTranslation" (
    "id" TEXT NOT NULL,
    "timelineItemId" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "title" TEXT,
    "subtitle" TEXT,
    "description" TEXT,

    CONSTRAINT "TimelineItemTranslation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TimelineItemTranslation_timelineItemId_locale_key" ON "TimelineItemTranslation"("timelineItemId", "locale");

-- AddForeignKey
ALTER TABLE "TimelineItemTranslation" ADD CONSTRAINT "TimelineItemTranslation_timelineItemId_fkey" FOREIGN KEY ("timelineItemId") REFERENCES "TimelineItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
