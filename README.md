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
css/styles.css      The frame: header, intro, lists, contact, light and dark theme
js/boot.js          Applies the saved theme before paint
css/shows.css       The four main project sections, each in the look of its own app
js/site.js          Theme toggle, language memory, photo and CV checks, the 27,000 ticks, the falling carons
js/shows.js         Scroll animations of the four project sections
fonts/              Self-hosted fonts: Sofia Sans for the frame, the rest for the four apps (SIL Open Font License, see OFL.txt)
img/                Borvane HelpDesk wordmark (used as a mask), frames from the Storm Goggles videos
favicon.svg         Site icon
og.jpg              Link preview image
robots.txt          Crawler rules
sitemap.xml         English and Slovenian URLs
package.json        Local start script
```

## The frame around the projects

Everything that is not one of the four project sections is black on yellow (yellow on black in the dark theme), set in Sofia Sans Semi Condensed. All other colours belong to a project, so keep them out of `css/styles.css`.

- Both carons in the big name are separate elements that drop onto the C and the s. The same shape is every arrow on the page (`#caron` in the SVG sprite).
- The tick field in the About section is exactly 27,000 ticks: `--cols` x `--rows` in `css/styles.css`, 250 x 108 or 125 x 216 on phones. Keep the product when you change one of them.
- Storm Goggles frames are saved in `img/storm-goggles/`, so visitors load nothing from YouTube. To add a video, save a 480 x 853 webp there and add a list item in both languages.
- `og.jpg` is a screenshot of the name and the four project labels at 1200 x 630.

## Project sections

Borvane HelpDesk, Ecom Autopilot, Kalo and Kader each have a full-screen section that is pinned while you scroll. The scroll position is the timeline of its animation.

- The HTML holds the finished scene. `js/shows.js` only moves it, so the page also works without scripts and with reduced motion, where the sections are short and still.
- Every scene is drawn at a fixed size (860 x 640, on phones 360 x 600) and scaled to the free space.
- The length of a section is `--len` in `css/shows.css`, in hundredths of the screen height. The timing of single parts is in the `update` function of its scene.
- All data in the scenes is made up. Keep it that way: the apps are private.
- The text is in both `en/index.html` and `sl/index.html`, so change both.

## Photo and CV

- Put a profile photo at `photo.jpg` in the repository root. The page shows it next to the work and study list when that file is present.
- Put a CV at `cv.pdf` in the repository root. The link in the contact section stays hidden until that file is present.

Canonical URLs and the sitemap currently use `https://lovrocus.si`.
