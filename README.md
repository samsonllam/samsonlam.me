# samsonlam.me

I build open source tools with AI, one at a time, and I post how each one goes.

This repo is the source of <https://samsonlam.me>. It is a static site built with [Eleventy](https://www.11ty.dev/). The built pages contain no JavaScript and load nothing from other hosts.

## Run it

Use Node 24, the version in `.nvmrc`.

```sh
npm install
npm run dev     # local server that rebuilds when a file changes
npm run build   # empties _site/ and writes the site to it
npm test        # builds the site, then checks the links and images in _site/ and the sitemap
```

The test fails if a local link or image points to a file that does not exist. File names must match letter case exactly. The test also fails if a page has no CSS, or if `sitemap.xml` does not list exactly the pages that have no `noindex` tag. A page with `noindex: true` in its front matter gets that tag, and the sitemap leaves it out.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/_data/site.js` | Site title, description, URL, photo path, navigation and social links |
| `src/_data/tools.js` | The list of tools shown on the home page |
| `src/index.njk` | Home page |
| `src/about.md` | About page |
| `src/sitemap.njk` | `/sitemap.xml` |
| `src/404.njk` | Page shown for an address that does not exist |
| `src/_includes/layouts/` | Page layouts |
| `src/_includes/css/site.css` | The one stylesheet. It is plain CSS. The build puts it into the head of every page |
| `public/` | Files copied to the site root as they are: the photo, the favicon files and the link preview image. `static/images/` also holds the old logo. No page uses the logo |
| `scripts/check-links.js` | The link check that `npm test` runs |
| `eleventy.config.js` | Eleventy settings |
| `netlify.toml` | Netlify build settings, headers and redirects |

## Add a tool

Add one entry at the end of `src/_data/tools.js` with the next number:

```js
{
  number: 3,
  name: "tool-name",
  description: "One or two sentences that say what the tool does.",
  links: [{ label: "GitHub", href: "https://github.com/samsonllam/tool-name" }],
},
```

The home page builds one panel for each entry. The first link is shown as the main button.

The About page does not read this file. To show the tool there, add these lines to `src/about.md`: `{% toolTag 3 %}` and a paragraph in the Tools section, and one link line in the Links section.

## Change the About page

The text is in `src/about.md`. The page layout has styles for these Markdown elements:

- `## Heading`: starts a new row with the heading as its label
- Paragraphs
- Lists with bullets or numbers
- A list with links in it: shown as rows of links. Use it when each item is one link
- `{% toolTag 1 %}`: the small "Tool #1" tag

Other elements, such as `### Heading`, images or tables, have no styles on this page.

The home page shows two paragraphs of the About page. They are copies, written in `src/index.njk`. If you change them in `src/about.md`, change them there too.

## Change the photo

The photo is `public/static/images/samson-lam.jpg`. The home page and the About page show it in the bottom right corner of the top panel. To replace it, save a square JPEG of 400 x 400 pixels under the same name. Remove the metadata from the file first. A photo from a phone or a camera can hold the place and the time it was taken.

A page that uses `layouts/page.njk` shows the photo if its front matter has `photo: true`.

## Change the site description

The description is in `src/_data/site.js`. The home page, the top of the About page and the link previews read it from there. The third line of this README is a copy.

## Change the colours

The colours are at the top of `src/_includes/css/site.css`, in two blocks: the first for the light theme, the second for the dark theme. To change the accent colour, change `--accent` in both blocks. Text on the accent colour uses `--on-accent`. Change it too if that text gets hard to read.

The three favicon files in `public/static/favicons/` are images of one square with a fixed colour. They do not follow these colours. `favicon.ico` and `apple-touch-icon.png` use the light accent colour, `#C2390A`. `favicon.svg` holds both accent colours as text. If you change `--accent`, edit the SVG and make the other two files again. The link preview image in `public/static/images/` is also a fixed image.

## Deploy

Netlify builds and hosts the site. It reads these settings from `netlify.toml`:

- Build command: `npm run build`
- Publish directory: `_site`
- Two headers on every path: `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`
- Redirects to the home page from addresses of the old site that no longer exist: `/blog`, `/tags`, `/projects` and everything under `/blog/` and `/tags/`

Netlify takes the Node version from `.nvmrc`.

## Licence

The code in this repo is under the MIT licence. See `LICENSE`. The licence does not cover the text of the pages, the logo or the photo.
