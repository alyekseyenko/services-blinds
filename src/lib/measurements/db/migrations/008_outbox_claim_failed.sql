ALTER TABLE measurements_outbox
  ADD COLUMN IF NOT EXISTS failed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS claimed_at TIMESTAMPTZ;

DROP INDEX IF EXISTS measurements_outbox_pending_idx;

CREATE INDEX IF NOT EXISTS measurements_outbox_pending_idx
  ON measurements_outbox (created_at)
  WHERE processed_at IS NULL AND failed_at IS NULL;

CREATE INDEX IF NOT EXISTS measurements_outbox_failed_idx
  ON measurements_outbox (failed_at)
  WHERE failed_at IS NOT NULL;