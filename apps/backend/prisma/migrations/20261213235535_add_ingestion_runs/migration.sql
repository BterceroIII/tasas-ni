-- CreateEnum
CREATE TYPE "ingestion_source" AS ENUM ('BCN_SOAP', 'BCN_DAILY_PDF', 'LOCAL_PDF_FOLDER');

-- CreateEnum
CREATE TYPE "ingestion_status" AS ENUM ('RUNNING', 'SUCCESS', 'NO_PUBLICATION', 'BLOCKED', 'FAILED');

-- CreateTable
CREATE TABLE "ingestion_run" (
    "id" UUID NOT NULL,
    "source" "ingestion_source" NOT NULL,
    "status" "ingestion_status" NOT NULL DEFAULT 'RUNNING',
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finished_at" TIMESTAMP(3),
    "new_records" INTEGER NOT NULL DEFAULT 0,
    "error" VARCHAR(2000),

    CONSTRAINT "ingestion_run_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ingestion_run_started_at_idx" ON "ingestion_run"("started_at");
