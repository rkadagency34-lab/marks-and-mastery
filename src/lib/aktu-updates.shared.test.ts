import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isNoticeNew } from "@/lib/aktu-updates.shared";

describe("AKTU notice recency", () => {
  it("marks notices from the last seven days as new, but not older or future notices", () => {
    const now = new Date("2026-01-17T00:00:00.000Z");

    assert.equal(isNoticeNew("2026-01-10", now), true);
    assert.equal(isNoticeNew("2026-01-09", now), false);
    assert.equal(isNoticeNew("2026-01-18", now), false);
    assert.equal(isNoticeNew(null, now), false);
  });
});