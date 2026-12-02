# Superseded originals

Nothing on the site references these files. They are kept because they are
the *source* images — the full-resolution PNG/JPEG an optimised `.webp` beside
them in `assets/` was generated from, plus a few strays that were never wired
up to a page.

They are deliberately NOT deleted: a future page may want to re-crop or
re-export one at a different size, and re-deriving a 2161x2700 original from a
600px WebP is impossible.

They are excluded from both deploys (`.github/workflows/deploy.yml` and
`.vercelignore`), so they cost repository size only — never page load time.

**To use one on a new page:** move it back up to `assets/`, export the size the
page actually needs, reference the export, and leave the original here.
