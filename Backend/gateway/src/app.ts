import  express  from "express";
import { env } from "./config.js";
import { healthRouter } from "./features/health/health.routes.js";
import { requestId } from "./shared/middleware/request-id.js";
import { requestLogger } from "./shared/middleware/request-logger.js";
import { errorHandler } from "./shared/middleware/error-handler.js";
import { predictionsRouter } from "./features/predictions/predictions.routes.js";
import { experimentsRouter } from "./experiments/experiments.routes.js";
import { notFound } from "./shared/middleware/not-found.js";

const app = express();

app.use(requestId);

app.use(requestLogger);

app.use(express.json());

app.disable("x-powered-by")

app.use('/', healthRouter);

app.use('/', predictionsRouter)

if (env.NODE_ENV === "development") {
  app.use(experimentsRouter);
};

app.use(notFound);

app.use(errorHandler);

export { app };