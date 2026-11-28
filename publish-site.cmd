@echo off
rem Double-click to publish the portfolio: checks the build, saves your changes, moves them into main and pushes.
rem Nothing is pushed until you answer Y to the last question. Set DRYRUN=1 to only check and print the plan.
setlocal
cd /d "%~dp0"
where git >nul 2>&1 || (echo Git is not installed. Follow step 1 in UPDATE-GUIDE.md, then try again. & pause & exit /b 1)
where npm >nul 2>&1 || (echo Node.js is not installed. Follow step 1 in UPDATE-GUIDE.md, then try again. & pause & exit /b 1)
if not exist node_modules (call npm ci || (echo Install failed. Check your internet connection. & pause & exit /b 1))

echo.
echo [1/4] Checking that the site builds...
call npm run build
if errorlevel 1 (echo. & echo The build failed, so nothing was published. Read the red lines above, fix the file, and try again. & pause & exit /b 1)

for /f "delims=" %%b in ('git branch --show-current') do set "BRANCH=%%b"
echo.
echo [2/4] You are on branch "%BRANCH%". Files you changed:
git status --short
if "%DRYRUN%"=="1" (
  echo.
  echo DRYRUN: next it would save these changes, move "%BRANCH%" into main if needed, and ask before pushing.
  pause
  exit /b 0
)

echo.
set "MSG="
set /p "MSG=Describe your change in a few words (or press Enter for 'Update site'): "
if not defined MSG set "MSG=Update site"
rem Save only the site itself. Notes, QA output and anything else in the folder stay on this computer.
git add -A -- src public .github README.md UPDATE-GUIDE.md astro.config.mjs package.json package-lock.json tsconfig.json preview-site.cmd publish-site.cmd .gitignore scripts/fetch-fonts.mjs scripts/make-assets.mjs
git diff --cached --quiet || git commit -m "%MSG%"
echo.
echo Not published (other files in the folder, left as they are):
git status --short --untracked-files=normal -- . ":(exclude)src" ":(exclude)public"

if /i not "%BRANCH%"=="main" (
  echo.
  echo [3/4] Moving "%BRANCH%" into main. These saved changes will go live:
  git log --oneline main..%BRANCH%
  git switch main || goto :fail
  git pull origin main || goto :fail
  git merge --no-ff --no-edit "%BRANCH%" || goto :fail
) else (
  git pull --rebase origin main || goto :fail
)

echo.
choice /m "[4/4] Publish to the live site now"
if errorlevel 2 (echo Not published. Your changes are saved on this computer. & pause & exit /b 0)
git push origin main || goto :fail
echo.
echo Published. GitHub is building the site now (about 3 minutes).
echo The Actions page opens in your browser: wait for the green tick, then open
echo https://saisuseelmohan2003.github.io/ and press Ctrl+Shift+R.
start "" https://github.com/saisuseelmohan2003/saisuseelmohan2003.github.io/actions
pause
exit /b 0

:fail
echo.
echo Something went wrong (see the lines above). Nothing more was done.
echo Look up the message in section 6 of UPDATE-GUIDE.md.
pause
exit /b 1
