# ailexity.com

The Ailexity Technology company site: plain HTML/CSS/JS, no build step.

- **Live:** https://ailexity.com, served by nginx from `/var/www/ailexity` on the GCP VM `ailexitytedo-prod`
  (SSH only through IAP: `gcloud compute ssh ailexitytedo-prod --zone asia-south1-a --tunnel-through-iap`).
- **nginx:** `deploy/nginx/ailexity.conf` is a copy of `/etc/nginx/sites-available/ailexity` (Let's Encrypt certificate).
- **Not in git:** `admin-dashboard.html` (a client-side demo login with a hard-coded password; nginx returns 404 for it).
- **SEO:** one Organization `@id` (`https://ailexity.com/#organization`) shared with stovyo.com and ailexitytedo.com;
  keep the Google Search Console verification meta tag in `public/index.html`; `sitemap.xml`, `robots.txt`, `llms.txt`,
  IndexNow key file `7a315a463cccd7862341d4f3cdf4e935.txt`.

## Layout

`public/` is exactly what the server serves: its contents go into `/var/www/ailexity`. Nothing outside it is deployed.

```
public/
├── index.html, about.html, website-pricing.html, book-demo.html, press.html, blogs.html
├── 403.html, 404.html, 500.html
├── robots.txt, sitemap.xml, llms.txt, 7a315a463cccd7862341d4f3cdf4e935.txt (IndexNow key)
├── favicon.ico, favicon-*.png, apple-touch-icon.png
└── assets/
    ├── css/          ailexity.css (Bootstrap base) → ailexity-theme.css → ailexity-enterprise.css (loaded last)
    ├── js/           ailexity.js, ailexity-interactive.js, enterprise.js (hero slider), flow-interactions.js
    ├── vendors/      bootstrap, jquery, isotope, themify-icons
    └── imgs/
        ├── og-ailexity.jpg, og-press.jpg, ailexity-logo-512.png   ← public URLs, keep these paths
        ├── press/        press-kit logos                              ← public URLs, keep these paths
        ├── brand/        site logos
        ├── backgrounds/  hero and section backgrounds
        ├── products/     Retail, Menu and Stovyo visuals
        ├── industries/   "Industries we serve" cards
        ├── photos/       solution and about-page photos
        ├── team/         founders
        └── clients/      client stories
deploy/nginx/         nginx site config (reference copy)
```

Pages stay at the top of `public/` because their URLs (`/about.html` and so on) are indexed and linked.
The share images, the 512px logo and the press-kit files are referenced by full URL from social previews,
search engines and our other sites, so don't move or rename them.

## Changing the site

1. Edit files in `public/`, commit and push.
2. On the VM, back up first:
   `sudo tar -czf /var/backups/ailexity-com/before-<what>-$(date +%Y%m%d-%H%M%S).tgz -C /var/www ailexity`
3. Copy the changed files from `public/` into `/var/www/ailexity`, keeping the same paths.
   Leave older files on the server in place unless you know nothing links to them.
