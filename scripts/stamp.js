// Adds a content hash to every stylesheet, script and image URL in the HTML: /css/styles.css?v=1a2b3c4d
// Browsers keep these files for hours, but always ask for the HTML. Without the hash a returning visitor
// gets the new HTML with the old styles. Run it after every change in css/, js/, img/, favicon.svg or og.jpg.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const root = path.join(__dirname, "..");
const url = /((?:href|src|content)=")((?:https:\/\/lovrocus\.si)?)(\/(?:css|js|img)\/[^"?]+|\/favicon\.svg|\/og\.jpg)(?:\?v=[0-9a-f]+)?"/g;

for (const page of ["sl/index.html", "en/index.html", "index.html", "404.html"]) {
  const file = path.join(root, page), html = fs.readFileSync(file, "utf8");
  const next = html.replace(url, (all, attribute, host, asset) => {
    const hash = crypto.createHash("sha256").update(fs.readFileSync(path.join(root, asset))).digest("hex").slice(0, 8);
    return `${attribute}${host}${asset}?v=${hash}"`;
  });
  if (next !== html) fs.writeFileSync(file, next);
  console.log(page, next === html ? "up to date" : "updated");
}
