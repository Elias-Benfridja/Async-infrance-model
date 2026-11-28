-- Up Migration
CREATE INDEX jobs_api_key_id_created_at_idx ON jobs (api_key_id, created_at DESC);

-- Down Migration
DROP INDEX jobs_api_key_id_created_at_idx;