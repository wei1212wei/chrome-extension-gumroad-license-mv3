/**
 * Zero-backend Gumroad License Verifier for Chrome Extensions (Manifest V3)
 * - Supports multiple Gumroad product_ids (Pro, Team Pack, All-Tools Bundle)
 * - Rejects refunded, disputed, or chargebacked purchases
 * - Caches verified state in chrome.storage.local with configurable offline grace period
 */

const GUMROAD_VERIFY_URL = "https://api.gumroad.com/v2/licenses/verify";
const DEFAULT_STORAGE_KEY = "gumroad_pro_license_v1";
const DEFAULT_REVERIFY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export async function verifyGumroadLicense(
  licenseKey,
  productIds,
  { fetchImpl = globalThis.fetch, storage = globalThis.chrome?.storage?.local, incrementUses = true, storageKey = DEFAULT_STORAGE_KEY } = {}
) {
  const key = String(licenseKey || "").trim();
  if (!key || key.length < 8) {
    return { ok: false, error: "Please enter a valid license key." };
  }
  if (!Array.isArray(productIds) || productIds.length === 0) {
    return { ok: false, error: "No productIds configured." };
  }

  for (const productId of productIds) {
    const body = new URLSearchParams({
      product_id: productId,
      license_key: key,
      increment_uses_count: incrementUses ? "true" : "false"
    });

    const res = await fetchImpl(GUMROAD_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body
    });

    if (!res.ok) continue;
    const data = await res.json();

    if (data?.success && !data.purchase?.refunded && !data.purchase?.chargebacked && !data.purchase?.disputed) {
      const record = {
        proActive: true,
        licenseKey: key,
        productId,
        email: data.purchase?.email || "",
        verifiedAt: Date.now()
      };
      if (storage?.set) {
        await storage.set({ [storageKey]: record });
      }
      return { ok: true, ...record };
    }
  }

  return { ok: false, error: "Invalid, refunded, or unmatched license key." };
}

export async function isProCached(
  { storage = globalThis.chrome?.storage?.local, storageKey = DEFAULT_STORAGE_KEY, maxAgeMs = DEFAULT_REVERIFY_MS } = {}
) {
  if (!storage?.get) return { active: false, needsReverify: false };
  const result = await storage.get(storageKey);
  const record = result?.[storageKey];
  if (!record?.proActive || !record?.licenseKey) {
    return { active: false, needsReverify: false };
  }
  const age = Date.now() - (record.verifiedAt || 0);
  return {
    active: true,
    needsReverify: age > maxAgeMs,
    record
  };
}
