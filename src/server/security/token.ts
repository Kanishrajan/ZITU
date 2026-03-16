import "server-only";
import crypto from "node:crypto";

export function sha256Base64Url(value: string) {
  const hash = crypto.createHash("sha256").update(value).digest("base64url");
  return hash;
}

export function randomId(prefix: string) {
  return `${prefix}_${crypto.randomBytes(16).toString("hex")}`;
}

