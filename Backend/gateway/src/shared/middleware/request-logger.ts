import type { Request, Response, NextFunction } from "express";
import { logger } from "../logger.js";
import { getRequestId } from "./request-id.js";

export function requestLogger(req: Request, res: Response, next: NextFunction): void{
    const start = process.hrtime.bigint();
    const method = req.method;
    const path = req.originalUrl.split("?")[0]

    res.on("finish", () => {
        const durationMs = Number(process.hrtime.bigint() - start) / 1e6;

        const fields = {
            requestId: getRequestId(res),
            method,
            path,
            status: res.statusCode,
            durationMs: Math.round(durationMs * 100) / 100
        };

         if (res.statusCode >= 500) {
        logger.error("request completed", fields);
        } else if (res.statusCode >= 400) {
        logger.warn("request completed", fields);
        } else {
        logger.info("request completed", fields);
        }
    });

    next();
}