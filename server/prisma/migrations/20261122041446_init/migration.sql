-- CreateTable
CREATE TABLE "countries" (
    "code" TEXT NOT NULL PRIMARY KEY,
    "code2" TEXT,
    "name" TEXT NOT NULL,
    "official_name" TEXT NOT NULL,
    "native_name" TEXT,
    "alt_spellings" TEXT NOT NULL DEFAULT '[]',
    "flag_emoji" TEXT,
    "flag_url" TEXT,
    "region" TEXT NOT NULL,
    "subregion" TEXT,
    "capital" TEXT,
    "capital_lat" REAL,
    "capital_lng" REAL,
    "population" INTEGER,
    "area_km2" REAL,
    "languages" TEXT NOT NULL DEFAULT '[]',
    "currencies" TEXT NOT NULL DEFAULT '[]',
    "borders" TEXT NOT NULL DEFAULT '[]',
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "wikipedia_summaries" (
    "country_code" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "extract" TEXT NOT NULL,
    "thumbnail_url" TEXT,
    "page_url" TEXT,
    "fetched_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "wikipedia_summaries_country_code_fkey" FOREIGN KEY ("country_code") REFERENCES "countries" ("code") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "world_bank_values" (
    "country_code" TEXT NOT NULL,
    "indicator" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "value" REAL,
    "fetched_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("country_code", "indicator", "year"),
    CONSTRAINT "world_bank_values_country_code_fkey" FOREIGN KEY ("country_code") REFERENCES "countries" ("code") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "sync_runs" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "source" TEXT NOT NULL,
    "started_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finished_at" DATETIME,
    "status" TEXT NOT NULL,
    "rows_updated" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT
);

-- CreateIndex
CREATE INDEX "countries_region_idx" ON "countries"("region");

-- CreateIndex
CREATE INDEX "countries_subregion_idx" ON "countries"("subregion");

-- CreateIndex
CREATE INDEX "sync_runs_source_status_idx" ON "sync_runs"("source", "status");
