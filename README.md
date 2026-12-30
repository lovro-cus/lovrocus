# Lovro Čuš — portfolio

Bilingual personal site for Lovro Čuš. English is at `/en/`, Slovenian at `/sl/`. The site is static HTML, CSS, and a small script. There is no build step and no tracking.

## Run locally

From the repository root:

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/en/`. `/` redirects to the saved language, or to English.

`npm start` runs the same local server. `npm run build` does nothing else, because the files are already ready to serve.

## Folder structure

```text
index.html          Redirects to /en/ or /sl/
en/index.html       English page
sl/index.html       Slovenian page
css/styles.css      Styles, including light and dark theme
js/boot.js          Applies the saved theme before paint
js/site.js          Theme toggle, language memory, photo and CV checks
favicon.svg         Site icon
og.jpg              Link preview image
robots.txt          Crawler rules
sitemap.xml         English and Slovenian URLs
package.json        Local start script
```

## Photo and CV

- Put a profile photo at `photo.jpg` in the repository root. The page replaces the initials avatar when that file is present.
- Put a CV at `cv.pdf` in the repository root. The download link stays hidden until that file is present.

Canonical URLs and the sitemap currently use `https://lovrocus.si`.
