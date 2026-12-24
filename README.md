# Gill Home Construction

Home selection planner: photo-style house and kitchen views that take on the finishes chosen, the full selection schedule, an order list, sign-off and printing. Runs in the browser and works offline after the first visit.

Live site, once GitHub Pages is on: https://kf5wzd.github.io/g-home/

## First upload
1. Open the `g-home` repository, choose **Add file > Upload files**, and drag in every file from this folder (the files, not the folder). Choose Commit changes.
2. Go to Settings > Pages. Under Branch choose `main` and `/ (root)`, then Save. The link works after a minute or two.

## Files
| File | What it is |
|---|---|
| `index.html` | The app. Changes with almost every release. |
| `schedule.js` | The list of areas and selection items. |
| `sample.js` | A made-up example job, added only on request. |
| `render.js`, `render-*` | The photo-style views and the picture layers behind them. |
| `store.js` | Saves jobs in the browser. |
| `sw.js` | Offline support. |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | Home screen install. |
| `barlow-*.woff2`, `FONT-LICENSE.txt` | Lettering and its license. |

## Where jobs are kept
Only in the browser on each person's device. Nothing is sent to GitHub or anyone else. More > Save file makes a copy that More > Open file loads on another device. This repository is public, so never upload a saved job file to it.

## Updating
Upload the files the release lists, `index.html` last. People who have the app open see a banner and tap **Update now**.
