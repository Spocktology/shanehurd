# DNS Cutover — shanehurd.com → Cloudflare Pages

## What's done

- ✅ Astro site built (home, about, contact, 404)
- ✅ Contact form with Zoho Mail integration (sends to hurdranch@aol.com)
- ✅ Deployed to Cloudflare Pages: https://shanehurd.pages.dev
- ✅ Code on GitHub: https://github.com/Spocktology/shanehurd
- ✅ No email on the domain (no MX records to preserve)

## Current state

| Domain | DNS/NS | Hosting |
|---|---|---|
| shanehurd.com | Zoho (ns11/21/31/41.zns-53.com/.net) | Zoho Sites |

## Cutover steps

### 1. Add the domain to Cloudflare

1. Cloudflare dashboard → **Add a site** → `shanehurd.com` → **Free plan**
2. Cloudflare will scan existing DNS records. Verify none are mail-related (there shouldn't be).

### 2. Get Cloudflare nameservers

Cloudflare will show two nameservers like:
- `xxx.ns.cloudflare.com`
- `yyy.ns.cloudflare.com`

### 3. Change nameservers at Zoho Domains

1. Log in to Zoho Domains (domains.zoho.com or zoho.com/domains)
2. For `shanehurd.com`: replace the 4 Zoho nameservers with the 2 Cloudflare nameservers
3. Save. Propagation is usually minutes–hours.

### 4. Add custom domain to the Pages project

Once the zone is active in Cloudflare (nameservers changed):

1. Cloudflare dashboard → **Workers & Pages** → `shanehurd` → **Custom domains** → **Set up a custom domain**
2. Add `shanehurd.com` → Cloudflare creates the CNAME automatically
3. Add `www.shanehurd.com` → same

### 5. Connect GitHub for automatic deploys (optional but recommended)

1. Cloudflare dashboard → **Workers & Pages** → `shanehurd` → **Settings** → **Build & deployments**
2. Connect the GitHub repo `Spocktology/shanehurd`
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Set production branch: `main`

After this, every push to `main` auto-deploys.

### 6. Set Zoho secrets for the contact form

```bash
npx wrangler pages secret put ZOHO_CLIENT_ID --project-name shanehurd
npx wrangler pages secret put ZOHO_CLIENT_SECRET --project-name shanehurd
npx wrangler pages secret put ZOHO_REFRESH_TOKEN --project-name shanehurd
npx wrangler pages secret put ZOHO_ACCOUNT_ID --project-name shanehurd
```

Then redeploy (secrets only go live on the next deploy):

```bash
npm run build
npx wrangler pages deploy dist --project-name shanehurd
```

### 7. Verify

- [ ] https://www.shanehurd.com loads the new site
- [ ] https://www.shanehurd.com/about loads
- [ ] https://www.shanehurd.com/contact loads
- [ ] Contact form sends email to hurdranch@aol.com
- [ ] Sitemap at https://www.shanehurd.com/sitemap-index.xml
- [ ] Cancel the old Zoho Sites subscription only after the live domain is verified

## Deploy manually (until GitHub integration is set up)

```bash
cd ~/shanehurd
npm run build
npx wrangler pages deploy dist --project-name shanehurd
```
