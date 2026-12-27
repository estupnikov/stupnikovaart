import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { productionUrl } from "../src/config.js";

// Keep the list of files sent to Hostinger independent of the repository root.
function* filesIn(dir) {
  if (!lstatSync(dir).isDirectory()) throw new Error("Expected a directory: " + dir);
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = dir + "/" + entry.name;
    if (entry.isDirectory()) yield* filesIn(file);
    else if (entry.isFile()) yield file;
    else throw new Error("Unexpected link or special file: " + file);
  }
}

export function publish(pages, bundle, check) {
  const files = new Map(pages);
  const links = [...pages.keys()].sort().map((file) => {
    const url = productionUrl + (file === "index.html" ? "" : file);
    return "<url><loc>" + url + "</loc></url>";
  });
  files.set(
    "sitemap.xml",
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      links.join("\n") + "\n</urlset>\n",
  );
  files.set("robots.txt", "User-agent: *\nAllow: /\n\nSitemap: " + productionUrl + "sitemap.xml\n");
  files.set(".htaccess", readFileSync("src/hostinger/.htaccess"));
  files.set("404.html", readFileSync("404.html", "utf8").replace(/<base href="[^"]+"/, '<base href="/"'));
  const cv = "Tania-Stupnikova-Statement-CV.pdf";
  files.set(cv, readFileSync(cv));
  files.set("assets/site.js", bundle);
  for (const file of filesIn("assets")) {
    if (file === "assets/site.js" || /\/\./.test(file)) continue;
    if (!/\.(css|webp|jpe?g|png|svg|ico|avif|gif|woff2?|mp4|mp3|webm|pdf)$/i.test(file))
      throw new Error("Unexpected asset type: " + file);
    files.set(file, readFileSync(file));
  }

  // Never publish stale files or silently delete a contributor's untracked work.
  if (existsSync("public")) {
    for (const path of filesIn("public")) {
      if (!files.has(path.slice("public/".length)))
        throw new Error("Remove obsolete file from public/ before publishing: " + path);
    }
  }
  for (const [file, content] of files) {
    const path = "public/" + file;
    const bytes = typeof content === "string" ? Buffer.from(content) : content;
    if (existsSync(path) && readFileSync(path).equals(bytes)) continue;
    if (check) {
      console.error(path + " is out of date. Run npm run build.");
      process.exitCode = 1;
    } else {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, bytes);
    }
  }
}
