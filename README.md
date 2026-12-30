# Lovro Čuš — portfolio

Bilingual personal site for Lovro Čuš. English is at `/en/`, Slovenian at `/sl/`. The site is static HTML, CSS, and a small script. There is no build step.

## Run locally

From the repository root:

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/en/`. `/` is the language start. If a language is already saved, it goes to `/en/` or `/sl/`.

`npm start` runs the same local server.

**After every change in `css/`, `js/`, `img/`, `favicon.svg` or `og.jpg` run `npm run build`** and commit the result. It writes a content hash into the URLs in both HTML files (`/css/styles.css?v=1a2b3c4d`). Browsers keep those files for four hours but always fetch the HTML again, so without a new hash a returning visitor sees the new page with the old styles.

## Folder structure

```text
index.html          Language start. Returning visitors with a saved language go to /en/ or /sl/
en/index.html       English page
sl/index.html       Slovenian page
404.html            Missing pages
css/styles.css      The frame: header, name and pieces, lists, contact, light and dark theme
js/boot.js          Applies the saved theme before paint
css/shows.css       The four main project sections, each in the look of its own app
js/site.js          Theme toggle, language memory, photo and CV checks, the pieces around the name, the call counter
js/shows.js         Scroll animations of the four project sections
fonts/              Self-hosted fonts: Familjen Grotesk for the frame, the rest for the four apps (SIL Open Font License, see OFL.txt)
img/                Borvane HelpDesk wordmark, used as a mask
favicon.svg         Site icon
og.jpg              Link preview image
robots.txt          Crawler rules, including AI crawlers
sitemap.xml         Language start, English and Slovenian URLs
llms.txt            Short factual summary for AI assistants
_headers            Content types for crawler files on Cloudflare Pages
scripts/stamp.js    Writes the content hashes, see above
package.json        Local start script and the hash script
```

## The frame around the projects

Everything that is not one of the four project sections is grey, set in Familjen Grotesk. All colour comes from the pieces that lie around the name and the contact, so keep other colours out of `css/styles.css`.

- A piece is a part of a scene from the project sections, copied into a link to its section (`.piece` in the HTML). Pieces keep the light colours of their app in the dark theme too (`:not(.piece)` in `css/shows.css`).
- The place, turn and size of a piece are `--x`, `--y`, `--r` and `--s` in `css/styles.css`, with their own values for phones.
- With a mouse the pieces can be dragged around. A click without a drag opens the project.
- `og.jpg` is a screenshot of the name and the pieces at 1200 x 630.

## Project sections

Borvane HelpDesk, Ecom Autopilot, Kalo and Kader each have a full-screen section that is pinned while you scroll. The scroll position is the timeline of its animation.

- The HTML holds the finished scene. `js/shows.js` only moves it, so the page also works without scripts and with reduced motion, where the sections are short and still.
- Every scene is drawn at a fixed size (860 x 640, on phones 360 x 600) and scaled to the free space.
- The length of a section is `--len` in `css/shows.css`, in hundredths of the screen height. The timing of single parts is in the `update` function of its scene.
- All data in the scenes is made up. Keep it that way: the apps are private.
- The text is in both `en/index.html` and `sl/index.html`, so change both.

## Photo and CV

- Put a profile photo at `photo.jpg` in the repository root. The page shows it in the About section when that file is present.
- Put a CV at `cv.pdf` in the repository root. The link in the contact section stays hidden until that file is present.

Canonical URLs and the sitemap currently use `https://lovrocus.si`. Search Console can be verified with a DNS TXT record on the domain, or with an HTML meta tag on `/`, `/en/` and `/sl/`.
