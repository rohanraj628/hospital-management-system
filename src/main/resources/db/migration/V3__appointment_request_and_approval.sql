-- Allow appointment requests without selecting a slot upfront.
-- In approval flow, doctor assigns slotId which finalizes date/time.

ALTER TABLE appointments ALTER COLUMN slot_id BIGINT;

ALTER TABLE appointments ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP;

