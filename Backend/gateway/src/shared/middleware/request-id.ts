import type { Request, Response, NextFunction } from 'express';
import  { randomUUID } from 'node:crypto';

export function requestId(req: Request, res: Response, next: NextFunction){
    const VALID_ID = /^[A-Za-z0-9-]{1,64}$/;
    const incoming = req.get('x-request-id');
    const id = incoming && VALID_ID.test(incoming) ? incoming : randomUUID();
    res.setHeader('x-request-id', id);
    res.locals.requestId = id;
    next(); // Move to the next middleware
}

export function getRequestId(res: Response): string {
  const value: unknown = res.locals.requestId;
  return typeof value === "string" ? value : "unknown";
}