# TaskVibe

Modern, responsive Kanban project management workspace (`tasks.webvi.be`) built with React, TypeScript, Tailwind CSS v4, Lucide icons, and Motion.

## Features

- **Authentication Screen**: Clean sign-in flow with Google SSO, work email & password authentication, password visibility toggle, password reset flow, workspace creation, and synced Light / Dark / Auto theme switcher.
- **Kanban Board View**: Drag-and-drop cards across columns with tilted elevation previews, dashed drop-zone placeholders, WIP limits (`3 / 4`), inline card creation, and custom lists.
- **Table & Calendar Views**: Sortable task table (by list stage or due date) and December 2026 monthly/weekly schedule grid.
- **Card Detail Modal**: Editable titles and descriptions, live checklist percentage bar, timestamped comments, attachments, custom fields, labels, move/copy/archive actions, and Slack & Google Drive sync status.
- **Command Palette (`⌘K`) & Workspace Settings**: Instant global search across cards/labels/members, team role management, automation rules, and Light / Dark / Auto theme persistence.

## Local Development

```bash
npm install --legacy-peer-deps
npm run dev
```

Run tests and production build verification:

```bash
npx --yes tsx --test src/utils/boardLogic.test.ts src/lib/firebaseConfig.test.ts src/lib/authHelpers.test.ts
npm run lint
npm run build
```

## Full Tutorial: Deploying TaskVibe to GitHub Pages with Firebase

TaskVibe includes a preconfigured GitHub Actions workflow at `.github/workflows/deploy.yml` that builds the Vite bundle into `./dist` and deploys it to GitHub Pages. Because Vite reads `VITE_FIREBASE_*` environment variables at **build time**, your Firebase keys must be configured in GitHub **before** the build workflow runs.

### Step 1: Set Up Your Firebase Project

1. Open the [Firebase Console](https://console.firebase.google.com/), create (or open) your project, and register a **Web (`</>`)** app under **Project settings → General → Your apps** to view your `firebaseConfig` values.
2. Open **Build → Authentication → Sign-in method** and enable both **Google** and **Email/Password**.
3. Open **Build → Authentication → Settings → Authorized domains** and make sure all domains where you open the app are listed:
   - `localhost` (for local development)
   - `<your-github-username>.github.io` (for GitHub Pages)
   - Any custom domain you attach (for example, `tasks.webvi.be`)
4. Open **Build → Firestore Database → Create database**, select your region, and paste the rules from `firestore.rules` into the **Rules** tab (or deploy via `firebase deploy --only firestore:rules`).
   - If you use the standard Firestore database, keep `VITE_FIREBASE_DATABASE_ID` set to `(default)` (or leave it empty). If you created a named Firestore database, enter its exact database ID.

### Step 2: Save Firebase Keys in GitHub Repository Secrets

1. On GitHub, open your repository and go to **Settings → Secrets and variables → Actions**.
2. Click the **Secrets** tab and under **Repository secrets** click **New repository secret** for each key below (paste raw values **without** surrounding quotes):
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_FIREBASE_DATABASE_ID` *(use `(default)` or your named Firestore database ID)*
3. **Do I also need to add these to `github-pages` Environment secrets?**
   No. In `.github/workflows/deploy.yml`, the `build` job reads `${{ secrets.VITE_FIREBASE_* }}` from **Repository secrets** before passing the compiled `./dist` folder to the `deploy` job (`github-pages` environment). Keeping **Environment secrets** empty is expected and works as long as the keys are saved in **Repository secrets**.

### Step 3: Enable GitHub Pages & Rebuild

1. In your GitHub repository, open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Trigger a fresh build so Vite bakes your secrets into `./dist`:
   - Push any commit to `main`, **or**
   - Go to the **Actions** tab → **Deploy TaskVibe to GitHub Pages** → **Run workflow**.
4. Once the `build` and `deploy` jobs turn green, open your published GitHub Pages URL from the workflow summary (or `https://<your-github-username>.github.io/<repo>/`).

### Step 4: Local Development vs. GitHub Pages Troubleshooting

- **AI Studio Preview vs. GitHub Pages**: GitHub Repository secrets are injected only during GitHub Actions CI builds. Opening the AI Studio preview URL will show the local-mode fallback unless `.env.local` is also present in the dev environment.
- **Added secrets after deploying?**: Adding or editing secrets in GitHub does **not** retroactively update an existing `./dist` deployment. Always re-run **Deploy TaskVibe to GitHub Pages** in the **Actions** tab after changing any `VITE_FIREBASE_*` secret.
- **`auth/unauthorized-domain` on Google Sign-In**: Double-check **Firebase Console → Authentication → Settings → Authorized domains** and ensure your `<username>.github.io` hostname (and custom domain, if used) is listed.
- **Local `.env.local` setup**: Copy `.env.example` to `.env.local` and fill in the `VITE_FIREBASE_*` keys when running `npm install --legacy-peer-deps && npm run dev` locally.

### Build Configuration Notes

- `vite.config.ts` sets `base: './'` so static assets resolve properly on both custom domains (e.g., `tasks.webvi.be`) and GitHub Pages project subpaths (`https://<username>.github.io/<repo>/`).
- `.github/workflows/deploy.yml` installs dependencies with `npm install --legacy-peer-deps`, runs `npm run build`, and uploads `./dist` via `actions/upload-pages-artifact@v3`.

