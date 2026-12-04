import "server-only";
import {
  isMeasurementsDbConfigured,
  measurementsQuery,
  withMeasurementsTransaction,
} from "../db/client";
import { OUTBOX_MAX_ATTEMPTS } from "@/lib/measurements/outboxBackoff";
export type PendingOutboxRow = {
  id: string;
  sheet_id: string;
  event_type: string;
  payload: Record<string, unknown>;
  client_request_id: string | null;
  attempt_count?: number;
};

const CLAIM_STALE_MINUTES = 10;

export async function fetchPendingOutboxEvents(limit = 20): Promise<PendingOutboxRow[]> {
  if (!isMeasurementsDbConfigured()) return [];

  return withMeasurementsTransaction(async (client) => {
    const res = await client.query<PendingOutboxRow>(
      `WITH picked AS (
         SELECT id
         FROM measurements_outbox
         WHERE processed_at IS NULL
           AND failed_at IS NULL
           AND (next_attempt_at IS NULL OR next_attempt_at <= NOW())
           AND (
             claimed_at IS NULL
             OR claimed_at < NOW() - INTERVAL '${CLAIM_STALE_MINUTES} minutes'
           )
         ORDER BY created_at ASC
         LIMIT $1
         FOR UPDATE SKIP LOCKED
       )
       UPDATE measurements_outbox o
       SET claimed_at = NOW()
       FROM picked
       WHERE o.id = picked.id
       RETURNING o.id, o.sheet_id, o.event_type, o.payload, o.client_request_id, o.attempt_count`,
      [limit]
    );
    return res.rows;
  });
}

export async function markOutboxProcessed(id: string): Promise<void> {
  await measurementsQuery(
    `UPDATE measurements_outbox SET
       processed_at = NOW(),
       last_error = NULL,
       attempt_count = 0,
       next_attempt_at = NULL,
       claimed_at = NULL,
       failed_at = NULL
     WHERE id = $1`,
    [id]
  );
}

export async function markOutboxFailed(id: string, error: string): Promise<void> {
  const truncated = error.slice(0, 2000);
  await measurementsQuery(
    `UPDATE measurements_outbox SET
        attempt_count = attempt_count + 1,
        last_error = $2,
        claimed_at = NULL,
        failed_at = CASE WHEN attempt_count + 1 >= ${OUTBOX_MAX_ATTEMPTS} THEN NOW() ELSE NULL END,
        processed_at = NULL,
        next_attempt_at = CASE
          WHEN attempt_count + 1 >= ${OUTBOX_MAX_ATTEMPTS} THEN NULL
          ELSE NOW() + (
            CASE (attempt_count + 1)
              WHEN 1 THEN INTERVAL '1 minute'
              WHEN 2 THEN INTERVAL '5 minutes'
              WHEN 3 THEN INTERVAL '15 minutes'
              ELSE INTERVAL '1 hour'
            END
          )
        END
      WHERE id = $1`,
    [id, truncated]
  );
}