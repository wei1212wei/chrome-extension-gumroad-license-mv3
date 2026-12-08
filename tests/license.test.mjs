import test from "node:test";
import assert from "node:assert/strict";
import { verifyGumroadLicense, isProCached } from "../src/license.js";

function makeMemoryStorage() {
  const map = new Map();
  return {
    async set(obj) {
      for (const [k, v] of Object.entries(obj)) map.set(k, v);
    },
    async get(key) {
      return { [key]: map.get(key) };
    }
  };
}

test("unlocks Pro when second productId (Bundle) matches and caches state", async () => {
  const storage = makeMemoryStorage();
  const mockFetch = async (_url, opts) => {
    const pid = opts.body.get("product_id");
    if (pid === "BUNDLE_ID") {
      return {
        ok: true,
        async json() {
          return { success: true, purchase: { email: "dev@example.com", refunded: false, chargebacked: false } };
        }
      };
    }
    return { ok: false, async json() { return { success: false }; } };
  };

  const res = await verifyGumroadLicense("ABCD-1234-EFGH-5678", ["PRO_ID", "BUNDLE_ID"], {
    fetchImpl: mockFetch,
    storage
  });
  assert.equal(res.ok, true);
  assert.equal(res.productId, "BUNDLE_ID");

  const cached = await isProCached({ storage });
  assert.equal(cached.active, true);
  assert.equal(cached.needsReverify, false);
});

test("rejects refunded purchases cleanly", async () => {
  const storage = makeMemoryStorage();
  const mockFetch = async () => ({
    ok: true,
    async json() {
      return { success: true, purchase: { refunded: true, chargebacked: false } };
    }
  });

  const res = await verifyGumroadLicense("REFUND-KEY-9999", ["PRO_ID"], { fetchImpl: mockFetch, storage });
  assert.equal(res.ok, false);
});
