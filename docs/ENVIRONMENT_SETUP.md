# Environment Setup

Configuration is centralized in two modules so a secret can never reach the
browser bundle:

| Module | Scope | Contents |
| --- | --- | --- |
| `src/config/env.server.ts` | Server-only | Every credential. Guarded by `server-only`; validated with Zod. |
| `src/config/env.client.ts` | Client + server | `NEXT_PUBLIC_*` values only. No secrets, no `zod` in the bundle. |

Nothing reads `process.env` directly outside these two modules. A feature adds
its variables here once and consumes them through the typed accessors.

## Security model

- **Server values stay server-side.** `env.server.ts` imports `server-only`,
  so importing it from a Client Component fails the build instead of silently
  leaking a key. Groq, OpenAI, Gemini, the Supabase service-role key and the
  football API key all live here.
- **Only `NEXT_PUBLIC_*` reaches the browser.** Next.js inlines those at build
  time. `env.client.ts` references each one with a literal
  `process.env.NEXT_PUBLIC_*` expression, because the bundler only substitutes
  static keys — a dynamic lookup would read `undefined` in the browser.
- **Never put a secret in a `NEXT_PUBLIC_` variable.** Anything with that
  prefix is public. The Supabase URL and publishable/anon key are the only
  public credentials, and they are constrained by Row Level Security.
- **Errors name variables, never values.** A malformed value raises
  `EnvConfigurationError` with `NAME: reason` pairs; the value itself is never
  printed or logged.

## Validation behaviour

- Malformed values fail fast. A present-but-invalid URL or number throws with a
  clear message at first access (and at startup, see below).
- Missing values do not fail. Every variable is optional, so the application
  builds and runs with none of them set. Unset integrations stay disabled.
- Startup check. `src/instrumentation.ts` calls `validateServerEnvOnStartup()`
  once per Node server process. It validates the schema and logs which
  integrations are **enabled** versus **unset (optional)** — names only, no
  values.
- Per-service checks. Where a feature genuinely needs a credential it calls
  `assertServerEnv([...], context)` at that boundary, so an unconfigured
  service fails with its own clear message only when used.

## Variable reference

### Server (`src/config/env.server.ts`)

All server variables are optional. Read them through `getServerEnv()`.

#### Sanjaw AI providers

| Variable | Default | Description |
| --- | --- | --- |
| `GROQ_API_KEY` | — | Groq credential. Required for live Groq answers. |
| `OPENAI_API_KEY` | — | OpenAI credential. |
| `GEMINI_API_KEY` | — | Google Gemini credential. |
| `GROQ_BASE_URL` | `https://api.groq.com/openai/v1` | Override only if proxying. |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | Override only if proxying. |
| `GEMINI_BASE_URL` | `https://generativelanguage.googleapis.com/v1beta` | Override only if proxying. |
| `SANJAW_GROQ_MODEL` | `openai/gpt-oss-120b` | Groq model id. Must be a model the key can access — see below. |
| `SANJAW_OPENAI_MODEL` | `gpt-4o-mini` | OpenAI model id. |
| `SANJAW_GEMINI_MODEL` | `gemini-1.5-flash` | Gemini model id. |

With no provider key set, Sanjaw falls back to the built-in local provider,
which answers only from the club knowledge base.

#### Sanjaw routing and tuning

| Variable | Default | Description |
| --- | --- | --- |
| `SANJAW_PRIMARY_PROVIDER` | `groq` | First provider tried. `groq \| openai \| gemini \| mock`. |
| `SANJAW_SECONDARY_PROVIDER` | `openai` | Second provider tried. |
| `SANJAW_TERTIARY_PROVIDER` | `gemini` | Third provider tried. |
| `SANJAW_REQUEST_TIMEOUT_MS` | `30000` | Per-request timeout, milliseconds. |
| `SANJAW_PROVIDER_MAX_RETRIES` | `2` | Retries per provider before fallback. |
| `SANJAW_TEMPERATURE` | `0.7` | Generation temperature. |
| `SANJAW_MAX_TOKENS` | `1024` | Max tokens per reply. |
| `SANJAW_HISTORY_WINDOW` | `12` | Past turns sent to the model. |
| `SANJAW_RATE_LIMIT` | `20` | Requests allowed per session per window. |
| `SANJAW_RATE_WINDOW_MS` | `60000` | Rate-limit window, milliseconds. |
| `SANJAW_RETRIEVAL_LIMIT` | `6` | Knowledge documents retrieved per turn. |

Provider order is resolved in `src/features/sanjaw/config`. Unlisted real
providers are appended so a configured key is never silently ignored.

#### Verifying that live answers are actually live

A provider that is configured but *failing* does not surface an error: the
router falls through the chain and the built-in local provider always answers
last, so the chat keeps working with archive-only replies. Check the real state
with:

```bash
curl -s http://localhost:3000/api/sanjaw/chat | jq '.live, .providers[]'
```

`live: true` means at least one real provider is configured and healthy. If a
provider is `configured: true` but degrades, `lastError` (in-memory, per
process) holds the upstream message.

The most common cause of a silent fallback is a **model id the key cannot
access** — the upstream API then returns `404 model_not_found`. List the models
your key can use:

```bash
curl -s -H "Authorization: Bearer $GROQ_API_KEY" \
  https://api.groq.com/openai/v1/models | jq -r '.data[].id'
```

If `SANJAW_GROQ_MODEL` is set in the deployment environment, it overrides the
compiled default in `src/features/sanjaw/config` — update it there too, then
redeploy so the new value is picked up.

#### Supabase (server-side)

| Variable | Default | Description |
| --- | --- | --- |
| `SUPABASE_URL` | — | Project URL for privileged server access. |
| `SUPABASE_SERVICE_ROLE_KEY` | — | Service-role key. **Bypasses RLS — server-side only.** |

Read together through `getSupabaseAdminEnv()`, which throws until both are set.
No Supabase integration is wired yet; these are reserved for future features.

#### Football data provider

| Variable | Default | Description |
| --- | --- | --- |
| `FOOTBALL_API_KEY` | — | Credential for a live football feed. |
| `FOOTBALL_API_BASE_URL` | — | Base URL for that feed. |

Read through `getFootballProviderEnv()`. Not consumed yet — the site currently
serves the archived capture in `src/lib/football-data.ts`.

#### Contact form

| Variable | Default | Description |
| --- | --- | --- |
| `CONTACT_FORM_ENDPOINT` | — | Webhook that receives contact submissions. |

When unset, the action still validates the submission and reports
`unconfigured` instead of pretending to deliver.

### Client (`src/config/env.client.ts`)

Only `NEXT_PUBLIC_*` variables. Both are optional; an integration checks for
`null` via `isSupabaseClientConfigured()` and stays disabled.

| Variable | Default | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | — | Supabase project URL. Public by design. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | — | Publishable/anon key. Public; constrained by RLS. |

`getClientEnv()` validates that the URL, when present, is absolute.

## Local development

`.env.local` is git-ignored and is the only file that should hold real values
locally. Start from the committed template:

```bash
cp .env.example .env.local
```

`.env.example` lists every variable with names and defaults but no
credentials. Fill in only what you need — leave the rest blank. Empty and
whitespace-only values are treated as "unset", so a blank line reads as "not
configured". Restart the dev server after changing `.env.local`.

With nothing set, the app builds and runs; Sanjaw uses its local knowledge
provider and the contact form reports `unconfigured`.

## Vercel configuration

Set variables in **Project → Settings → Environment Variables**. Do not commit
them. Add each variable to the environments that need it:

- **Production** and **Preview** carry the real credentials.
- **Development** can stay empty if you use `.env.local` locally.

After editing variables, trigger a redeploy — Next.js inlines `NEXT_PUBLIC_*`
at build time, so a change only takes effect on a new build. Server variables
are read at runtime and take effect on the next deployment or function restart.

## Adding a new variable

1. Add the field to `serverEnvSchema` in `src/config/env.server.ts` and to
   `readRawServerEnv()` (explicitly, never a dynamic key).
2. If it is public, add it to `ClientEnv` in `src/config/env.client.ts` using a
   literal `process.env.NEXT_PUBLIC_*` expression.
3. Add it to `.env.example` with a comment and its default.
4. Document it in the table above.
