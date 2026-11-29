# Update guide: preview, publish and edit your portfolio

Written for Windows. You do not need to be a developer: most steps are a double-click.

**How publishing works.** The file `.github/workflows/deploy.yml` tells GitHub to build and publish the site **every time the `main` branch is pushed**. Nothing goes live until `main` is pushed. The redesign sits on a separate branch, `portfolio-redesign`, so you can preview it first.

| Word | Meaning |
|---|---|
| Branch | A separate line of work. `main` is the live site; `portfolio-redesign` holds the new design. |
| Commit | A saved snapshot of your changes, on this computer. |
| Push | Upload your commits to GitHub. Pushing `main` publishes the site. |
| GitHub Actions | GitHub's robot that builds and publishes the site after a push. |

## 1. Install two free tools (once, about 10 minutes)

Skip this if you have done it before. To check, open **PowerShell** (press the **Windows** key, type `powershell`, press **Enter**) and run `git --version` and `node --version`. If both print a version number, go to step 2.

1. **Git for Windows.** Open https://git-scm.com/download/win and click **Click here to download**. Run the file, click **Next** on every screen, then **Install**, then **Finish**.
2. **Node.js.** Open https://nodejs.org and click the **LTS** download button. Run the file, click **Next** on every screen (tick **I accept**), then **Install**, then **Finish**.
3. Close every PowerShell window and open a new one, so Windows sees the new tools.

**You should see:** `git --version` prints something like `git version 2.x`, and `node --version` prints `v24` or newer.

## 2. Open the project folder

Open **File Explorer** and go to `C:\Users\deanp\sai-site`. You will double-click files in this folder in the next steps.

## 3. Preview the new design on your computer

1. Double-click **`preview-site.cmd`**.
   - The first time, Windows may show **"Windows protected your PC"**. Click **More info**, then **Run anyway**. (It is a short text script in your own folder; you can open it in Notepad to read it.)
   - The first run installs the site's building blocks (about a minute) and downloads the Switzer font, so it needs the internet.
2. Your browser opens **http://localhost:4321/**. If the page is blank, wait a few seconds and press **F5**.
3. **You should see:** your name in very large letters, "AI Solutions and Business Analyst", "I turn manual retail work into systems that run.", a white **Resume (PDF)** button, and a blue field of tiny marks that shows "Mark … of 19,800" when you move the mouse over it.
4. Click through **Selected work**, a case study, **All projects**, and **Let's talk** at the bottom.
5. To stop the preview, close the black window.

The preview shows whichever branch the folder is on. To make sure it is the redesign, open PowerShell in the folder (in File Explorer, click the address bar, type `powershell`, press **Enter**) and run:

```
git switch portfolio-redesign
```

## 4. Publish the redesign

1. Double-click **`publish-site.cmd`**.
2. It checks that the site builds. If the build fails it stops, and nothing is published.
3. It shows the branch you are on (`portfolio-redesign`) and any changed files.
4. It asks **"Describe your change in a few words"**. Type `Redesign` and press **Enter**.
5. It moves the redesign into `main`.
6. It asks **"[4/4] Publish to the live site now [Y,N]?"**. Press **Y**.
7. If a GitHub sign-in window opens, click **Sign in with your browser** and approve it.
8. **You should see:** "Published.", and your browser opens the **Actions** page on GitHub.

Prefer typing? These four commands do the same thing:

```
git switch main
git pull origin main
git merge --no-ff --no-edit portfolio-redesign
git push origin main
```

## 5. Confirm the deploy and see the live change

1. On the **Actions** page (https://github.com/saisuseelmohan2003/saisuseelmohan2003.github.io/actions), click the top run named **Deploy to GitHub Pages**.
2. Wait 2 to 3 minutes. **You should see** two jobs, **build** and **deploy**, each with a green tick (✓).
3. Open https://saisuseelmohan2003.github.io/ and press **Ctrl+Shift+R** (reloads without the browser's saved copy).
4. **You should see** the same page you previewed in step 3.

## 6. Make future edits

After step 4 you are on `main`, which is where future edits go.

| To change | Edit this file |
|---|---|
| Any words or figures (hero, case studies, projects, skills) | `src\data\site.ts` (a new figure also needs step 8) |
| The case-study diagrams ("How it flows") | `src\data\pipelines.ts` |
| Your resume | `resume\Sai_Suseel_Mohan_Saride_Resume.tex`, then rebuild it (step 7) |
| Colours, sizes, spacing | `src\styles\global.css` (advanced) |

1. Open the file in **Notepad** (right-click it, **Open with**, **Notepad**). Change only the text between the quotes, and save with **Ctrl+S**. Every figure must match a line on your resume.
2. Preview: double-click **`preview-site.cmd`** (step 3).
3. Publish: double-click **`publish-site.cmd`**, describe the change, press **Y** at the end (step 4).
4. Confirm on the Actions page (step 5).

If you ever edit a file directly on github.com, run `publish-site.cmd` before you edit on your computer again: it fetches GitHub's copy first.

## 7. Update your resume

The resume is written in LaTeX (`resume\Sai_Suseel_Mohan_Saride_Resume.tex`) and turned into a PDF with a free tool called Tectonic.

**Important: some files are not saved to GitHub.** They exist only on this computer. Copy them to a USB drive or cloud folder now and then, or you can lose them:
- the whole `resume` folder;
- `CONTENT.md`;
- `scripts\resume-numbers.mjs`;
- `Resume_Metrics_Explained.docx`.

The site's number checks (section 8) need `CONTENT.md` and `resume-numbers.mjs`.

Once only: install Tectonic. In PowerShell run `scoop install tectonic` (if `scoop` is missing, first run `irm get.scoop.sh | iex`). The checker in step 4 below also needs Python with three packages: `python -m pip install pymupdf pypdf pdfminer.six`.

1. Make a backup copy of the `.tex` file (for example `resume\backup-<date>\`).
2. Open the `.tex` file in Notepad. Change only the text inside `\resumeItem{...}` (one bullet each) or the summary paragraph. Write `\%` for a percent sign and `\&` for an ampersand. Lines that start with `%` are notes to yourself (for example `% TODO`); they never appear in the PDF.
3. Build the PDF. In PowerShell, in the `resume` folder: `tectonic -X compile Sai_Suseel_Mohan_Saride_Resume.tex`
4. Check it: `python verify_resume.py Sai_Suseel_Mohan_Saride_Resume.pdf --tex Sai_Suseel_Mohan_Saride_Resume.tex`
   - **You should see** `RESULT: ALL PASS` and `pages check: PASS (1)`.
   - Always include the `--tex` part. Without it, the checker cannot read your bullets and reports false failures.
   - If a bullet runs to 3 lines or the PDF reaches 2 pages, shorten that bullet and repeat item 3 of this list.
   - The checker holds its own copy of your summary and of your employers and job titles in `verify_resume.py`. In Notepad press **Ctrl+F** and search for `SUMMARY =`, `EMPLOYERS =` and `ROLES =`. If you change any of those in the resume, change them there too. Otherwise the checker reports "summary verbatim" or "grouping" failures.
5. Open the PDF and read it once.
6. Copy the PDF to the two places the site and you use, keeping these exact names:
   - `public\resume.pdf` (the copy the website serves)
   - `Sai_Suseel_Mohan_Resume_Latest.pdf` (in the main folder)
7. If you changed a figure that also appears on the site, change it in `src\data\site.ts` too (section 8), then preview and publish (sections 3 and 4).

Resume rules the checker enforces:
- one page;
- every bullet starts with a different past-tense verb;
- exactly one **bold** figure per bullet and at most 3 figures;
- at most 2 lines per bullet;
- money written as "Rs." with Cr or Lakh, one unit per range.

## 8. Add or change a figure on the site

Every number on the site must trace to a source. The check in this step blocks any number it cannot trace.

1. Write the figure in `src\data\site.ts`, inside the right project (Reliance or Aukera).
2. Add a row for it to the **NUMBERS** table in `CONTENT.md`. Give it the figure exactly as shown (for example `91.7%`), the employer (`reliance`, `aukera` or `general`), and where it comes from.
3. Add the same figure to `scripts\resume-numbers.mjs`, in the `claims` list, with a short quote of its source.
4. Run these in PowerShell, in the main folder:
   - `npm run build`
   - `node scripts\check.mjs mycheck`
   - `node scripts\v3-only.mjs`

   **You should see** `"numbersUnmapped": []` at the end of the check. V3 lists any number it cannot match to an employer. Twelve old items are known and harmless (01 to 04, 100, 70%, 90 and 97.5% from split ranges). Anything else needs a NUMBERS row.

## 9. Common problems and their fixes

| Problem | Fix |
|---|---|
| **"Git is not installed" or "Node.js is not installed"**, or PowerShell says `'git' is not recognized`. | Do step 1, then close and reopen the window. |
| **The build stops with a font download error** (it mentions Fontshare or `fetch-fonts`). | The build downloads the Switzer font when it is missing. Connect to the internet and run the file again. If GitHub's build shows this error, open **Actions**, click the red run, then **Re-run jobs**, then **Re-run all jobs**. |
| **The run in the Actions tab has a red ✗.** | Click the run, then the job with the ✗ (**build** or **deploy**), and read the red lines. If **deploy** mentions Pages, open **Settings**, then **Pages**, and set **Source** to **GitHub Actions**; then **Re-run jobs**, **Re-run all jobs**. If **build** failed, double-click `preview-site.cmd` to see the same error on your computer. |
| **`publish-site.cmd` says "rejected" or "fetch first".** | GitHub has a change you do not have. Run `publish-site.cmd` again: it fetches GitHub's copy first. |
| **The live site still shows the old version** after a green tick. | Press **Ctrl+Shift+R**, or wait up to 10 minutes. |
| **"Windows protected your PC"** on a `.cmd` file. | Click **More info**, then **Run anyway**. |

## 10. Go back to the previous design

Until you publish the redesign, the live site does not change. After publishing, you can bring the previous design back with these commands in PowerShell:

```
git switch main
git pull origin main
$m = git log --merges --grep="portfolio-redesign" -1 --format=%H
git revert --no-edit -m 1 $m
git push origin main
```

The third line finds the commit where the redesign was published, even if you made other edits after it. The fourth adds a new commit that undoes only that redesign; your later edits and the history stay, so you can bring the redesign back later. If the fourth line says "conflict", stop and run `git revert --abort`: nothing has changed, and the live site is untouched.
