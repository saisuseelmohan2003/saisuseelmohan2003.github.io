# sai-site

The personal site of Sai Suseel Mohan Saride, AI Solutions and Business Analyst, Bengaluru. It is a static site built with Astro and published on GitHub Pages at https://saisuseelmohan2003.github.io.

The pages are the home page, four case studies under `/work/`, an archive, and a few generated files (`/llms.txt`, `/robots.txt`, the sitemap and the share images). All copy and figures live in one typed file, `src/data/site.ts`.

## What is in this repository

| Path | What it is |
|---|---|
| `src/data/site.ts` | All copy and figures. Pages import from here only. |
| `src/data/pipelines.ts` | Node and edge descriptions for the four case-study diagrams. |
| `src/pages/` | The routes, including the build-time `og.png` and `field.png`. |
| `src/components/`, `src/layouts/`, `src/styles/` | Shared parts and the design tokens. |
| `src/scripts/` | Small browser scripts: the hero canvas, the command palette (Ctrl+K), the contact form and the clock. |
| `public/` | Files served as they are: the resume PDF, the favicon and the web fonts. |
| `scripts/fetch-fonts.mjs` | Downloads the Switzer font before every build (see Third-party fonts). |
| `.github/workflows/deploy.yml` | Builds the site and publishes it to GitHub Pages on every push to `main`. |
| `PUBLISHING.md`, `PUBLISHING.html` | The step-by-step publishing guide for a first-time user. The HTML copy has a Copy button on every command. |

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

The contact form posts to Web3Forms. Without a key the form shows an "email me directly" message. To test it locally, set the key in the environment before you start the server:

```
PUBLIC_WEB3FORMS_KEY=your-key npm run dev
```

In PowerShell, set it first with `$env:PUBLIC_WEB3FORMS_KEY = "your-key"`.

## Deploy

Push to the `main` branch. The workflow in `.github/workflows/deploy.yml` installs the packages, builds the site and deploys it to GitHub Pages. Set it up once:

1. Name the repository `saisuseelmohan2003.github.io` and make it public.
2. In **Settings, Pages**, set **Source** to **GitHub Actions**.
3. In **Settings, Secrets and variables, Actions, Variables**, add a repository variable named `WEB3FORMS_KEY` with your Web3Forms access key. The workflow passes it to the build as `PUBLIC_WEB3FORMS_KEY`. The key is public by design: it ends up in the page source and can only send a message to your inbox.
4. Push.

The full walkthrough, written for someone who has never used Git or GitHub, is in [PUBLISHING.md](PUBLISHING.md). It covers installing Git, signing in, checking what will be uploaded, updating the site, replacing the resume, unpublishing and adding a custom domain. [PUBLISHING.html](PUBLISHING.html) is the same guide as one self-contained page you can open by double-click.

Everything pushed to a public repository is public and stays in the history. Run the pre-push check in Step 7 of the guide before the first push.

## Third-party fonts

- **Commit Mono** by Eigil Nikolajsen, used for small chrome text. It is under the SIL Open Font License 1.1. The licence text is in `public/fonts/OFL-CommitMono.txt` and `src/assets/fonts-ttf/OFL-CommitMono.txt`, next to the font files.
- **Switzer** by Indian Type Foundry (ITF), used for headings, body text and large numbers. It is distributed free by Fontshare under the ITF Free Font License (FFL): https://www.fontshare.com/fonts/switzer. That licence does not allow publishing the font files in a public repository, so **this repository does not contain any Switzer file**.

  Instead, `npm run build` and `npm run dev` run `scripts/fetch-fonts.mjs` first (the `prebuild` and `predev` scripts). It downloads the Fontshare kit, checks the sha256 of each file it needs, and writes four files that `.gitignore` excludes: three `.otf` files in `src/assets/fonts-ttf/` for the build-time share images, and the unmodified `Switzer-Variable.woff2` as `public/fonts/switzer-var.woff2` for visitors. If all four files are already present and match, the script does nothing. If the download fails, it prints what went wrong and how to place the files by hand.

  Do not commit the Switzer files. Credit for the typeface goes to Indian Type Foundry.
