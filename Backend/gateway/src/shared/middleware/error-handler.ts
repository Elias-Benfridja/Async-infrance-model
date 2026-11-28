import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { logger } from "../logger.js";
import { getRequestId } from "./request-id.js";

type ErrorDetail = { path: string; message: string };

export type ErrorBody = {
    error: {
        code: string;
        message: string;
        requestId: string;
        details?: ErrorDetail[];
    };
};

function isInvalidJson(err: unknown): boolean {
    return (
        typeof err === "object" &&
        err !== null && 
        "type" in  err &&
        err.type === "entity.parse.failed"
    );
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
    if (res.headersSent) {
        next(err);
        return;
    }

    const requestId = getRequestId(res);

    if (err instanceof ZodError) {
        const body: ErrorBody = {
            error: {
                code: "VALIDATION_ERROR",
                message: "Request validation failed",
                requestId,
                details: err.issues.map((issue) => ({
                    path: issue.path.map(String).join("."),
                    message: issue.message,
                })),
            },
        };
        res.status(400).json(body);
        return;
    }

    if (isInvalidJson(err)) {
        const body: ErrorBody = {
            error: {
                code: "INVALID_JSON",
                message: "Request body is not valid JSON",
                requestId,
            },
        };
        res.status(400).json(body);
        return;
    }

    logger.error("unhandled error", {
        requestId,
        error: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
    });
    
    const body: ErrorBody = {
        error: {
            code: "INTERNAL_ERROR",
            message: "Something went wrong",
            requestId,
        },
    };
    res.status(500).json(body);
};