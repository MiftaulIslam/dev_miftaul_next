import { createHmac, timingSafeEqual } from "node:crypto";

export const DASHBOARD_COOKIE = "dashboard_session";
export const SESSION_SECONDS = 60 * 60 * 24 * 7;

// Keyed by the password, so changing DASHBOARD_PASSWORD also ends every session.
function sign(expires: string, password: string) {
  return createHmac("sha256", password).update(`${DASHBOARD_COOKIE}:${expires}`).digest("hex");
}

/** Returns `<expiry ms>.<signature>`. */
export function createSession(password: string, now = Date.now()) {
  const expires = String(now + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires, password)}`;
}

/** False when the password is not configured: no password means no access. */
export function isValidSession(
  token: string | undefined,
  password = process.env.DASHBOARD_PASSWORD,
  now = Date.now(),
) {
  if (!token || !password) return false;
  const [expires, signature = ""] = token.split(".");
  const given = Buffer.from(signature);
  const expected = Buffer.from(sign(expires, password));
  return given.length === expected.length && timingSafeEqual(given, expected) && Number(expires) > now;
}
