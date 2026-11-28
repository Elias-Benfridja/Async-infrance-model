import type { NextFunction, Request, Response } from "express";
import { findActiveKeyIdByHash } from '../../db/repository.js';
import { hashApiKey } from "../../features/auth/api-key.js";
import { getRequestId } from "./request-id.js";

const BEARER = /^Bearer (ik_[A-Za-z0-9_-]{43})$/;

function unauthorized(res: Response): void {
    res.setHeader('WWW-Authenticate', 'Bearer');
    res.status(401).json({
        error: {
            code: 'UNAUTHORIZED',
            message: 'Missing or invalid API key',
            requestId: getRequestId(res),
        },
    });
}

export async function requireApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    const key = BEARER.exec(req.header('authorization') ?? '')?.[1];
    if (!key) {
        unauthorized(res);
        return;
    }
    try {
        const apiKeyId = await findActiveKeyIdByHash(hashApiKey(key));
        if (!apiKeyId){
            unauthorized(res);
            return;
        }
        res.locals.apiKeyId = apiKeyId;
        next();
    } catch (err){
        next(err);
    }
};

export function getApiKeyId(res: Response): string {
    const id: unknown = res.locals.apiKeyId;
    if (typeof id !== 'string') {
        throw new Error('getApiKeyId called on a route without requireApiKey')
    }
    return id;
};