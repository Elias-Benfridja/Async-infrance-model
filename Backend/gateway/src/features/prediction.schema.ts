import { z } from "zod";

const dayLogSchema = z.object({
    sleep: z.number().min(0).max(24),
    stress: z.number().min(0).max(10),
    medication: z.boolean(),
    seizure: z.boolean(),
}).strict();

export const predictionRequestSchema = z.object({
    usual_sleep_duration: z.number().min(0).max(24),
    days: z.array(dayLogSchema).min(5, "at least 5 days of history are required").max(366, "at most 366 days allowed"),  
}).strict();

export type DayLog = z.infer<typeof dayLogSchema>;
export type PredictionRequest = z.infer<typeof predictionRequestSchema>