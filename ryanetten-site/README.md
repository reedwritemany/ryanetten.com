# ryanetten.com

A static site: no build step.

- `index.html`: the page
- `content.js`: speaking, music and industry entries. Edit this to grow the site.
- `assets/`: project artwork
- `brand/`: ettch logo and icon files. White for dark backgrounds, black for light, wood for bark. Use the `small` versions below about 150 px wide.
- `trunk.js`: the project names carved below it. `bark.js` draws the wood for both.
- `opening.js`: the opening, where a tree grows over the name and a chisel carves ettch into it. `lettering.js` holds its letter shapes.

## Go live

1. Push these files to the root of a public repo.
2. Settings > Pages > Deploy from a branch > `main`, `/ (root)`. Check the github.io address.
3. In your GitHub account settings, verify `ryanetten.com` under Pages.
4. In the repo's Settings > Pages, enter `ryanetten.com` as the custom domain. Do this before changing DNS.
5. At your DNS provider, replace the old website records. Leave MX and TXT records alone (email).
   - A records on `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - CNAME on `www`: `<your-github-name>.github.io`
6. Turn on Enforce HTTPS once it is offered (up to 24 hours).

## Growing the site

- Speaking and industry stay hidden until `content.js` has an entry. Then they appear.
- Each project is one `tile` in `index.html`. To link a logo, wrap it in `<a href="...">` inside the `<h2>`, as Campfire does.
- `saved-text.md` holds the project lines and other copy for a later version.
- Swap `assets/campfire.jpg` (captured from the live site) for the original artwork.
