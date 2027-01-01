// Run: node --test lib/dashboard/session-cookie.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import { createSession, isValidSession, SESSION_SECONDS } from "./session-cookie.ts";

test("only an unexpired token signed with the current password is valid", () => {
  const token = createSession("pw", 1000);
  const [expires, signature] = token.split(".");

  assert.equal(isValidSession(token, "pw", 1000), true);
  assert.equal(isValidSession(token, "pw", 1000 + SESSION_SECONDS * 1000), false);
  assert.equal(isValidSession(token, "changed", 1000), false);
  assert.equal(isValidSession(token, "", 1000), false);
  assert.equal(isValidSession(`${Number(expires) + 1}.${signature}`, "pw", 1000), false);
  for (const bad of [undefined, "", "ok", expires, `${expires}.`]) {
    assert.equal(isValidSession(bad, "pw", 1000), false);
  }
});
