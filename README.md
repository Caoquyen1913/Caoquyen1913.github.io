# Kawin (Trần Cao Quyền) — Portfolio

A **static, dependency-free** personal portfolio, hand-built for **SEO** and **GEO**
(Generative Engine Optimization — being cited correctly by AI answer engines such as
ChatGPT, Perplexity, Claude and Google AI Overviews). No build step, no framework —
just HTML, CSS and a few lines of progressive-enhancement JavaScript.

**Live:** https://caoquyen1913.github.io/ · **Tiếng Việt:** https://caoquyen1913.github.io/vi/

---

## Why static (and why it matters for GEO)

The previous portfolio was a React SPA — content rendered by JavaScript, which AI/LLM
crawlers often can't or won't execute. This rebuild puts **every fact directly in the
HTML** so search engines and answer engines can read and quote it. Key techniques:

- **Semantic HTML** (`<header> <main> <section> <article>`, proper heading order).
- **Rich structured data (JSON-LD):** `Person`, `WebSite`, `ItemList` of open-source
  projects (`SoftwareSourceCode`), and a `FAQPage` — the formats answer engines quote most.
- **`llms.txt`** — a plain-markdown brief of who I am, made for LLM crawlers.
- **`robots.txt`** that explicitly allows GPTBot, PerplexityBot, ClaudeBot,
  Google-Extended, Applebot, CCBot, Bingbot, etc.
- **Bilingual EN/VI** with correct `hreflang` + `canonical` on every page.
- **Open Graph / Twitter cards**, sitemap, web manifest, and an on-page **FAQ** section
  (quotable Q&A that mirrors the JSON-LD).
- Fast: no JS framework, self-hosted assets, one CSS file.

## Structure

```
portfolio/
├─ index.html              # English (canonical: /)
├─ vi/index.html           # Vietnamese (canonical: /vi/)
├─ robots.txt              # allows search + AI crawlers
├─ sitemap.xml             # both language URLs with hreflang
├─ llms.txt                # GEO brief for LLM crawlers
├─ site.webmanifest        # PWA manifest
├─ .nojekyll               # tell GitHub Pages to serve files as-is
├─ assets/
│  ├─ css/style.css
│  ├─ js/main.js           # nav, reveal-on-scroll, year (optional)
│  ├─ img/favicon.svg
│  ├─ img/og-image.svg     # 1200×630 social preview
│  └─ Kawin-Tran-Cao-Quyen-Resume.pdf
└─ .github/workflows/deploy.yml
```

## Deploy to GitHub Pages (recommended: user site at the root)

The site is configured for the root URL `https://caoquyen1913.github.io/`. Publish the
**contents of this `portfolio/` folder to the root** of a repo named
`Caoquyen1913.github.io`:

```bash
# from inside the portfolio/ folder
git init
git add .
git commit -m "Static SEO/GEO portfolio"
git branch -M main
git remote add origin https://github.com/Caoquyen1913/Caoquyen1913.github.io.git
git push -u origin main
```

Then in the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
The included workflow (`.github/workflows/deploy.yml`) deploys on every push to `main`.
(Alternatively you can set Source to *Deploy from a branch → main → / root* — the
`.nojekyll` file makes that work too, and you can delete the workflow.)

Within a minute or two the site is live at `https://caoquyen1913.github.io/`.

### After it's live — one-time SEO steps

1. Add the site to **Google Search Console** and **Bing Webmaster Tools**, submit
   `https://caoquyen1913.github.io/sitemap.xml`.
2. Add the portfolio URL to your **GitHub profile** and **LinkedIn** (strong backlinks —
   they help both SEO and GEO because answer engines trust corroborating sources).
3. Optional: convert `assets/img/og-image.svg` to a `1200×630` **PNG** and point
   `og:image` / `twitter:image` at it — a few social platforms don't render SVG previews.

## Editing

All content is plain HTML. To change a fact, edit `index.html` (English) **and**
`vi/index.html` (Vietnamese), and keep the `JSON-LD`, the on-page **FAQ**, and
`llms.txt` in sync so structured data matches the visible text.

## Custom domain (optional)

If you buy a domain later: add a `CNAME` file containing the domain, and update every
absolute URL in `index.html`, `vi/index.html`, `sitemap.xml`, `robots.txt`, `llms.txt`
and `site.webmanifest` to the new origin.
