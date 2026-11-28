import pg from "pg";
import { env } from "../config.js";
import { logger } from "../shared/logger.js";

export const pool = new pg.Pool({
    connectionString: env.DATABASE_URL,
    max: env.DB_POOL_MAX,
    connectionTimeoutMillis: 5000
});

pool.on ('error', (err) => {
    logger.error('db_pool_idle_client_error', { message: err.message })
});

export async function closePool(): Promise<void> {
    await pool.end();
};