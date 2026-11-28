# Update guide: put the upgraded portfolio live

This guide is for Windows, and you do not need to be a developer. Follow the steps in order. Every command goes in **PowerShell**, opened in the project folder.

How publishing works here: the file `.github/workflows/deploy.yml` tells GitHub to build and publish the site **every time the `main` branch is pushed**. Nothing goes live until you push `main`. The upgraded site is on a separate branch called `portfolio-upgrade`, so you first preview it, then merge it into `main`, then push.

| Word | Meaning |
|---|---|
| Branch | A separate line of work. `main` is the live site; `portfolio-upgrade` holds the new version. |
| Merge | Copy the changes from one branch into another. |
| Push | Upload your local commits to GitHub. |
| GitHub Actions | GitHub's robot that builds and publishes the site after a push. |

## Before you start: open PowerShell in the project folder

1. Open **File Explorer** and go to `C:\Users\deanp\sai-site`.
2. Right-click an empty area inside the folder and click **Open in Terminal**. (On older Windows: hold **Shift**, right-click, then click **Open PowerShell window here**.)
3. Check where you are:
   ```
   git status
   ```
   **You should see** `On branch portfolio-upgrade` (or `main`) and `nothing to commit, working tree clean`.

If a command starting with `npm` says **"running scripts is disabled on this system"**, type `npm.cmd` instead of `npm` (for example `npm.cmd run dev`).

## 1. Preview the site on your computer

You need Node.js 24 or newer once (download the LTS installer from https://nodejs.org and click **Next** through it).

1. Switch to the new version:
   ```
   git switch portfolio-upgrade
   ```
2. Install the packages (first time only, about 1 minute):
   ```
   npm ci
   ```
3. Start the preview. It needs an internet connection the first time, because it downloads the Switzer font:
   ```
   npm run dev
   ```
4. Open **http://localhost:4321/** in your browser. Click through the home page, the four case studies, **All projects** and the **Resume (PDF)** button.
5. To stop the preview, click the PowerShell window and press **Ctrl+C**.

To check the exact files that will be published instead, run `npm run build` and then `npm run preview`, and open the address it prints.

## 2. Merge `portfolio-upgrade` into `main`

1. Make sure nothing is left uncommitted:
   ```
   git status
   ```
   **You should see** `nothing to commit, working tree clean`.
2. Go to `main` and bring it up to date with GitHub:
   ```
   git switch main
   git pull origin main
   ```
3. Merge the upgrade:
   ```
   git merge portfolio-upgrade
   ```
   **You should see** `Fast-forward` and a list of changed files. If an editor window opens asking for a merge message, save and close it (in Notepad: **File**, **Save**, then close the window).

## 3. Push

```
git push origin main
```

If a GitHub sign-in window opens, click **Sign in with your browser** and approve it. **You should see** a last line like `main -> main`.

## 4. Confirm the deploy and see the live change

1. Open https://github.com/saisuseelmohan2003/saisuseelmohan2003.github.io in your browser.
2. Click the **Actions** tab near the top.
3. Click the top run of **Deploy to GitHub Pages**. It is named after your latest commit message.
4. Wait about 2 to 3 minutes. **You should see** two jobs, **build** and **deploy**, each with a green tick (✓).
5. Open https://saisuseelmohan2003.github.io/ and press **Ctrl+Shift+R** to skip the browser's cache.
6. **You should see** the new first screen: your name, "AI Solutions & Business Analyst, Bengaluru", "I turn manual retail work into systems that run." and a white **Resume (PDF)** button.

The contact form is gone, so the repository variable for it is no longer used. You may remove it: **Settings** tab, **Secrets and variables**, **Actions**, **Variables** tab, then the bin icon next to `WEB3FORMS_KEY`. Leaving it does no harm.

## 5. Making future edits

All words and figures are in one file: `src/data/site.ts`. Every figure must match a line on your resume.

1. Open the file in Notepad or VS Code, change the text between the quotes, and save.
2. Preview it (step 1, from `npm run dev`).
3. Save the change in Git and publish it:
   ```
   git add -A
   git commit -m "Describe your change here"
   git push origin main
   ```
4. Confirm the deploy (step 4).

To replace the resume, save the new PDF over `public\resume.pdf`, keeping exactly that name, then do step 5.3.

If you ever edit a file directly on github.com, run `git pull origin main` on your computer before your next push.

## 6. Three common problems and their fixes

| Problem | Fix |
|---|---|
| **`npm run dev` or `npm run build` stops with a font download error** (it mentions Fontshare or `fetch-fonts`). | The build downloads the Switzer font from Fontshare every time it is missing. Connect to the internet and run the command again. If GitHub's build shows this error, open **Actions**, click the red run, and click **Re-run all jobs**. |
| **The run in the Actions tab has a red ✗.** | Click the run, then the job with the red ✗ (**build** or **deploy**), and read the lines in red. If **deploy** failed with a message about Pages, open **Settings**, then **Pages**, and set **Source** to **GitHub Actions**. Then go back to the run and click **Re-run all jobs**. If **build** failed, run `npm run build` on your computer to see the same error, fix it, commit and push again. |
| **`git push` says `! [rejected] main -> main (fetch first)`.** | GitHub has a change you do not have yet. Run `git pull --rebase origin main`, then `git push origin main` again. |

Also: if the live site still shows the old version after a green tick, press **Ctrl+Shift+R**, or wait up to 10 minutes.
