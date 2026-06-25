CREATE TABLE "ProductSource" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "lastFetchedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductSource_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Review" (
    "id" TEXT NOT NULL,
    "productSourceId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "productUrl" TEXT NOT NULL,
    "externalId" TEXT,
    "dedupeKey" TEXT NOT NULL,
    "rating" DOUBLE PRECISION NOT NULL,
    "title" TEXT,
    "body" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "reviewDate" TIMESTAMP(3) NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "IngestionRun" (
    "id" TEXT NOT NULL,
    "productSourceId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "fetchedCount" INTEGER NOT NULL DEFAULT 0,
    "insertedCount" INTEGER NOT NULL DEFAULT 0,
    "duplicateCount" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "IngestionRun_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProductSource_url_key" ON "ProductSource"("url");
CREATE UNIQUE INDEX "Review_dedupeKey_key" ON "Review"("dedupeKey");
CREATE INDEX "Review_reviewDate_fetchedAt_idx" ON "Review"("reviewDate", "fetchedAt");
CREATE INDEX "Review_source_productUrl_idx" ON "Review"("source", "productUrl");
CREATE INDEX "IngestionRun_startedAt_idx" ON "IngestionRun"("startedAt");

ALTER TABLE "Review"
ADD CONSTRAINT "Review_productSourceId_fkey"
FOREIGN KEY ("productSourceId") REFERENCES "ProductSource"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "IngestionRun"
ADD CONSTRAINT "IngestionRun_productSourceId_fkey"
FOREIGN KEY ("productSourceId") REFERENCES "ProductSource"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
