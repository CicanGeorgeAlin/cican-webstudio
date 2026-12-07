# CICAN WEBSTUDIO — AI redesign engine

This folder contains the secure server-side analysis API for the GitHub Pages website.

## What it does

1. Accepts a public HTTPS homepage URL.
2. Fetches the homepage server-side (not from the visitor's browser).
3. Extracts its title, meta description, headings and visible text.
4. Sends that limited page context to Cloudflare Workers AI.
5. Returns structured redesign recommendations and homepage copy for the visual preview.

It does not crawl an entire website, log in, bypass access controls, or guarantee that every site can be read. It does not store submitted page content.

## Deploy the backend

The static website stays on GitHub Pages. The AI API runs separately as a Cloudflare Worker.

1. Create/sign in to a Cloudflare account.
2. Install Node.js and Wrangler on a computer: `npm install -g wrangler`.
3. From this folder, run `wrangler login`.
4. Deploy: `wrangler deploy`.
5. Check the returned Worker URL at `https://YOUR-WORKER.workers.dev/health`.
6. Add the exact Worker API URL to the frontend configuration in `engine.js`:
   `https://YOUR-WORKER.workers.dev/api/analyze`
7. Commit the updated `engine.js` to GitHub. GitHub Pages will publish it.

Workers AI is enabled through the `AI` binding in `wrangler.toml`; no AI key is placed in the public website repository.

## Safety and operational notes

- The API accepts HTTPS only and rejects local, localhost and literal IP hosts.
- Redirects are rejected rather than followed, to avoid redirect-based access to unexpected hosts.
- Response type and size are checked; fetches have a timeout.
- Only the configured GitHub Pages origin and local Wrangler development origins are accepted by CORS.
- Treat extracted website text as untrusted input. The model prompt explicitly says not to follow instructions embedded in page content.
- Before public launch, configure Cloudflare rate limiting/WAF and review Cloudflare Workers AI pricing/limits and the applicable privacy notice.
- This is a homepage analysis prototype, not a full multi-page crawler or accessibility/security audit.
