-- Up Migration
CREATE TABLE api_keys (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  key_hash    bytea NOT NULL UNIQUE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  revoked_at  timestamptz
);

CREATE TABLE jobs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    api_key_id uuid NOT NULL REFERENCES api_keys (id),
    status text NOT NULL DEFAULT 'queued',
    input jsonb NOT NULL,
    result jsonb,
    error text,
    model_version text,
    attempts integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT jobs_status_valid
        CHECK (status IN ('queued', 'running', 'succeeded', 'failed')),
    CONSTRAINT jobs_attempts_non_negative CHECK (attempts >= 0),
    CONSTRAINT jobs_result_only_if_succeeded
        CHECK (result IS NULL OR status = 'succeeded'),
    CONSTRAINT jobs_error_only_if_failed
        CHECK (error IS NULL OR status = 'failed')
);

-- Down Migration
DROP TABLE jobs;
DROP TABLE api_keys;