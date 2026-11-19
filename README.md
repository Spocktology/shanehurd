# ShaneHurd.com

Static site for Shane Hurd — MUFON Field Investigator, Star Team member, and Assistant State Director for Arizona MUFON. Author of "Unidentified Aerial Phenomena: A Beginner's Guide to Researching UFOs."

Built with [Astro](https://astro.build), deployed on [Cloudflare Pages](https://pages.cloudflare.com).

## Structure

- `src/pages/` — Astro pages (home, about, contact, 404)
- `src/layouts/Layout.astro` — shared layout with nav + footer
- `src/styles/global.css` — site-wide styles (dark investigation aesthetic)
- `functions/api/contact.ts` — contact form handler (Zoho Mail)
- `functions/_shared/zoho.ts` — shared Zoho Mail OAuth helper
- `public/images/` — site images (headshot, book cover, logo)
- `public/robots.txt` — SEO

## Development

```bash
npm install
npm run dev    # local dev server at localhost:4321
npm run build  # build to dist/
```

## Deployment

```bash
npm run build
npx wrangler pages deploy dist --project-name shanehurd
```

Or connect the GitHub repo to Cloudflare Pages for automatic deploys on push to `main`.

## Contact Form

The contact form POSTs to `/api/contact`, which emails the submission to `hurdranch@aol.com` via Zoho Mail. Requires these Cloudflare Pages secrets:

```
ZOHO_CLIENT_ID
ZOHO_CLIENT_SECRET
ZOHO_REFRESH_TOKEN
ZOHO_ACCOUNT_ID
```

Set with:
```bash
npx wrangler pages secret put ZOHO_CLIENT_ID --project-name shanehurd
# (repeat for each secret)
```

Secrets only go live after the next deploy — redeploy after setting them.
