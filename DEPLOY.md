# Sprint 1 — Deploy Guide
# Security + Crash-proofing + Intelligence Layer Spec

## Files delivered

| File                                    | Action               | Replaces / Adds                        |
|-----------------------------------------|----------------------|----------------------------------------|
| lib/safe-ingestion.ts                   | ADD (new file)       | Guards for all parsers                 |
| lib/rate-limit-redis.ts                 | ADD (new file)       | Replaces lib/rate-limit.ts             |
| lib/key-vault-extras.ts                 | ADD (new file)       | Adds to lib/key-vault.ts (no change)  |
| app/api/project-upload/route.ts         | REPLACE              | Hardened version                       |
| app/api/project-rag/route.ts            | REPLACE              | Uses safe-ingestion + Redis limiter    |
| next.config.ts                          | REPLACE              | Adds CSP, HSTS, taint                  |
| tests/unit/safe-ingestion.test.ts       | ADD (new test file)  | 10 guard tests                         |
| INTELLIGENCE_LAYER_SPEC.md              | ADD (design doc)     | Sprint 6 schema + collection hooks     |

---

## Step 1 — Install new dependencies

```bash
npm install @upstash/ratelimit @upstash/redis
```

No other new runtime dependencies. `pdfjs-dist` is already in your package.json.

---

## Step 2 — Add Upstash env vars

Create a free Redis database at https://upstash.com (takes 2 minutes).

Add to `.env.local`:
```
UPSTASH_REDIS_REST_URL=https://your-db.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token-here
```

Add the same vars to Vercel: Settings → Environment Variables.

---

## Step 3 — Update import in all existing routes

Every route that currently imports from `lib/rate-limit` needs one line changed:

```typescript
// BEFORE
import { rateLimit, maybeSweep } from '@/lib/rate-limit'

// AFTER
import { rateLimit, maybeSweep } from '@/lib/rate-limit-redis'
```

Routes to update (grep `from '@/lib/rate-limit'`):
- app/api/project-chat/route.ts
- app/api/quiz/route.ts
- app/api/fill-gaps/route.ts
- app/api/overview/route.ts
(project-upload and project-rag already reference rate-limit-redis in this sprint)

The function signatures are identical — it's a one-line change per file.

---

## Step 4 — Add `server-only` to key-vault path (if not already present)

Open `lib/key-vault.ts`. The first non-comment line should be:
```typescript
import 'server-only'
```

If it's missing, add it. It is present in the existing file per the audit —
this step is a verification.

---

## Step 5 — Enable Supabase leaked-password protection

Go to: Supabase Dashboard → Authentication → Settings → Password section.
Toggle on "Detect leaked passwords" (HaveIBeenPwned integration).
This is a UI toggle — no code change. Takes 10 seconds.

---

## Step 6 — Run tests

```bash
npm test
```

Expected: 33 existing tests + 10 new safe-ingestion tests = 43 passing.

If pdfjs-dist import fails in the test environment, add to vitest.config.ts:
```typescript
server: { deps: { inline: ['pdfjs-dist'] } }
```

---

## Step 7 — Test the guards manually

### Upload a spoofed PDF (should get 400, not crash):
```bash
# Create a ZIP file renamed to .pdf
zip fake.pdf README.md
# Upload fake.pdf to your app — expect:
# {"error":"fake.pdf appears to be an Office document but is not a valid ZIP/OOXML archive..."}
```

### Upload a file that's too large (should get 413, not OOM):
```bash
dd if=/dev/zero of=big.pdf bs=1M count=51
# Prepend PDF header
printf '%PDF-1.4\n' | cat - big.pdf > bigpdf.pdf
# Upload bigpdf.pdf — expect:
# {"error":"File too large (51.0 MB). Maximum is 50 MB."}
```

### Upload an executable renamed to .pdf (should get 400):
```bash
cp /bin/ls malware.pdf
# Upload malware.pdf — expect:
# {"error":"File appears to be an ELF executable..."}
```

---

## Step 8 — Key rotation (when needed, not now)

When you rotate KEY_VAULT_SECRET in future:

```bash
OLD_KEY_VAULT_SECRET=<old_value> \
KEY_VAULT_SECRET=<new_value> \
npx ts-node -e "
  require('./lib/key-vault-extras').rotateKeyVaultSecret()
    .then(r => console.log('Rotated:', r))
    .catch(console.error)
"
```

Remove OLD_KEY_VAULT_SECRET from all environments after confirming success.

---

## Step 9 — Verify CSP headers in production

After deploying to Vercel:
```bash
curl -I https://your-app.vercel.app | grep -i "content-security-policy\|strict-transport"
```

Expected: both headers present. If CSP blocks a legitimate resource, add its
origin to the `connect-src` list in next.config.ts.

---

## Intelligence Layer spec

Read `INTELLIGENCE_LAYER_SPEC.md`. The three tables to add before Sprint 6:
`concepts`, `concept_edges`, `teaching_events`. Create these in Supabase SQL
editor now (empty tables, no data yet) so the migration path is smooth.
The data collection hooks described in Section 6 of the spec should be wired
into the project-chat route and orchestrator during Sprint 2–3.

---

## What was deliberately NOT changed

- `lib/key-vault.ts` — correct as-is (AES-256-GCM, random 12-byte IV per call)
- `lib/auth.ts` — correct as-is
- `lib/spaced-repetition.ts` — correct, 17 tests passing
- All 33 existing Vitest tests — must still pass after this sprint
- RLS policies — correct per the audit; not touched
