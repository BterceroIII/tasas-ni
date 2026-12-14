-- CreateEnum
CREATE TYPE "series_category" AS ENUM ('OFFICIAL_RATE', 'FOREIGN_CURRENCY');

-- CreateEnum
CREATE TYPE "series_frequency" AS ENUM ('DAILY');

-- CreateTable
CREATE TABLE "series" (
    "id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "unit" VARCHAR(50) NOT NULL,
    "frequency" "series_frequency" NOT NULL,
    "category" "series_category" NOT NULL,

    CONSTRAINT "series_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "observation" (
    "id" UUID NOT NULL,
    "series_id" UUID NOT NULL,
    "document_id" UUID NOT NULL,
    "period" DATE NOT NULL,
    "value" DECIMAL(18,4) NOT NULL,
    "revision" INTEGER NOT NULL,
    "page" INTEGER,
    "table_ref" VARCHAR(50),

    CONSTRAINT "observation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "series_code_key" ON "series"("code");

-- CreateIndex
CREATE UNIQUE INDEX "observation_series_id_period_revision_key" ON "observation"("series_id", "period", "revision");

-- AddForeignKey
ALTER TABLE "observation" ADD CONSTRAINT "observation_series_id_fkey" FOREIGN KEY ("series_id") REFERENCES "series"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation" ADD CONSTRAINT "observation_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "document"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
