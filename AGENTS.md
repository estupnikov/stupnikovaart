# Updating stupnikova.art

Follow [README.md](README.md) for the content map and painting checklist. Work on a branch based on the latest `main`. The owner reviews and merges pull requests.

## Editing

- Edit the catalog, stories and page fragments in `src/content/`. Update a painting's price or status in `paintings.json` once. Preserve the price when marking it sold.
- Edit templates in `src/templates/`, browser code in `src/browser/`, and styles or media in `assets/`. The root `404.html` and `src/hostinger/.htaccess` are source files.
- The build owns `public/`, the root catalog and content pages, and `assets/site.js`. Change their sources and regenerate them. Keep the GitHub Pages preview separate from the production domain. Leave `legacy/` and the unlinked prototype out of production.

## Before handing off a site change

1. Use Node.js 20+ and npm in the repository root. Run `npm ci` in a fresh environment or after a lockfile change.
2. Run `npm run build` and then `npm test`. Resolve failures before proposing a merge. If checks cannot run, report that explicitly.
3. Check `git status --short` and review the diff. Include all related generated changes in the same commit, including new media under `public/assets/`. For a retired page, verify and remove its obsolete generated files in both outputs.
4. Describe the visible changes and test results in the pull request. Leave the merge to the owner unless explicitly asked to merge.

Hostinger publishes the committed `public/` directory from `main` to `public_html`. Keep source code, credentials, development tools and tests out of that directory. Routine edits require no SSH access or hosting changes.
