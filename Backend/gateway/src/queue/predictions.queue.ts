import { Queue } from "bullmq";
import { Redis } from "ioredis";
import { env } from "../config.js";

export const PREDICTIONS_QUEUE = "predictions";

const connection = new Redis(env.REDIS_URL, { enableOfflineQueue: false });

export const predictionsQueue = new Queue(PREDICTIONS_QUEUE, {
    connection,
    defaultJobOptions: {
        removeOnComplete: { age: 3600, count: 1000 }
    },
});

export async function enqueuePrediction(jobId: string): Promise<void> {
  await predictionsQueue.add("predict", { jobId }, { jobId });
};