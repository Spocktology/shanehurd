# ShaneHurd.com

Static website for Shane Hurd — MUFON Assistant State Director (Arizona), Field Investigator, Star Team member, and author of "Unidentified Aerial Phenomena: A Beginner's Guide to Researching UFOs."

## Stack

- **Framework:** Astro v7 (static output)
- **Hosting:** Cloudflare Pages (project: `shanehurd`)
- **DNS:** Cloudflare (cutover from Zoho Sites)
- **Repo:** https://github.com/Spocktology/shanehurd
- **Live URL:** https://www.shanehurd.com (custom domain) / https://shanehurd.pages.dev (staging)

## Commands

```bash
npm install          # install deps
npm run dev          # local dev server at localhost:4321
npm run build        # build to dist/
npm run preview      # preview built site locally
```

### Deploy

```bash
npm run build
npx wrangler pages deploy dist --project-name shanehurd --branch main
```

Pushing to `main` deploys automatically through GitHub Actions (`.github/workflows/deploy.yml`), using the repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The commands above are the manual fallback. The Pages project itself has no Git connection, and Cloudflare can't add one to a Direct Upload project.

## Project Structure

```
src/
  layouts/Layout.astro    # shared layout: nav, footer, starfield, GA4, book popup
  pages/
    index.astro           # home page (hero, bio, book showcase)
    about.astro           # full bio + credentials + book
    contact.astro         # contact form with Turnstile + honeypot
    404.astro             # error page
  styles/global.css       # site-wide CSS (light "airy" palette)
functions/
  api/contact.ts          # contact form handler (Zoho Mail + Turnstile + rate limit)
  _shared/
    zoho.ts               # Zoho Mail OAuth helper
    ratelimit.ts          # D1-backed rate limiter
public/
  images/                 # site images (headshot, book, logo, 1947 UFO)
  favicon.svg             # custom SVG favicon
  robots.txt              # SEO
```

## Cloudflare Configuration

### D1 Database (rate limiting)

- **Binding:** `DB`
- **Database:** `shanehurd-ratelimit`
- **Database ID:** `626f550e-5fb3-4702-bb66-ca84d7654892`
- **Table:** `rate_limits` (auto-created on first request)

### Cloudflare Pages Secrets

Set via `npx wrangler pages secret put <KEY> --project-name shanehurd`:

| Secret | Purpose |
|---|---|
| `ZOHO_CLIENT_ID` | Zoho Mail OAuth |
| `ZOHO_CLIENT_SECRET` | Zoho Mail OAuth |
| `ZOHO_REFRESH_TOKEN` | Zoho Mail OAuth |
| `ZOHO_ACCOUNT_ID` | Zoho Mail account ID |
| `TURNSTILE_SECRET` | Cloudflare Turnstile bot protection |

### Cloudflare Turnstile

- **Sitekey:** `0x4AAAAAAHItCYMhKMJnzGBN`
- **Widget name:** ShaneHurd.com Contact Form
- **Allowed domains:** shanehurd.com, www.shanehurd.com, shanehurd.pages.dev
- **Secret:** stored as `TURNSTILE_SECRET` Pages secret

## Contact Form Architecture

The contact form on `/contact` POSTs to `/api/contact`:

1. **Honeypot field** (`_hp`) — bots fill it, silently succeeds
2. **Rate limiting** — D1 sliding-window counter, 3 requests/hour per IP (checked before Turnstile so tokenless spam is counted)
3. **Turnstile verification** — Cloudflare invisible challenge, server-side `siteverify` validation, 403 without valid token
4. **Email validation** — format + required fields
5. **Zoho Mail** — sends the submission to `hurdranch@aol.com` (Shane's email) from `joshrutledge@ourmysticjourneys.com` (verified Zoho sender)

## Design

- **Palette:** Light, airy — slate background (`#eef2f8`), translucent white glass cards, sky-blue accents (`#5b9fd8`), soft pastel starfield
- **Fonts:** Cormorant Garamond (serif headings), Inter (body)
- **Book popup:** One-time localStorage popup on every page, shows book cover + Amazon link (`https://amzn.to/41II8j7`), dismisses on close/Escape/click-outside
- **Google Analytics:** GA4 tag `G-P5E5RG97FH` in Layout.astro `<head>`

## Key Files to Edit

| Change | File |
|---|---|
| Nav links, footer, GA tag, book popup | `src/layouts/Layout.astro` |
| Home page content | `src/pages/index.astro` |
| About page content | `src/pages/about.astro` |
| Contact form (frontend) | `src/pages/contact.astro` |
| Contact form (backend) | `functions/api/contact.ts` |
| Colors, spacing, components | `src/styles/global.css` |
| Zoho email integration | `functions/_shared/zoho.ts` |
| Rate limiter | `functions/_shared/ratelimit.ts` |
| Cloudflare config (D1, bindings) | `wrangler.jsonc` |
| DNS cutover checklist | `DNS-CUTOVER.md` |

## Notes

- Shane's highest title is **Assistant State Director, AZ MUFON** — always listed first in credentials
- No MX records on the domain — no email to preserve during DNS cutover
- The Zoho Mail credentials are shared with OurMysticJourneys.com and TheUFOWizard.com (same Zoho account, same refresh token)
- GitHub push uses the `Spocktology` credential entry (`ghp_` token), not the `x-access-token` entry in `~/.git-credentials`
