import { createHash, randomBytes } from "node:crypto";

export function generateApiKey(): string {
    return `ik_${randomBytes(32).toString('base64url')}`;
}

export function hashApiKey(key: string): Buffer {
    return createHash('sha256').update(key).digest();
}