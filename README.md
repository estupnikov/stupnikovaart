# Tania Stupnikova · paintings and exhibitions

The [site](https://estupnikov.github.io/stupnikovaart/) is static. Open `index.html` directly to preview the checked-in pages. No server, database or browser framework is required. Existing page names, note anchors, the CV link and the GitHub Pages base path are preserved. Media files are now grouped under `assets/`, so old direct links to individual files may need updating.

## Make a change

Use Node.js 20 or newer with npm. From the repository root, run `npm ci` once after checkout or when the lockfile changes. Edit the sources below, then run

```sh
npm run build
npm test
git status --short
```

Commit the edited sources **and** the regenerated root HTML and `assets/site.js`. GitHub Pages can continue serving the repository root with `.nojekyll`. No change to hosting is needed. The build uses esbuild to bundle browser modules into one classic script so previews also work from disk. Changing CSS or JavaScript updates the cache keys automatically.

| To change | Edit |
| --- | --- |
| Painting title, price in euros, status, size in cm, year, packed weight or image | [src/content/paintings.json](src/content/paintings.json) |
| Story, margin notes, close-up positions and related works | [src/content/stories/](src/content/stories/) using the page slug |
| Paintings and Available now order | [src/content/wall.json](src/content/wall.json) |
| Homepage selection, exhibitions, About, Contact or Collecting | [src/content/pages/](src/content/pages/) and [page metadata](src/content/pages.json) |
| Shared header, footer, cards, painting layout | [src/templates/](src/templates/) |
| Contact email or public site URL | [src/config.js](src/config.js) |
| Viewer, navigation, notes and exhibition interactions | [src/browser/](src/browser/) |
| Shipping tables, estimates, instalments and email drafts | [src/browser/orders/](src/browser/orders/) |
| Styles and media | [assets/](assets/) with styles in [assets/css/](assets/css/) |

### Update availability

Set `status` to `available`, `reserved` or `sold`. Keep the actual price even after a sale. The same record controls cards, detail pages, shipping eligibility and the Available now list. Confirm a hold manually before marking it reserved. Opening a request only prepares an email draft.

### Add a painting

1. Copy a similar record in `paintings.json`. Choose a unique lowercase, hyphenated `slug` and a new numeric `image` ID. Set `width` and `height` to the full image dimensions in pixels. Use `size` for the physical dimensions and `kg` for packed weight in whole kilograms from 1 to 10.
2. Place the original `ID.webp`, `ID-400.webp` and, for originals wider than 800 pixels, `ID-800.webp` in `assets/paintings/`.
3. Copy a standard story such as [Uprooted](src/content/stories/uprooted.json) into `src/content/stories/SLUG.json`. Edit the paragraphs, notes, close-ups and related slugs. Paragraphs support trusted HTML for links and italics. The illustrated duck notes have their own SVG and positions.
4. Insert the slug once in `wall.json`. Use `{{card SLUG}}` in a page fragment for a featured card. Optional variants include `{{card SLUG hero}}` and `{{card SLUG wide}}`. Append `lazy` for cards below the fold.
5. Build and test. Open the painting at mobile and desktop widths. Check the image, notes, zoom, shipping and email preview.

### Verify and publish

`npm test` checks local links, anchors, assets, availability, shipping, message formatting and whether generated files are current. It leaves files untouched. If a page is retired, remove its old root HTML explicitly and update referring links. The build never deletes pages.

The static `404.html` uses the project base path so nested missing URLs can load their assets. If the site moves, update that path along with `src/config.js`. The existing `noindex` metadata is retained.

`artwork.html` is the older, unlinked prototype shell. [legacy/](legacy/) preserves its styling, earlier catalog, original images and historical review notes. Current painting pages use the slug-based URLs. The PDF stays at the root to preserve existing download links.
