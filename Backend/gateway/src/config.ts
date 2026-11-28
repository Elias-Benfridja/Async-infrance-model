import { exit } from "node:process";
import { z } from "zod"; 

const schema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.string().min(1),
  DB_POOL_MAX: z.coerce.number().int().positive().default(10),
  REDIS_URL: z.url(),
});

const result = schema.safeParse(process.env);

if(!result.success){
  for (const issue of result.error.issues){
    console.error(`${issue.path.join(".")}: ${issue.message}`);
  }
  exit(1);  
}

export const env = result.data;

