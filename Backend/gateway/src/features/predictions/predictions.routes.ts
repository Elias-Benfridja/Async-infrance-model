import { Router } from "express";
import type { Response } from "express";
import { z } from "zod";
import { getJobForKey, insertJob } from "../../db/repository.js";
import type { JobRow } from "../../db/repository.js";
import { getApiKeyId, requireApiKey } from "../../shared/middleware/require-api-key.js";
import { getRequestId } from "../../shared/middleware/request-id.js";
import { predictionRequestSchema } from "../prediction.schema.js";
import { enqueuePrediction } from "../../queue/predictions.queue.js";


export const predictionsRouter = Router();

const idSchema = z.uuid();

function toPublicJob(job: JobRow) {
  return {
    id: job.id,
    status: job.status,
    result: job.result,
    error: job.error,
    modelVersion: job.modelVersion,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
}

function notFound(res: Response): void {
  res.status(404).json({
    error: { code: "NOT_FOUND", message: "Prediction not found", requestId: getRequestId(res) },
  });
}

predictionsRouter.post("/v1/predictions", requireApiKey, async (req, res, next) => {
  try{
    const input = predictionRequestSchema.parse(req.body);
    const job = await insertJob(getApiKeyId(res), input);
    await enqueuePrediction(job.id); 
    res.setHeader("location", `/v1/predictions/${job.id}`);
    res.status(202).json({ id: job.id, status: job.status });
  } catch(err){
    next(err);
  }

});

predictionsRouter.get("/v1/prediction/:id", requireApiKey, async (req, res, next) => {
  try {
    const id = idSchema.safeParse(req.params.id);
    const job = id.success ? await getJobForKey(id.data, getApiKeyId(res)) : null;
    if (!job){
      notFound(res);
      return;
    }
    res.json(toPublicJob(job));
  } catch(err) {
    next(err);
  }
});