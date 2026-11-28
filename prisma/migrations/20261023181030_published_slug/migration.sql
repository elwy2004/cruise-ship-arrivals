-- AlterTable
ALTER TABLE "Entry" ADD COLUMN     "publishedSlug" TEXT;

-- CreateIndex
CREATE INDEX "Entry_type_publishedSlug_idx" ON "Entry"("type", "publishedSlug");
