[![Samson Lam](public/static/images/social-card.png)](https://samsonlam.me)

# samsonlam.me

This repo is the source of [samsonlam.me](https://samsonlam.me), a static site built with [Eleventy](https://www.11ty.dev/). The built pages ship no JavaScript and load nothing from other hosts.

## Development

Use Node 24, the version in `.nvmrc`.

```sh
npm install
npm run dev     # local server, rebuilds when a file changes
npm run build   # empties _site/ and builds the site into it
npm test        # builds, then checks the output in _site/
```

`npm test` fails if a local link or image points to a file that does not exist, and it compares file names by exact letter case. It also fails if a page contains a script or loads something from another host, or if `sitemap.xml` does not list exactly the pages that have no `noindex` tag.

## Project structure

| Path | Contents |
| --- | --- |
| `src/_data/site.js` | Title, description, URL, photo, navigation and social links |
| `src/_data/tools.js` | The tools listed on the home page |
| `src/index.njk`, `src/about.md` | Home page and About page |
| `src/404.njk`, `src/sitemap.njk` | Not-found page and `/sitemap.xml` |
| `src/_includes/layouts/` | `base.njk` wraps every HTML page; `page.njk` is the layout for prose pages such as About |
| `src/_includes/css/site.css` | The one stylesheet, plain CSS, inlined into every page |
| `public/` | Copied to the site root as is: the photo, the favicons, the link preview image and an unused logo |
| `scripts/check-links.js` | The check that `npm test` runs |
| `scripts/social-card.html` | The page the link preview image is rendered from |
| `eleventy.config.js` | Eleventy configuration |
| `netlify.toml` | Netlify build settings, headers and redirects |

## Common changes

### Add a tool

Add an entry at the end of `src/_data/tools.js` with the next number:

```js
{
  number: 3,
  name: "tool-name",
  description: "One or two sentences that say what the tool does.",
  links: [{ label: "GitHub", href: "https://github.com/samsonllam/tool-name" }],
},
```

The home page renders one panel per entry and shows the first link as the main button. The About page does not read this file, so add the tool to the Tools and Links sections of `src/about.md` by hand as well.

### Edit the About text

The text is in `src/about.md`. Each `## Heading` starts a labelled row, and `{% toolTag 1 %}` prints the small "Tool #1" tag. The home page shows two paragraphs of this text, copied by hand into `src/index.njk`, so change them in both files.

### Change the description or the photo

The description is in `src/_data/site.js`. The photo is `public/static/images/samson-lam.jpg`, a 400 x 400 JPEG. Replace it with a file of the same name and size, and strip its metadata before you commit it.

The link preview image shows both, so render it again after either change. It is a screenshot of `scripts/social-card.html`, which loads the photo from `public/` but holds its own copy of the description. Update that copy, then run this from the repo root on a Mac with Chrome:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu \
  --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 \
  --screenshot=public/static/images/social-card.png scripts/social-card.html
```

### Change colours

The colour tokens are in two blocks at the top of `src/_includes/css/site.css`: the light theme first, then the dark theme. To change the accent, set `--accent` in both blocks and check that text in `--on-accent` is still readable on it. The favicons in `public/static/favicons/` and the link preview image are fixed images and do not follow the tokens. `scripts/social-card.html` has its own copy of the light theme colours, so change them there too and render the image again.

## Deployment

Netlify builds and hosts the site with the settings in `netlify.toml`:

- Build command `npm run build`, publish directory `_site`
- Two headers on every path: `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`
- Permanent redirects to the home page from addresses of the old site: `/blog`, `/tags`, `/projects` and everything under `/blog/` and `/tags/`

Netlify takes the Node version from `.nvmrc`. The `NETLIFY_NEXT_PLUGIN_SKIP` setting is temporary: it keeps the Next.js Runtime plugin, left over from the old site, from failing the build, and it can be removed once that plugin is uninstalled in the Netlify UI.

## Licence

The code in this repo is under the MIT licence; see [`LICENSE`](LICENSE). The licence does not cover the text of the pages, the logo or the photo.
