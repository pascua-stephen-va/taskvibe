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
npx --yes tsx --test src/utils/boardLogic.test.ts
npm run lint
npm run build
```

## Deploying to GitHub Pages

This repository includes a preconfigured workflow at `.github/workflows/deploy.yml` that builds the Vite bundle into `./dist` and deploys it to GitHub Pages on every push to `main`.

1. Push this repository to GitHub with `main` as your default branch.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push a commit to `main` (or trigger **Deploy TaskVibe to GitHub Pages** manually from the **Actions** tab).

### Build Configuration Notes

- `vite.config.ts` sets `base: './'` so static assets resolve properly on both custom domains (e.g., `tasks.webvi.be`) and GitHub Pages project subpaths (`https://<username>.github.io/<repo>/`).
- `.github/workflows/deploy.yml` installs dependencies with `npm install --legacy-peer-deps`, runs `npm run build`, and uploads `./dist` via `actions/upload-pages-artifact@v3`.

## Connecting Your Own Firebase Project

TaskVibe includes built-in support for **Firebase Authentication** (Google Sign-In + Email/Password) and real-time **Cloud Firestore** sync (`src/lib/firebase.ts` and `src/lib/firestoreSync.ts`). When `VITE_FIREBASE_*` environment variables are not set, the app runs smoothly using local browser storage; once configured, it switches to live Firebase Auth and Firestore automatically.

1. **Create a Firebase Project & Web App**:
   - In the [Firebase Console](https://console.firebase.google.com/), create a project and register a **Web (`</>`)** app to obtain your Firebase config values.
2. **Enable Sign-In Providers**:
   - Open **Build → Authentication → Sign-in method** and enable both **Google** and **Email/Password**.
   - Under **Authentication → Settings → Authorized domains**, add `localhost`, `<your-github-username>.github.io`, and your custom domain (e.g., `tasks.webvi.be`).
3. **Create Firestore & Deploy Security Rules**:
   - Open **Build → Firestore Database → Create database**.
   - Copy the rules from `firestore.rules` into the **Rules** tab (or deploy via `firebase deploy --only firestore:rules`).
4. **Configure Environment Variables**:
   - **Local dev**: Copy `.env.example` to `.env.local` and fill in `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID`.
   - **GitHub Pages**: Add those same `VITE_FIREBASE_*` keys under **Settings → Secrets and variables → Actions → Secrets** in your GitHub repository so `.github/workflows/deploy.yml` injects them at build time.

