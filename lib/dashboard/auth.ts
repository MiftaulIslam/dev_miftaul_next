import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

import {
  createSession,
  DASHBOARD_COOKIE,
  isValidSession,
  SESSION_SECONDS,
} from "@/lib/dashboard/session-cookie";

export { DASHBOARD_COOKIE };

function hashValue(value: string) {
  return createHash("sha256").update(value).digest();
}

export function verifyDashboardPassword(inputPassword: string) {
  const expected = process.env.DASHBOARD_PASSWORD;
  if (!expected) {
    console.error("DASHBOARD_PASSWORD is not set, so dashboard login is disabled.");
    return false;
  }
  return timingSafeEqual(hashValue(inputPassword), hashValue(expected));
}

export async function isDashboardAuthenticated() {
  const cookieStore = await cookies();
  return isValidSession(cookieStore.get(DASHBOARD_COOKIE)?.value);
}

/** Call only after `verifyDashboardPassword` has passed. */
export function createDashboardCookie(password: string) {
  return {
    name: DASHBOARD_COOKIE,
    value: createSession(password),
    httpOnly: true,
    path: "/",
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_SECONDS,
  };
}
