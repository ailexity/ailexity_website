# ailexity.com

The Ailexity Technology company site: plain HTML/CSS/JS, no build step.

- **Live:** https://ailexity.com, served by nginx from `/var/www/ailexity` on the GCP VM `ailexitytedo-prod`
  (SSH only through IAP: `gcloud compute ssh ailexitytedo-prod --zone asia-south1-a --tunnel-through-iap`).
- **nginx:** `deploy/nginx/ailexity.conf` is a copy of `/etc/nginx/sites-available/ailexity` (Let's Encrypt certificate).
- **Not in git:** `admin-dashboard.html` (a client-side demo login with a hard-coded password; nginx returns 404 for it).
- **Backups on the VM:** `/var/backups/ailexity-com/` — take one before every change:
  `sudo tar -czf /var/backups/ailexity-com/before-<what>-$(date +%Y%m%d-%H%M%S).tgz -C /var/www ailexity`
- **SEO:** one Organization `@id` (`https://ailexity.com/#organization`) shared with stovyo.com and ailexitytedo.com;
  keep the Google Search Console verification meta tag in `index.html`; `sitemap.xml`, `robots.txt`, `llms.txt`,
  IndexNow key file `7a315a463cccd7862341d4f3cdf4e935.txt`.

To change the site: edit here, commit, then copy the changed files to `/var/www/ailexity` on the VM (after a backup).
