CREATE INDEX IF NOT EXISTS "Life_published_journal_gin"
ON "Life" USING GIN ("journal" jsonb_path_ops)
WHERE "published" = true;
