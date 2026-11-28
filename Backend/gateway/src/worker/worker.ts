import { Worker } from "bullmq";
import { Redis } from "ioredis";
import { env } from "../config.js";
import { logger } from "../shared/logger.js";
import { markJobRunning, markJobSucceeded } from "../db/repository.js";
import { PREDICTIONS_QUEUE } from "../queue/predictions.queue.js";

const connection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const worker = new Worker<{ jobId: string }>(
  PREDICTIONS_QUEUE,
  async (job) => {
    const { jobId } = job.data;

    if (!(await markJobRunning(jobId))) {
      logger.info("skip: job is not runnable", { jobId });
      return;
    }

    logger.info("start", { jobId });
    await sleep(500);
    await markJobSucceeded(jobId, { probability: Math.random(), fake: true });
    logger.info("done", { jobId });
  },
  { connection, concurrency: 1 },
);

worker.on("failed", (job, err) => logger.error("job failed", { jobId: job?.id, error: err.message }));
worker.on("error", (err) => logger.error("worker error", { error: err.message }));

async function shutdown(signal: string): Promise<void> {
  logger.warn("shutting down", { signal });
  setTimeout(() => {
    logger.error("shutdown timed out, forcing exit", {});
    process.exit(1);
  }, 10_000).unref();
  await worker.close();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));