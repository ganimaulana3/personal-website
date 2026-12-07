-- CreateTable
CREATE TABLE "ChatDraft" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "step" TEXT NOT NULL DEFAULT 'name',
    "name" TEXT,
    "contact" TEXT,
    "message" TEXT,
    "locale" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChatDraft_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChatSubmission" (
    "id" TEXT NOT NULL,
    "draftId" TEXT,
    "name" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "locale" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChatSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ChatDraft_sessionId_key" ON "ChatDraft"("sessionId");

-- CreateIndex
CREATE INDEX "ChatDraft_expiresAt_idx" ON "ChatDraft"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "ChatSubmission_draftId_key" ON "ChatSubmission"("draftId");

-- AddForeignKey
ALTER TABLE "ChatSubmission" ADD CONSTRAINT "ChatSubmission_draftId_fkey" FOREIGN KEY ("draftId") REFERENCES "ChatDraft"("id") ON DELETE SET NULL ON UPDATE CASCADE;
