-- CreateEnum
CREATE TYPE "document_source" AS ENUM ('BCN_SOAP', 'BCN_DAILY_PDF');

-- CreateTable
CREATE TABLE "document" (
    "id" UUID NOT NULL,
    "source" "document_source" NOT NULL,
    "logical_key" VARCHAR(100) NOT NULL,
    "version" INTEGER NOT NULL,
    "url" VARCHAR(2048) NOT NULL,
    "sha256" VARCHAR(64) NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "content_type" VARCHAR(100) NOT NULL,
    "storage_path" VARCHAR(2048) NOT NULL,
    "downloaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "document_logical_key_version_key" ON "document"("logical_key", "version");
