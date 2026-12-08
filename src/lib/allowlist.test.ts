import test from "node:test";
import assert from "node:assert/strict";
import { isEmailAllowed } from "./allowlist.ts";

test("allows a verified email on the list", () => {
  assert.equal(isEmailAllowed("friend@example.com", true, "friend@example.com"), true);
});
test("ignores case and whitespace in list and email", () => {
  assert.equal(isEmailAllowed(" Friend@Example.com ", true, " a@x.com ,  FRIEND@example.COM "), true);
});
test("refuses an unverified or unknown-verification email", () => {
  assert.equal(isEmailAllowed("friend@example.com", false, "friend@example.com"), false);
  assert.equal(isEmailAllowed("friend@example.com", undefined, "friend@example.com"), false);
  assert.equal(isEmailAllowed("friend@example.com", null, "friend@example.com"), false);
});
test("empty, blank or missing list lets nobody in", () => {
  for (const raw of [undefined, "", "   ", " , ,, "]) {
    assert.equal(isEmailAllowed("friend@example.com", true, raw), false);
  }
});
test("missing or empty email never matches, even with blank entries", () => {
  for (const email of [null, undefined, "", "   "]) {
    assert.equal(isEmailAllowed(email, true, "friend@example.com, ,"), false);
  }
});
test("an email not on the list is refused", () => {
  assert.equal(isEmailAllowed("other@example.com", true, "friend@example.com,a@x.com"), false);
});
test("no substring or prefix matching", () => {
  assert.equal(isEmailAllowed("end@example.com", true, "friend@example.com"), false);
  assert.equal(isEmailAllowed("friend@example.co", true, "friend@example.com"), false);
});
test("still matches with trailing commas and blank entries", () => {
  assert.equal(isEmailAllowed("friend@example.com", true, ",friend@example.com, ,,"), true);
});
