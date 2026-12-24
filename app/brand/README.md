# Doc Style Lens logo

The Doc Style Lens logo is an aperture: six blades that swirl around a lens. It stands for a close, focused look at a document. The brand concept sheet is in [docs/design/brand-sheet-overview.png](../../docs/design/brand-sheet-overview.png). The files in this folder are a vector redraw of that concept.

## Files

| File | Use |
| --- | --- |
| `symbol.svg` | The mark on a transparent background. Use it in the app's top bar and in documents. |
| `symbol-monochrome.svg` | The mark in one color. It takes the color of the surrounding text through `currentColor`. |
| `icon.svg` | The mark on a rounded navy tile. The browser tab and the installed app use it. |
| `icon-maskable.svg` | The mark on a full navy square, inside the area that devices don't crop. |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | PNG versions of the app icons for devices that don't use SVG icons. |
| `social-preview.png` | The 1280 × 640 pixel banner at the top of the repository README, and the image that GitHub shows when someone shares the repository link. |
| `make_logo.py` | Draws every file in this folder. |

## Change the logo

Don't edit the SVG or PNG files by hand. Change `make_logo.py`, and then run these commands from the repository root:

```sh
python3 app/brand/make_logo.py
python3 app/compile.py
python3 verify.py
```

`make_logo.py` needs Google Chrome to render the PNG files. The social preview uses Avenir Next, which comes with macOS, and falls back to Segoe UI or Helvetica Neue on other systems. Set `CHROME_PATH` if Chrome isn't in its default location. `app/compile.py` copies the files into `app/site/` and doesn't need Chrome, so every build produces the same output.

## Update the social preview

GitHub doesn't read the social preview from the repository. After you change it, upload `social-preview.png` in the repository's **Settings**, under **General** > **Social preview**.

## Colors

| Color | Value | Use |
| --- | --- | --- |
| Navy | `#102c43` | App icon tile, and the app's top bar |
| Teal | `#087c70`, `#14a394` | Top-left blade |
| Emerald | `#10b981`, `#2fcf96` | Top-right blade |
| Amber and coral | `#f8ac2a`, `#f97360` | Right blade |
| Violet | `#6d3fe0`, `#8f63f7` | Bottom-right blade |
| Blue | `#2563eb`, `#4a7df2` | Bottom-left blade |
| Cyan | `#0ea5c6`, `#2cc8e3` | Left blade |

Each blade has a light face and a shaded face. The lens repeats the six shaded colors.

## Usage

- Keep clear space around the mark of at least one-quarter of its width.
- Don't rotate, stretch, or recolor the mark, and don't add effects such as shadows.
- On a busy background, use `icon.svg`, which has its own tile.
- Write the name as **Doc Style Lens**, with three capitalized words.
