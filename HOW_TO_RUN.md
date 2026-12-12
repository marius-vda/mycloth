# How to run mycloth

Everything is stored on the device you use (in the browser's IndexedDB). No account or server is needed yet.

## Option A: on your computer (and your phone on the same Wi-Fi)

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/marius-vda/mycloth.git
cd mycloth
git checkout claude/project-thread-50sox7   # until the pull request is merged
npm install
npm run dev -- --host
```

- On the computer, open the `Local:` address it prints (usually http://localhost:5173).
- On your phone, open the `Network:` address it prints (e.g. http://192.168.1.20:5173). Phone and computer must be on the same Wi-Fi.

Other commands:

- `npm test` runs the automated tests.
- `npm run build` checks types and builds the production version into `dist/`.

## Option B: a link you can open anywhere (GitHub Pages)

The workflow in `.github/workflows/deploy.yml` publishes the app every time something is merged into `main`. It needs a one-time setup:

1. GitHub Pages only works on **public** repositories on a free account (private needs GitHub Pro). If you are fine with the code being public: repo **Settings → General → Danger Zone → Change visibility → Public**. Your closet photos are never uploaded; they stay on your phone.
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Merge the pull request (or open **Actions → Deploy to GitHub Pages → Run workflow**).
4. After a minute or two the app is live at **https://marius-vda.github.io/mycloth/**.

On iPhone, open it in Safari and use **Share → Add to Home Screen** for an app-like icon.

## Good to know

- **Background removal** runs inside the browser. The first time, it downloads an AI model (~40 MB, from imgly's CDN), so the first item takes a while; after that it's cached. If it is slow (over 45 s) or fails, the original photo is used and you can keep going.
- **Auto-tagging** (category, type, pattern, season) uses a free AI model (CLIP, ~90 MB from Hugging Face) that also runs on your phone. Downloaded once, then cached. No account, API key or cost. If it fails, just pick the category yourself.
- **Several items in one photo**: lay them on a plain surface with a hand's width between them. Items that touch are treated as one; use Touch up to fix.
- **Your data lives in that one browser.** Clearing Safari/Chrome website data deletes your closet. Data on your laptop and on your phone are separate. Syncing comes with accounts in a later milestone.
