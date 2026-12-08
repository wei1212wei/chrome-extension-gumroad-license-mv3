# chrome-extension-gumroad-license-mv3

Minimal, zero-dependency, **$0/month server cost** Gumroad license key verification for Chrome Extensions (Manifest V3).

Supports **single-user Pro**, **5-seat Team packs**, and **All-Tools Bundles** from one license input box, plus offline grace caching in `chrome.storage.local`.

## Why Zero-Backend?

You don't need Stripe webhooks, Firebase, or a paid backend server just to sell a `$19–$49` one-time Chrome extension. Gumroad acts as Merchant of Record (global VAT/sales tax included) and provides a direct `POST /v2/licenses/verify` endpoint that works cleanly inside Manifest V3.

## 1. Add Minimal Permission in `manifest.json`

```json
{
  "manifest_version": 3,
  "permissions": ["storage"],
  "host_permissions": ["https://api.gumroad.com/*"]
}
```

## 2. Verify a License Key (`src/license.js`)

```js
import { verifyGumroadLicense, isProCached } from "./src/license.js";

const PRODUCT_IDS = [
  "YOUR_PRO_PRODUCT_ID",
  "YOUR_TEAM_5_PACK_PRODUCT_ID",
  "YOUR_BUNDLE_PRODUCT_ID"
];

// On user clicking "Activate License"
const result = await verifyGumroadLicense(userInputKey, PRODUCT_IDS);
if (result.ok) {
  console.log("Unlocked Pro for:", result.email);
}
```

## 3. Run Unit Tests (Zero Dependencies)

```bash
node --test tests/license.test.mjs
```

## Live Production Extensions Using This Exact Pattern

- **[FixPacket (Chrome Web Store)](https://chromewebstore.google.com/detail/aeoneefmlabomggfjonapljhbljdmcfh)** — 1-click local browser bug packet for AI coding agents.
- **[PromptSlash (Chrome Web Store)](https://chromewebstore.google.com/detail/jclkpgodcmhoadkmnmceokpgiacocmod)** — Local `/shortcut` prompt templates with dynamic variables.

## Full Turnkey Boilerplate & Free Resources

- **[Free `$0` Indie Builder Starter Pack](https://weiwave3.gumroad.com/l/dpxrvc)** — Preflight script, CWS approval checklist & monetization cheat sheet.
- **[Free Indie Extension Profit Calculator](https://magenta-kitten-37c332.netlify.app/)** — Calculate real net profit after Gumroad/Polar/Stripe fees.
- **[ExtShip Kit (`$39` → 25% off with code `LAUNCH25`)](https://weiwave3.gumroad.com/l/fjgbog/LAUNCH25)** — Full Manifest V3 monetization boilerplate (license modal UI, paywall gating, bilingual i18n, packaging script & 1280×800 store screenshot generator).

## License

MIT
