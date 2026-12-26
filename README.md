# sai-site

The personal site of Sai Suseel Mohan Saride, AI Solutions & Business Analyst, Bengaluru. It is a static site built with Astro and published on GitHub Pages at https://saisuseelmohan2003.github.io. The four case studies show still views of the 3D model, and the smaller projects on the home page have drawings, most made at build time from their figures (`src/lib/plates.ts`).

The pages are the home page, four case studies under `/work/`, an all-projects table at `/archive/`, and a few generated files (`/llms.txt`, `/robots.txt`, `/sitemap.xml` and drawings). All copy and figures live in one typed file, `src/data/site.ts`, and every figure comes from the resume or the project notes behind it.

## What is in this repository

| Path | What it is |
|---|---|
| `src/data/site.ts` | All copy and figures. Pages import from here only. |
| `src/data/pipelines.ts` | Node and edge descriptions for the four case-study diagrams. |
| `src/pages/` | The routes. |
| `src/city/` | The 3D model behind the home page: counts and positions (`layout.ts`), the scene, and the camera stops (`path.ts`). It loads after the page is readable. |
| `src/data/demo.ts` | Made-up sample data for the three demos. |
| `src/components/`, `src/layouts/`, `src/styles/` | Shared parts and the design tokens. |
| `src/scripts/` | Small browser scripts: the three demos, the command palette (Ctrl+K), copy-email and the clock. |
| `public/` | Files served as they are: the resume PDF, the share image, still pictures of the model (for phones before the first scroll, reduced motion and devices without WebGL) and the web fonts. |
| `scripts/fetch-fonts.mjs` | Downloads the Switzer font before every build (see Third-party fonts). |
| `.github/workflows/deploy.yml` | Builds the site and publishes it to GitHub Pages on every push to `main`. |
| `UPDATE-GUIDE.md` | Step-by-step guide for Windows: preview, merge, push, confirm the deploy, edit later, fix common problems. |
| `preview-site.cmd`, `publish-site.cmd` | Double-click helpers: preview on this computer; build-check, commit, merge into `main` and push (asks before pushing). |
| `_archive/` | Files kept for reference, not used by the site: the first-time publishing guide and the removed contact form. |

## Run it locally

You need Node.js 24 or newer. GitHub builds the site with Node 24.

```
npm ci
npm run build
npm run dev
```

`npm ci` installs the exact versions in `package-lock.json`. `npm run build` writes the static site to `dist/`. It also runs `scripts/fetch-fonts.mjs` first, so **the first build needs an internet connection**. `npm run dev` starts the development server, usually at http://localhost:4321/. To serve the built `dist/` folder instead, run `npm run preview`.

On Windows PowerShell, type `npm.cmd` instead of `npm` if you see "running scripts is disabled on this system".

Both `npm run dev` and `npm run build` run `scripts/fetch-fonts.mjs` first (the `predev` and `prebuild` scripts), so the first run of either needs an internet connection.

## Deploy

Push to the `main` branch. The workflow in `.github/workflows/deploy.yml` installs the packages, builds the site and deploys it to GitHub Pages. Set it up once:

1. Name the repository `saisuseelmohan2003.github.io` and make it public.
2. In **Settings, Pages**, set **Source** to **GitHub Actions**.
3. Push.

For day-to-day updates, follow [UPDATE-GUIDE.md](UPDATE-GUIDE.md). The original first-time publishing walkthrough is kept in [_archive/PUBLISHING.md](_archive/PUBLISHING.md); its contact-form steps no longer apply.

Everything pushed to a public repository is public and stays in the history. Run `git status` before every push and check that only the files you meant to change are listed.

## Third-party code and fonts

- **three.js**, used for the 3D model, is under the MIT licence.

- **Commit Mono** by Eigil Nikolajsen, used for small chrome text. It is under the SIL Open Font License 1.1. The licence text is in `public/fonts/OFL-CommitMono.txt` and `src/assets/fonts-ttf/OFL-CommitMono.txt`, next to the font files.
- **Switzer** by Indian Type Foundry (ITF), used for headings, body text and large numbers. It is distributed free by Fontshare under the ITF Free Font License (FFL): https://www.fontshare.com/fonts/switzer. That licence does not allow publishing the font files in a public repository, so **this repository does not contain any Switzer file**.

  Instead, `npm run build` and `npm run dev` run `scripts/fetch-fonts.mjs` first (the `prebuild` and `predev` scripts). It downloads the Fontshare kit, checks the sha256 of each file it needs, and writes four files that `.gitignore` excludes: three `.otf` files in `src/assets/fonts-ttf/` for the build-time share images, and the unmodified `Switzer-Variable.woff2` as `public/fonts/switzer-var.woff2` for visitors. If all four files are already present and match, the script does nothing. If the download fails, it prints what went wrong and how to place the files by hand.

  Do not commit the Switzer files. Credit for the typeface goes to Indian Type Foundry.
