# michaelbeda86.github.io

My portfolio: <https://michaelbeda86.github.io/>

Plain HTML, CSS and JavaScript. No framework and no build step. GitHub Pages serves the files as they are.

## Run it locally

Use the Live Server extension in VS Code, or:

```sh
python -m http.server 5501
```

Then open <http://localhost:5501>.

## Where things are

| Path | What it is |
| --- | --- |
| `index.html` | The page. Each section starts with a comment naming it. |
| `styles.css` | Colours are at the top, each written once as `light-dark(light, dark)`. |
| `index.js` | Theme, phone menu, hero wires, language switch, dust slider, stock demo and enquiry form. |
| `404.html` | Shown for addresses that do not exist. |
| `images/work/` | Screenshots of client sites, taken December 2026. |
| `images/share.jpg` | Preview image for shared links, 1200 × 630. |
| `fonts/` | Familjen Grotesk, under the SIL Open Font License. |

## Change the phone number

Search for `755143658` in `index.html` and `index.js`, and for the spaced version shown in the Contact section of `index.html`.

## Replace the hero photo

The hero wires are drawn to meet the wires in `mike-in-suit`. If you change that photo, remove the `<svg class="wires">` block from `index.html` and the "Wires" block from `index.js`.
