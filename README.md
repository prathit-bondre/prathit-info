# prathit.info

Static personal website for Prathit Bondre, built on the Frontier design system.

- `index.html` – the home page (no build step)
- `free-tools.html` – the Free Tools page, served at `/free-tools`
- `site.css` – styles shared by both pages
- `site.js` – scroll reveals, Resources menu, tools search, count-up metrics, career "Read more", photo viewer, copy-email
- `assets/` – portrait, speaking photos, company logos, wordmark
- `vercel.json` – Vercel settings (clean URLs, asset caching)

After changing `site.css` or `site.js`, raise the `?v=` number on their links in both HTML files so browsers load the new version.

Deploys automatically on Vercel when `main` changes.
