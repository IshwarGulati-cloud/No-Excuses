# No Excuses
> A flower shop for people who are tired of hearing, “I forgot.”  
> Build a bouquet or admire a single bloom, then send the link before your excuse becomes a family story.
**No Excuses** is an interactive, browser-based flower experience built with vanilla JavaScript and WebGL. It lets you compose dramatic custom bouquets, add wrapping and a gift note, and share the result through a simple URL. Roses, tulips, orchids, sunflowers, lilies, gerberas, baby's breath, and solidago are rendered as point-based 3D blooms—no modeling software, no backend, and absolutely no “I was busy” accepted.
![The short version: pick flowers, add a note, share the bouquet](https://img.shields.io/badge/No-Excuses-c85a7c)
>
> https://noexucses.netlify.app/
## Why “No Excuses”?
The project takes romantic gifting and replaces indecision with satirical urgency:
- There is always a flower for the occasion.
- There is always time to open the bouquet builder.
- And now that the link is shareable, the only missing item is the delivery person.
It is playful, not preachy: part flower catalog, part bouquet designer, and part visual way to say “you were on my mind.”
## Features
### Custom bouquet builder
- Browse flowers by **Focal**, **Mass**, and **Filler** categories.
- Search the catalog and add up to 12 stems of each variety.
- Create arrangements with up to 30 flowers.
- Rotate the finished bouquet naturally with WebGL animation and pointer movement.
### Wrapping paper
Enable wrapping to add an animated 3D paper, trim, and bow. The wrapping style adapts to the bouquet:
- **Ice Blue & White Satin** for blue orchids
- **Warm Kraft & Crimson Bow** for sunflowers, red roses, and gerberas
- **Blush Matte & Gold Trim** for pink flowers, lilies, and orchids
- **Sage Linen & Champagne Bow** as the calm, tasteful fallback
### Gift notes
Add a 70-character message, choose Jojoba or Patrick Hand, and display it on a cream-colored gift tag. In shared-view mode, tap the tag to open the note.
### Single-flower pages
The project also includes full-screen standalone views for individual flowers. Every bloom uses the same point-cloud rendering style, lighting, and smooth 3D presentation.
### Shareable bouquets
Bouquet selections and options are encoded in the URL. That means the finished arrangement can be shared as a link—no account, database, or upload required.
## Flower catalog
| Category | Flowers |
| --- | --- |
| Focal | Sunflower, Lily, Orchid, Royal Navy Blue Orchid, Gerbera |
| Mass | Red Rose, White Rose, Pink Rose, Pink Tulip, White Tulip |
| Filler | Baby's Breath, Solidago |
Standalone flower pages are included for:
- [Red Rose](red-rose.html)
- [Pink Rose](pink-rose.html)
- [White Rose](white-rose.html)
- [Pink Tulip](pink-tulip.html)
- [White Tulip](white-tulip.html)
- [Sunflower](sunflower.html)
- [Lily](lilies.html)
- [Orchid](orchid.html)
- [Royal Navy Blue Orchid](royal-navy-blue-orchid.html)
- [Mixed Gerberas](mixed-gerberas.html)
- [Baby's Breath](babys-breath.html)
- [Solidago](solidago.html)
## Run locally
No package installation is required. Node.js provides the included static server.
```powershell
node serve.js
```
Open:
```text
http://localhost:3000/bouquet.html
```
The server is also available on the local network when a LAN address is detected.
You can also open `bouquet.html` directly in a browser, but the local server provides the most dependable path for sharing and testing URLs.
## Quick launch from Windows
Open the bouquet builder with a text prompt:
```powershell
node bouquet.js "sunflower, 4 red rose, 2 pink tulip, babys breath"
```
Run it without arguments to enter a bouquet interactively.
Open one standalone flower:
```powershell
node flower.js "red rose"
```
The command launches the matching local HTML file through Windows.
## Sharing and URL format
Bouquets are assembled from flower names, optional stem counts, and two options:
```text
bouquet.html?flowers=2 red rose, 3 pink tulip, babys breath&wrap=1&noteOn=1&note=No%20excuses&font=patrick
```
| Parameter | Purpose |
| --- | --- |
| `flowers` | Comma-separated flower list; counts default to one |
| `wrap` | `1` enables wrapping paper and a bow |
| `noteOn` | `1` adds a gift tag |
| `note` | Gift-note text, limited to 70 characters |
| `font` | `patrick` or `jojoba` for the note |
The viewer can rebuild or re-share the arrangement. Flower aliases such as `roses`, `lilies`, `gerberas`, and `baby's breath` are accepted when parsing the query.
## Technology
- HTML5 Canvas and WebGL
- Vanilla JavaScript
- Point-cloud petals, leaves, stems, wrapping, and decorative elements
- A custom particle/geometry engine with soft lighting and pointer-responsive motion
- Node.js HTTP static server
- Netlify static deployment configuration
- No framework, build step, runtime dependency, database, or account system
## Project structure
```text
bouquet.html          Bouquet creator and shared-view interface
bouquet/
  ui.js               Catalog, controls, sharing, and URL state
  layout.js           Flower parsing and arrangement layout
  wrap.js             Wrapping paper, bows, and gift tags
catalog.js            Shared palettes and flower geometry
engine.js             WebGL renderer and common 3D helpers
rose.js               Reusable rose rendering scene
flower.js             Windows launcher for individual flowers
bouquet.js            Windows bouquet prompt and launcher
serve.js              Local static Node.js server
*.html                Standalone flower experiences
netlify.toml          Static hosting, redirects, and security headers
```
## Deployment
The repository is ready for Netlify-style static hosting:
- Publish directory: `.` / repository root
- `/` redirects to `bouquet.html`
- Server-only JavaScript files are blocked in the Netlify redirect configuration
- Security headers are defined in `netlify.toml`
Deploy the repository root, or serve it with any static host that supports the current files and query strings.
## Browser requirements
Use a modern browser with WebGL enabled. Hardware acceleration is recommended for larger bouquets because a finished arrangement is built from thousands of point-sampled petals, stems, leaves, and wrapping particles.
## Content and privacy
- Bouquet data lives in the URL.
- The app does not use a database or persistent bouquet storage.
- The sharing button uses the native Web Share API where available and otherwise copies the URL.
- Google Fonts are requested for the bouquet interface and gift-note font options.
