import type { RequestHandler } from "express";
import type { ErrorBody } from "./error-handler.js";
import { getRequestId } from "./request-id.js";

export const notFound: RequestHandler = (_req, res) => {
  const body: ErrorBody = {
    error: {
      code: "NOT_FOUND",
      message: "Route not found",
      requestId: getRequestId(res),
    },
  };
  res.status(404).json(body);
};