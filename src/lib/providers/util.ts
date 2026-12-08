import { createHash, randomBytes, randomUUID } from "crypto";

export const newId = () => randomUUID();
export const newToken = () => randomBytes(24).toString("base64url");
export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
export const normalizeEmail = (email: string) => email.trim().toLowerCase();
