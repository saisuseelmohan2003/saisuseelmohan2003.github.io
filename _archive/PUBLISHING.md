# Publish your portfolio for free (GitHub Pages)

This guide takes you from a folder on your Windows 11 PC to a live website at **https://saisuseelmohan2003.github.io**. It assumes you have never used Git or GitHub. Every step has a time estimate, the exact buttons to click, text you can copy, and a "You should now see" check so you know it worked.

**Cost:** 0 rupees. The only optional paid thing is your own domain name (see the custom domain section near the end).

**Time:** about 45 minutes the first time, most of it waiting for installs and GitHub. Later updates take about 5 minutes.

An HTML copy of this guide, `PUBLISHING.html`, sits next to this file. Double-click it to open it in your browser. It has a **Copy** button on every block of text you need to paste.

If you are using this guide for a copy of the site under a different GitHub account, replace `saisuseelmohan2003`, the name, and the email address everywhere you see them.

> [!WARNING]
> **Everything you push (upload) to a public repository (your project's online home on GitHub) is public, and it stays public in the history.** Anyone in the world can read every file, and deleting a file later does not remove it from earlier saves (commits). Copies can already exist in forks, caches and search engines. Never push passwords, access tokens, private notes, or files with private details. Step 7 checks exactly what will be uploaded before anything leaves your computer. Also note that `public/resume.pdf` is meant to be public, and the PDF shows the phone number printed on it.

## Contents

- [Words you will meet](#words-you-will-meet)
- [Before you start: open a terminal in the project folder](#before-you-start-open-a-terminal-in-the-project-folder)
- [Step 1. Install Git](#step-1-install-git)
- [Step 2. Tell Git who you are](#step-2-tell-git-who-you-are)
- [Step 3. Get the contact form key](#step-3-get-the-contact-form-key)
- [Step 4. Create the empty repository on GitHub](#step-4-create-the-empty-repository-on-github)
- [Step 5. Turn on GitHub Pages](#step-5-turn-on-github-pages)
- [Step 6. Add the form key as a variable](#step-6-add-the-form-key-as-a-variable)
- [Step 7. Check what will be uploaded](#step-7-check-what-will-be-uploaded)
- [Step 8. Save and upload your files](#step-8-save-and-upload-your-files)
- [Step 9. Watch GitHub build your site](#step-9-watch-github-build-your-site)
- [Step 10. Check the live site](#step-10-check-the-live-site)
- [Step 11. Share it](#step-11-share-it)
- [Updating the site later](#updating-the-site-later)
- [Update your resume](#update-your-resume)
- [Preview on your own computer](#preview-on-your-own-computer)
- [Take the site down (unpublish)](#take-the-site-down-unpublish)
- [Optional: your own domain](#optional-your-own-domain)
- [If something goes wrong](#if-something-goes-wrong)
- [Fonts and credits](#fonts-and-credits)

## Words you will meet

| Word | Plain meaning |
|---|---|
| Terminal | A window where you type commands instead of clicking. On Windows 11 yours is PowerShell. |
| Git | A free program that records every version of your files, so nothing is lost. |
| Repository (repo) | Your project folder plus its recorded history. GitHub keeps a copy online. |
| Commit | One saved snapshot of the project, with a name, a date and a short message. |
| Push | Upload your commits from your PC to the repository on GitHub. |
| Branch | One line of history. Yours is called `main`, and GitHub publishes from it. |
| GitHub Actions | GitHub's free robot. When you push, it builds your site for you. |
| GitHub Pages | GitHub's free web hosting. It serves the site that Actions built. |
| Variable | A named setting stored on GitHub. Yours holds the contact form key. |

## Before you start: open a terminal in the project folder

**Time:** 2 minutes.

You need a free GitHub account. If you do not have one, sign up at https://github.com/signup and confirm the email GitHub sends you. This guide assumes the username `saisuseelmohan2003`.

A **terminal** is a window where you type commands. You will use it for every command in this guide. It must be opened inside the project folder, the one that contains `package.json` and the `src` folder.

1. Open the project folder in File Explorer.
2. Click once on the address bar at the top of the window (where the folder path is shown). The path turns into editable text.
3. Type `powershell` and press **Enter**.

A window opens with a prompt that starts with `PS` and ends with the folder path. You are in the right place. Another way: right-click an empty area inside the folder and choose **Open in Terminal** (on some PCs it is under **Show more options**).

To run a command, copy it from this guide, click in the terminal window, paste with **Ctrl+V** or a right-click, and press **Enter**. Do not copy the `PS C:\...>` prompt itself. If Windows warns that you are pasting several lines, choose **Paste anyway**. Lines run one after another.

Check that you are in the right folder:

```powershell
dir package.json
```

**You should now see:** a small table with one row named `package.json`.

```text
    Directory: C:\...\sai-site

Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
-a----        27-11-2026     10:00            538 package.json
```

If you see `Cannot find path ... because it does not exist`, you opened the wrong folder. Close the window and try again from the folder that contains `package.json`.

## Step 1. Install Git

**Time:** 5 to 10 minutes.

**Git** is the free program that records your project's history and uploads it to GitHub. Check whether it is already installed:

```powershell
git --version
```

If that prints `git version 2.` and more numbers, skip to the checkpoint. If it says `git` is not recognized, install it:

```powershell
winget install --id Git.Git -e --source winget --accept-source-agreements --accept-package-agreements
```

Windows may ask "Do you want to allow this app to make changes?". Click **Yes**. If `winget` is not recognized, download **Git for Windows** from https://git-scm.com/download/win instead, run it, and click **Next** on every screen. The defaults are fine.

Now **close the terminal window and open a new one** (see the section above). Windows only finds newly installed programs in a new window. Then run:

```powershell
git --version
```

**You should now see:** one line like the one below. Your numbers may differ.

```text
git version 2.56.1.windows.1
```

### Optional: install Node.js (only to preview the site on your PC)

Skip this unless you want to preview the site before publishing. GitHub builds the site for you, so publishing does not need Node.js on your PC. **Node.js** is the program that builds the site. GitHub builds it with Node 24, and that is the version the site was tested on.

```powershell
winget install --id OpenJS.NodeJS.LTS -e --source winget --accept-source-agreements --accept-package-agreements
```

Close the terminal, open a new one, then run:

```powershell
node --version
npm.cmd --version
```

**You should now see:** two lines, each a version number. The first starts with `v`. If a newer long-term-support version of Node causes trouble in the preview, install Node 24 from https://nodejs.org/en/download instead.

In Windows PowerShell, always type `npm.cmd` instead of `npm`. Plain `npm` can stop with "running scripts is disabled on this system".

## Step 2. Tell Git who you are

**Time:** 3 minutes.

Git stamps every commit with a name and an email address. Without them your first commit fails with "Author identity unknown". On a public repository that name and email become public in every commit, forever.

GitHub gives you a private "noreply" address, so your real inbox stays hidden. Yours is `130822524+saisuseelmohan2003@users.noreply.github.com`. First make GitHub protect it:

1. On https://github.com, click your profile picture (top right), then **Settings**.
2. In the left sidebar, under **Access**, click **Emails**.
3. Tick **Keep my email addresses private**.
4. Tick **Block command line pushes that expose my email**.
5. Check that the noreply address shown on that page matches the one above.

**You should now see:** both boxes ticked, and your noreply address on the page.

Now tell Git. Run these two lines:

```powershell
git config --global user.name "Sai Suseel Mohan Saride"
git config --global user.email "130822524+saisuseelmohan2003@users.noreply.github.com"
```

Check them:

```powershell
git config --global --list
git config user.email
```

**You should now see:** the first command lists at least these two lines (you may see others too). The second prints the email on its own line.

```text
user.name=Sai Suseel Mohan Saride
user.email=130822524+saisuseelmohan2003@users.noreply.github.com
130822524+saisuseelmohan2003@users.noreply.github.com
```

## Step 3. Get the contact form key

**Time:** 3 minutes.

The contact form on your site sends messages through a free service called Web3Forms. It needs an **access key**. Without one, the form tells visitors to email you instead.

1. Go to https://web3forms.com.
2. Find **Create your Access Key**, type `saisuseelmohan@gmail.com`, and click the button to create the key.
3. Open the Gmail inbox for that address and find the email from Web3Forms. If it is not in your inbox after a few minutes, check **Spam**.
4. Copy the **access key**: a long code made of letters, digits and dashes. Paste it into Notepad for now. Do not save it inside the project folder.

**You should now see:** the key in Notepad. Visitor messages will arrive at `saisuseelmohan@gmail.com`. If Web3Forms asks you to confirm anything, follow the instructions in its email.

Good to know:

- The key is public by design. It ends up in your website's code, and anyone can read it. All it does is let someone send a message to your inbox, not read it. Locking a key to one website is a paid Web3Forms feature, so skip it.
- The free plan allows a limited number of messages each month (currently 250). Check https://web3forms.com/pricing for today's number.
- You can skip this step. The form then shows a message asking visitors to email you directly. Add the key later with Step 6, then re-run the deploy (see the troubleshooting table).

## Step 4. Create the empty repository on GitHub

**Time:** 3 minutes.

A **repository** (repo) is your project plus its history. This step creates an empty one on GitHub.

1. Sign in at https://github.com.
2. Click the **+** icon at the top right (its tooltip says "Create something new"), then **New repository**. You can also go straight to https://github.com/new.
3. **Owner:** `saisuseelmohan2003`.
4. **Repository name:** type exactly `saisuseelmohan2003.github.io`, all lowercase. A repository named `<username>.github.io` is the one GitHub publishes at `https://<username>.github.io`. Any other name publishes at a sub-path and breaks this site's links.
5. **Visibility:** choose **Public**. On the free plan, GitHub Pages only works for public repositories.
6. Leave **Add README** switched **Off**. Also leave the **.gitignore** and **license** menus on "No". The repository must be completely empty, because this folder already has its own `README.md`.
7. Click **Create repository**.

**You should now see:** a page titled `saisuseelmohan2003/saisuseelmohan2003.github.io` with a "Quick setup" box showing this address, and no list of files:

```text
https://github.com/saisuseelmohan2003/saisuseelmohan2003.github.io.git
```

GitHub changes its layout from time to time. If a label differs slightly, look for the closest match.

## Step 5. Turn on GitHub Pages

**Time:** 1 minute.

**GitHub Pages** is GitHub's free web hosting. Tell it that your own workflow (GitHub Actions) will deliver the site.

1. In your repository, click the **Settings** tab near the top. If you cannot see it, open the **...** menu and click **Settings**.
2. In the left sidebar, under **Code, planning, and automation**, click **Pages**.
3. Under **Build and deployment**, find **Source** and choose **GitHub Actions**.
4. GitHub may show cards for suggested workflows such as Jekyll or Static HTML. Ignore them. Do not click **Configure**, because the project already has its own workflow in `.github/workflows/deploy.yml`.

**You should now see:** **Source** set to **GitHub Actions**. There is no live-site message yet. It appears after the first successful deploy.

## Step 6. Add the form key as a variable

**Time:** 2 minutes. Skip this step if you skipped Step 3.

A **variable** is a named setting stored on GitHub. The build reads yours to put the form key into the site. Add it now, before your first upload, so the first build already has the key.

1. In your repository, click **Settings**.
2. In the left sidebar, under **Security**, click **Secrets and variables**, then **Actions**.
3. Click the **Variables** tab.
4. Click **New repository variable**.
5. **Name:** `WEB3FORMS_KEY` (capital letters, exactly like this).
6. **Value:** paste the key from Step 3.
7. Click **Add variable**.

You use a variable and not a secret because the key is public by design.

**You should now see:** on the **Variables** tab, a table of repository variables with one row named `WEB3FORMS_KEY`.

## Step 7. Check what will be uploaded

**Time:** 3 minutes.

> [!WARNING]
> **Do this check before your first upload, and again whenever you add new kinds of files.** Once something is pushed, it is public and stays in the history. A file that is not in your project folder cannot leak. A file that is in the folder but not listed in `.gitignore` will be uploaded.

Open a terminal in the project folder. First turn the folder into a Git repository and name the branch `main`:

```powershell
git init
git branch -M main
```

**You should now see:** the first command prints one of these. A paragraph of `hint:` lines about the name `master` may follow the first. It is harmless.

```text
Initialized empty Git repository in C:/.../sai-site/.git/
Reinitialized existing Git repository in C:/.../sai-site/.git/
```

The second command prints nothing. A **branch** is one line of history, and GitHub publishes from `main`.

Now list what Git would upload. `-n` means dry run: nothing is changed, it only shows what would happen.

```powershell
git add -n .
```

**You should now see:** one line per file, each like `add 'src/pages/index.astro'`. These must be in the list:

- `.github/workflows/deploy.yml`, `.gitignore`, `package.json`, `package-lock.json`, `astro.config.mjs`
- `README.md`, `PUBLISHING.md`, `PUBLISHING.html`
- `public/resume.pdf`
- `scripts/fetch-fonts.mjs`
- many files under `src/`

If this prints nothing, a commit already exists, so every file is already saved. Run `git ls-files` instead, which lists the same files without the `add` prefix.

None of these may appear: `.claude`, `.mcp.json`, any `.env` file, `CONTENT.md` (or other project notes such as `CLAUDE.md`, `DESIGN.md`), the `qa` folder, `node_modules`, `dist`, and **any Switzer font file** (anything with `switzer` in its name). Let the computer check this for you. This command looks at every file that is saved or would be saved, so it works whether or not a commit exists:

```powershell
$bad = git ls-files --cached --others --exclude-standard | Select-String -Pattern "switzer|\.claude|\.mcp|\.env|\.handoff|CLAUDE\.md|CONTENT\.md|DESIGN\.md|RUBRIC|SCORECARD|node_modules|qa/|dist/" | ForEach-Object { $_.Line }
if ($bad) { $bad; "STOP: the lines above must not be uploaded." } else { "OK: nothing private is listed." }
```

**You should now see:** `OK: nothing private is listed.` If you see `STOP` instead, the lines above it name the files that would be uploaded. Do not continue. Open `.gitignore` in Notepad, add the name of each offending file on a new line (add a `/` after a folder name), and save. If the file was never saved in a commit, run the check again until it says `OK`. If it was already saved in a commit, adding it to `.gitignore` is not enough: use "Make one clean commit before you push" in the troubleshooting section, then run the check again.

Now see what Git ignores:

```powershell
git status --ignored --short
```

**You should now see:** two groups of lines. Lines starting with `??` are new files that will be uploaded. Lines starting with `!!` are ignored and stay on your computer. Your list will differ a little from this shortened example. If a commit already exists, the `??` group may be empty or shorter, because those files are already saved. Only the `!!` group matters then.

```text
?? .github/
?? .gitignore
?? PUBLISHING.html
?? PUBLISHING.md
?? README.md
?? astro.config.mjs
?? package-lock.json
?? package.json
?? public/
?? scripts/
?? src/
?? tsconfig.json
!! .claude/
!! .env.example
!! .mcp.json
!! CONTENT.md
!! dist/
!! node_modules/
!! public/fonts/switzer-var.woff2
!! qa/
!! src/assets/fonts-ttf/Switzer-Medium.otf
!! src/assets/fonts-ttf/Switzer-Regular.otf
!! src/assets/fonts-ttf/Switzer-Semibold.otf
```

Rules for reading it: every private name you have (such as `.claude/`, `.mcp.json`, `CONTENT.md`, `qa/`, `node_modules/`) must be on a `!!` line, never on a `??` line. Switzer font files show up as `!!` only after the first build, because they are downloaded on your PC and not stored in the repository. Do not hunt for them if they are missing.

## Step 8. Save and upload your files

**Time:** 5 minutes.

This step saves a snapshot (a **commit**) and uploads it (a **push**) to GitHub. The first upload also signs you in.

### 8a. Stage and commit

To **stage** files means to pick them for the next snapshot. This stages everything that Step 7 showed with `??`:

```powershell
git add .
```

**You should now see:** possibly many lines like the one below, or nothing at all. They are harmless. They only say that Windows and Git use different line endings, and Git handles that for you.

```text
warning: in the working copy of 'package.json', LF will be replaced by CRLF the next time Git touches it
```

Now save the snapshot:

```powershell
git commit -m "Launch portfolio"
```

**You should now see:** a line starting with `[main (root-commit)` and ending with the commit message, followed by a count of files:

```text
[main (root-commit) 4ab8d0a] Launch portfolio
 43 files changed, 11235 insertions(+)
```

The code after `root-commit` and the numbers will be different. A list of `create mode` lines follows, one per file. Two other results are possible:

- `Author identity unknown` means Step 2 was skipped. Do Step 2, then run the commit again.
- `nothing to commit, working tree clean` means a commit already exists. That is fine. Carry on.

Check that the commit carries your noreply address, not a private one:

```powershell
git log --format="%an <%ae>"
```

**You should now see:** one line per commit, all like this one. If any line shows another email, fix it with "Make one clean commit before you push" in the troubleshooting section before you continue.

```text
Sai Suseel Mohan Saride <130822524+saisuseelmohan2003@users.noreply.github.com>
```

### 8b. Connect to GitHub

`origin` is the nickname Git uses for your repository on GitHub. This command prints nothing:

```powershell
git remote add origin https://github.com/saisuseelmohan2003/saisuseelmohan2003.github.io.git
```

If it says `error: remote origin already exists`, run this instead:

```powershell
git remote set-url origin https://github.com/saisuseelmohan2003/saisuseelmohan2003.github.io.git
```

Check it:

```powershell
git remote -v
```

**You should now see:** two lines, ending in `(fetch)` and `(push)`, with the address of your repository.

### 8c. Push

```powershell
git push -u origin main
```

The first time, you have to sign in. Three screens appear one after another. Their wording can differ a little between Git versions:

1. **A small window**, probably titled "Connect to GitHub", opens (look in the taskbar if you do not see it). Click **Sign in with your browser**.
2. **Your browser opens** on github.com. Sign in with your GitHub username and password and the 2-factor code if you use one. GitHub then asks you to authorize Git Credential Manager. Click **Authorize**.
3. **A page says sign-in worked** and you can close the tab. Go back to the terminal, which carries on by itself.

Windows remembers you, so later pushes do not ask again.

**You should now see:** progress lines, ending with these two (the middle lines and the numbers will differ):

```text
To https://github.com/saisuseelmohan2003/saisuseelmohan2003.github.io.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```

Refresh your repository page on github.com. It now lists your files.

### If the sign-in window does not work: use a personal access token

If no window appears, or you see `Authentication failed`, use a **personal access token**. It is a long password made just for Git.

1. On github.com, click your profile picture, then **Settings**.
2. At the bottom of the left sidebar, click **Developer settings**.
3. Click **Personal access tokens**, then **Tokens (classic)**.
4. Click **Generate new token**, then **Generate new token (classic)**.
5. **Note:** `publish portfolio`. **Expiration:** 30 days.
6. Tick **repo** and also **workflow**. The project contains a workflow file, and GitHub refuses to accept it without the `workflow` permission.
7. Click **Generate token** and copy the token now. GitHub shows it only once.
8. Run `git push -u origin main` again. The sign-in window may come back. If it offers a **Token** option, choose it and paste the token. Otherwise Git asks in the terminal: when it asks for **Username**, type `saisuseelmohan2003`. When it asks for **Password**, paste the token and press **Enter**. Nothing appears while you paste. That is normal.

Treat the token like a password. Never put it in a file in the project. After your site is live, delete the token on the same page.

## Step 9. Watch GitHub build your site

**Time:** 3 minutes, sometimes up to 10.

1. In your repository on github.com, click the **Actions** tab.
2. Click the top run of the workflow **Deploy to GitHub Pages**. Each run is named after its commit message, so yours is called **Launch portfolio** if you made the commit in Step 8.
3. Wait. A yellow dot turns into a green tick. The first run installs the tools, downloads the Switzer font from Fontshare, builds the site, and then publishes it.

**You should now see:** a green tick on the run, with two finished jobs, **build** and **deploy**. In the **deploy** job there is a link, `https://saisuseelmohan2003.github.io/`. If you skipped Step 6, the run also shows a yellow warning titled **Contact form not connected**. That is expected until you add the key.

If the run is red, do not panic. See "If something goes wrong". The most common cause is fixed with one click.

## Step 10. Check the live site

**Time:** 5 minutes.

Open https://saisuseelmohan2003.github.io. GitHub can take up to 10 minutes after the green tick to serve it. Check:

- The home page, all four case studies and the archive page load.
- Press **Ctrl+K** and the command palette opens.
- `/resume.pdf` opens your resume. Look at the PDF: it shows the phone number printed on it, and so does every copy that people download.
- Send a test message through the contact form. A confirmation starting with "Sent" appears under the form. Within a minute or two the message arrives at `saisuseelmohan@gmail.com`. Check **Spam** if it does not.

**You should now see:** every item above working. If the page looks old or broken, press **Ctrl+Shift+R** to reload it without the cache.

## Step 11. Share it

**Time:** 5 minutes.

- Put the link in your LinkedIn **Featured** section and under **Contact info**, **Website**.
- Add it to your resume header and your GitHub profile.
- Paste the link into https://www.opengraph.xyz to see the preview image people get when they share your link. Social sites cache previews, so a new image can take a while to appear.

**You should now see:** your site's name and preview image on the opengraph.xyz result page.

## Updating the site later

**Time:** 5 minutes each time.

All your text and numbers live in one file: `src/data/site.ts`. Open it in Notepad or any editor, change the text, and save. Then open a terminal in the project folder and run these three lines, one at a time:

```powershell
git add .
git commit -m "Update copy"
git push
```

**You should now see:** the last command ends with a line like `main -> main`. In the **Actions** tab, a new run starts and turns green in about 3 minutes. Then your change is live. Reload with **Ctrl+Shift+R**.

If you edited a file on github.com, run `git pull --rebase origin main` before `git push`. If you added the form key (Step 6) after the first deploy, open the **Actions** tab, click the latest run, and click **Re-run all jobs**.

## Update your resume

**Time:** 5 minutes.

1. Export your new resume as a PDF and copy it into the `public` folder of the project. Replace the old file. The new file must be named exactly `resume.pdf`.
2. Open `src/data/site.ts`, search for `Updated`, and change the month and year (it appears in more than one place).
3. Remember that the PDF shows the phone number printed on it, and that it is public. Remove the number from the PDF first if you do not want it public. Old versions of the file stay in the repository history.
4. Run the three lines from "Updating the site later".

**You should now see:** `git status --short` lists ` M public/resume.pdf` before you commit, and the live `/resume.pdf` shows the new file after the deploy.

## Preview on your own computer

**Time:** 10 minutes the first time. Needs Node.js from Step 1.

This shows the site on your PC before you publish. Open a terminal in the project folder and run these lines one at a time:

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run dev
```

`npm ci` installs the libraries the site needs into a `node_modules` folder. Git ignores that folder. `npm run build` builds the site. It first downloads the Switzer font from Fontshare automatically, so the first build needs an internet connection. Later builds skip the download. `npm run dev` starts the preview.

**You should now see:** a line with a local address, probably `http://localhost:4321/`. Open it in your browser. To stop the preview, click in the terminal and press **Ctrl+C**.

## Take the site down (unpublish)

**Time:** 3 minutes.

Pick one.

**Option A: take the site offline and keep the repository.**

1. In the repository, click **Settings**, then **Pages**.
2. Next to **Your site is live at**, click the three dots, then **Unpublish site**.
3. Stop the next push from putting it back. Click the **Actions** tab, choose **Deploy to GitHub Pages** in the left list, open the **...** menu at the top right, and click **Disable workflow**.

To bring the site back, click **Enable workflow**, then **Run workflow**.

**Option B: make the repository private.** Click **Settings**, then **General**. Scroll to the **Danger Zone** at the bottom, click **Change repository visibility**, and choose private. On the free plan GitHub Pages only serves public repositories, so the site stops being served.

**Option C: delete the repository.** In **Settings**, **General**, **Danger Zone**, click **Delete this repository** and type its name to confirm. This cannot be undone.

> [!WARNING]
> **Taking a site down does not take back what was already public.** Search engines, web archives and anyone who copied or forked the repository may still have it. If you pushed a password or key by mistake, treat it as leaked and change it.

## Optional: your own domain

**Time:** 30 minutes of work, then up to 24 hours of waiting.

A `.in` or `.com` name costs roughly 500 to 900 rupees a year. That is an estimate. Prices differ by seller and year, and renewals often cost more. It is the only paid thing here, and you can skip it. Your free address keeps working either way.

**1. Buy the domain** from a seller of your choice.

**2. Verify the domain first.** This stops anyone else from claiming it on GitHub. On github.com click your profile picture, then **Settings**, then **Pages** in the left sidebar. Click **Add a domain**, type your domain, and click **Add domain**. GitHub shows a DNS TXT record to create. Open your seller's DNS settings and create it. Its name looks like `_github-pages-challenge-saisuseelmohan2003` followed by your domain. After a few minutes (up to 24 hours), return to this page, click the three dots next to the domain, then **Continue verifying**, then **Verify**. Keep the TXT record.

**3. Add the domain to the repository.** Open the repository, then **Settings**, **Pages**. Under **Custom domain**, type your domain and click **Save**. Because you publish with Actions, GitHub adds no `CNAME` file. That is normal.

**4. Set the DNS records** at your seller. Remove any default records they added for the same name. For a bare domain such as `example.com`, create four **A** records with the host `@`, one for each of these addresses:

```dns
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

For `www`, create one **CNAME** record with host `www` and value `saisuseelmohan2003.github.io`. Do not add the repository name or `https://`. Do not create wildcard records.

**5. Wait.** DNS changes can take up to 24 hours. Open **Settings**, **Pages** again and wait for the domain check to pass.

**6. Turn on HTTPS.** Tick **Enforce HTTPS**. It can stay greyed out for up to 24 hours after the DNS records are right.

**7. Tell the site its new address.** Open `astro.config.mjs`, change the `site` value from `https://saisuseelmohan2003.github.io` to your new address (with `https://`), save, then run the three lines from "Updating the site later". This fixes the canonical links, the sitemap and the share previews.

**You should now see:** your domain opening the site over `https://`, with a padlock.

## If something goes wrong

| What you see | What it means and the fix |
|---|---|
| The first run in **Actions** is red and the **deploy** job fails with a message about Pages, a 404, or "Failed to create deployment" | Pages was not switched to **GitHub Actions** before the first run. Do Step 5. Then open **Actions**, click the red run, and click **Re-run all jobs**. |
| The **build** job is red at the `npm run build` step with a message about Switzer or Fontshare | GitHub could not download the font. Wait a few minutes and click **Re-run all jobs**. If it keeps failing, the message says what to do. |
| The **build** job is red somewhere else | Click the red step, read the last lines, and copy them when you ask for help. |
| Your address shows a 404 | The repository name must be exactly `saisuseelmohan2003.github.io`. **Source** must be **GitHub Actions**. Wait up to 10 minutes after the first green tick. |
| The site shows old content | Press **Ctrl+Shift+R**. Check that the latest run in **Actions** is green. |
| The form says "The form is not connected yet", or the run shows a yellow **Contact form not connected** warning | The variable is missing or misspelled. It must be named exactly `WEB3FORMS_KEY`. Fix it (Step 6), then **Actions**, latest run, **Re-run all jobs**. |
| The form says "Not sent" | Check the key in Step 6. Check Web3Forms for the monthly limit. Turn off ad blockers for the site. |
| `Author identity unknown` on `git commit` | Do Step 2, then run the commit again. |
| `fatal: unable to auto-detect email address` | Same cause as above: do Step 2. |
| The first `git push` says `! [rejected] main -> main (fetch first)` | The repository was created with **Add README** switched on, so it is not empty. Delete it (**Settings**, **General**, **Danger Zone**, **Delete this repository**), create it again with **Add README** Off (Step 4), then run `git push -u origin main` again. |
| A later `git push` is rejected | Something changed on GitHub that you do not have. Run `git pull --rebase origin main`, then `git push`. |
| `error: remote origin already exists` | Run `git remote set-url origin https://github.com/saisuseelmohan2003/saisuseelmohan2003.github.io.git`. |
| GitHub says the repository name already exists on your account | You created it earlier. Open https://github.com/saisuseelmohan2003/saisuseelmohan2003.github.io. If it is empty, use it and skip Step 4. If it has files you do not want, delete it (**Settings**, **General**, **Danger Zone**) and create it again. Do not pick another name: the site would be served at a sub-path and its links would break. |
| `remote: Permission to ... denied`, `Authentication failed`, or a 403 | The wrong account is signed in, or the token lacks permission. Open **Credential Manager** from the Start menu, choose **Windows Credentials**, remove the entries that start with `git:https://github.com`, and push again. |
| `refusing to allow a Personal Access Token to create or update workflow ... without workflow scope` | Your token lacks the **workflow** permission. Create a new token with both **repo** and **workflow** ticked (Step 8c). |
| `GH007: Your push would publish a private email address` | A commit carries a private email. Do Step 2, then "Make one clean commit before you push" below. |
| `git` is not recognized | Close the terminal and open a new one. If it still fails, redo Step 1. |
| `npm` says "running scripts is disabled on this system" | Type `npm.cmd` instead of `npm`. |
| A wall of `LF will be replaced by CRLF` warnings | Harmless. It is about Windows line endings. Ignore it. |
| **Enforce HTTPS** is greyed out | Wait. It can take up to 24 hours after the DNS records are correct. |

### Make one clean commit before you push

Use this only before your first successful push. Use it when a commit has the wrong author email, when a private file was already saved in a commit, or when you want a single tidy commit. It throws away your local commit history (not your files), then saves every allowed file again as one commit, using your Step 2 identity and the current `.gitignore`:

```powershell
git update-ref -d refs/heads/main
git rm -r -f --cached -q .
git add .
git commit -m "Launch portfolio"
```

Then run `git log --format="%an <%ae>"` and check that it shows one line with your noreply address. Run the check from Step 7 again too. If the wrong email is already on GitHub, it stays in the public history. The simplest cure is to do Step 2, delete the repository, create it again (Step 4), and push the clean commit.

## Fonts and credits

The site uses two fonts. Neither needs any action from you.

- **Switzer** by Indian Type Foundry, distributed free by Fontshare under the ITF Free Font License (https://www.fontshare.com/fonts/switzer). Its licence does not allow publishing the font files in a public repository, so this repository does not contain them. The build downloads them from Fontshare automatically and checks them. That is why your first local `npm run build` needs internet. If the download fails, the build stops with a message that says what to do. Never commit the Switzer files.
- **Commit Mono** by Eigil Nikolajsen, under the SIL Open Font License 1.1. The licence text is in `public/fonts/OFL-CommitMono.txt`.
