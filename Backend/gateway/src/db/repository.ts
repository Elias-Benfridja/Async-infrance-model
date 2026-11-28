import { pool } from "./pool.js";

export type JobStatus = "queued" | "running" | "succeeded" | "failed";

export type JobRow = {
  id: string;
  apiKeyId: string;
  status: JobStatus;
  input: unknown;
  result: unknown;
  error: string | null;
  modelVersion: string | null;
  attempts: number;
  createdAt: Date;
  updatedAt: Date;
};

const JOB_COLUMNS = `
  id,
  api_key_id AS "apiKeyId",
  status,
  input,
  result,
  error,
  model_version AS "modelVersion",
  attempts,
  created_at AS "createdAt",
  updated_at AS "updatedAt"`;

export async function insertJob(
  apiKeyId: string,
  input: unknown,
): Promise<JobRow> {
  const { rows } = await pool.query<JobRow>(
    `INSERT INTO jobs (api_key_id, input)
        VALUES ($1, $2)
        RETURNING ${JOB_COLUMNS}`,
    [apiKeyId, JSON.stringify(input)],
  );
  const row = rows[0];
  if (!row) {
    throw new Error("insertJob: INSERT ... RETURNING returned no row");
  }
  return row;
}

export async function getJobForKey(
  id: string,
  apiKeyId: string,
): Promise<JobRow | null> {
  const { rows } = await pool.query<JobRow>(
    `SELECT ${JOB_COLUMNS}
        FROM jobs 
        WHERE id = $1 AND api_key_id = $2`,
    [id, apiKeyId],
  );
  return rows[0] ?? null;
}

export async function insertApiKey(name: string, keyHash: Buffer): Promise<string> {
  const { rows } = await pool.query<{ id: string }>(
    `INSERT INTO api_keys (name, key_hash) VALUES ($1, $2) RETURNING id`,
    [name, keyHash],
  );
  const row = rows[0];
  if (!row){
    throw new Error('insertApiKey: INSERT ... RETURNING returned no row')
  }
  return row.id;
}

export async function findActiveKeyIdByHash(keyHash: Buffer): Promise<string | null> {
  const { rows } = await pool.query<{ id: string }>(
    `SELECT id FROM api_keys WHERE key_hash = $1`,
    [keyHash],
  );
  return rows[0]?.id ?? null;
}

export async function markJobRunning(id: string): Promise<boolean>{
  const { rowCount } = await pool.query(`
    UPDATE jobs
    SET status = 'running', attempts = attempts + 1, updated_at = now()
    WHERE id = $1 AND status IN ('queued', 'running')`, [id]);
  return rowCount === 1;
}

export async function markJobSucceeded(id: string, result: unknown): Promise<boolean>{
  const { rowCount } = await pool.query(`
    UPDATE jobs
    SET status = 'succeeded', result = $1, updated_at = now()
    WHERE id = $2 AND status = 'running'
    `, [JSON.stringify(result), id]);
  return rowCount === 1;
}

export async function markJobFailed(id: string, error: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    `UPDATE jobs
    SET status = 'failed', error = $2, updated_at = now()
    WHERE id = $1 AND status = 'running'`,
    [id, error]
  );
  return rowCount === 1;
}