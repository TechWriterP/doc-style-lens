"""Draws the Doc Style Lens aperture mark as SVG from exact geometry.

Six blades sit inside a pointy-top hexagon. Each blade edge starts at a hexagon
corner and runs tangent to a central circle, which leaves a hexagonal opening
with a lens in it. Run: python3 app/brand/make_logo.py

The script writes the SVG files, then uses Chrome to render the PNG app icons.
app/compile.py copies all of them into the site, so builds don't need Chrome.
Set CHROME_PATH if Chrome isn't in its usual place.
"""
import math, os, pathlib, shutil, subprocess, tempfile

OUT = pathlib.Path(__file__).resolve().parent
NAVY = '#102c43'
C, R, RI = 64.0, 54.0, 21.0      # centre, hexagon radius, radius of the circle the blade edges touch
GAP = 3.6                        # space between blades
ROUND = 1.6                      # corner softening, drawn as a same-colour stroke
SPLIT = 0.56                     # where each blade's fold meets its outer edge
# Each blade: light face, shaded face. Clockwise from the top-left blade.
BLADES = [('#14a394', '#087c70'), ('#2fcf96', '#10b981'), ('#f8ac2a', '#f97360'),
          ('#8f63f7', '#6d3fe0'), ('#4a7df2', '#2563eb'), ('#2cc8e3', '#0ea5c6')]

def pt(a, r): return (C + r * math.cos(a), C + r * math.sin(a))
def sub(p, q): return (p[0] - q[0], p[1] - q[1])
def cross(p, q): return p[0] * q[1] - p[1] * q[0]
def meet(p, d, q, e):
    t = cross(sub(q, p), e) / cross(d, e)
    return (p[0] + t * d[0], p[1] + t * d[1])

V = [pt(math.radians(-150 + 60 * k), R) for k in range(6)]   # corners, starting top-left
alpha = math.asin(RI / R)
D = []                                                       # direction of the edge that leaves each corner
for k, v in enumerate(V):
    a = math.atan2(C - v[1], C - v[0]) - alpha               # inward, turned so the opening swirls clockwise
    D.append((math.cos(a), math.sin(a)))
Q = [meet(V[k], D[k], V[(k + 1) % 6], D[(k + 1) % 6]) for k in range(6)]

def inset(poly, g):
    """Moves every edge of a convex polygon inward by g and returns the new corners."""
    n, lines = len(poly), []
    area = sum(cross(poly[i], poly[(i + 1) % n]) for i in range(n))
    s = 1 if area > 0 else -1
    for i in range(n):
        p, q = poly[i], poly[(i + 1) % n]
        d = sub(q, p); L = math.hypot(*d)
        nrm = (-s * d[1] / L, s * d[0] / L)
        lines.append(((p[0] + g * nrm[0], p[1] + g * nrm[1]), d))
    return [meet(*lines[i - 1], *lines[i]) for i in range(n)]

def path(poly): return 'M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in poly) + 'Z'

def blades(mono=False):
    out = []
    for k in range(6):
        a, b, q = V[k], V[(k + 1) % 6], Q[k]
        tri = inset([a, b, q], GAP / 2 + ROUND / 2)
        light, dark = ('currentColor', 'currentColor') if mono else BLADES[k]
        if mono:
            out.append(f'<path d="{path(tri)}" fill="{light}" stroke="{light}" stroke-width="{ROUND}" stroke-linejoin="round"/>')
            continue
        m = (tri[0][0] + SPLIT * (tri[1][0] - tri[0][0]), tri[0][1] + SPLIT * (tri[1][1] - tri[0][1]))
        out.append(f'<path d="{path(tri)}" fill="{light}" stroke="{light}" stroke-width="{ROUND}" stroke-linejoin="round"/>')
        out.append(f'<path d="{path([m, tri[1], tri[2]])}" fill="{dark}" stroke="{dark}" stroke-width="{ROUND}" stroke-linejoin="round"/>')
    return '\n'.join(out)

def lens(mono=False):
    r = RI * 0.6
    if mono:
        return f'<circle cx="{C}" cy="{C}" r="{r:.2f}" fill="none" stroke="currentColor" stroke-width="3.4"/><circle cx="{C}" cy="{C}" r="{r*.36:.2f}" fill="currentColor"/>'
    wedges = []
    for k in range(6):                                       # a colour wheel built from the blade colours
        a0, a1 = math.radians(-150 + 60 * k), math.radians(-90 + 60 * k)
        p0, p1 = pt(a0, r), pt(a1, r)
        wedges.append(f'<path d="M{C} {C}L{p0[0]:.2f} {p0[1]:.2f}A{r:.2f} {r:.2f} 0 0 1 {p1[0]:.2f} {p1[1]:.2f}Z" fill="{BLADES[k][1]}"/>')
    return ('<g>' + ''.join(wedges) + '</g>'
            f'<circle cx="{C}" cy="{C}" r="{r*.62:.2f}" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/>'
            f'<circle cx="{C}" cy="{C}" r="{r:.2f}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".35"/>')

def svg(body, view='0 0 128 128'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}">\n{body}\n</svg>\n'

def scaled(scale, body):
    return f'<g transform="translate({C} {C}) scale({scale}) translate({-C} {-C})">{body}</g>'

mark = blades() + '\n' + lens()
files = {
    'symbol.svg': svg(mark),
    'symbol-monochrome.svg': svg(blades(True) + '\n' + lens(True)),
    'icon.svg': svg(f'<rect x="4" y="4" width="120" height="120" rx="28" fill="{NAVY}"/>\n' + scaled(.8, mark)),
    'icon-maskable.svg': svg(f'<rect width="128" height="128" fill="{NAVY}"/>\n' + scaled(.66, mark)),
}
PNGS = {'icon-192.png': ('icon.svg', 192), 'icon-512.png': ('icon.svg', 512), 'icon-maskable-512.png': ('icon-maskable.svg', 512)}

def chrome():
    for c in (os.environ.get('CHROME_PATH'), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
              shutil.which('google-chrome'), shutil.which('chromium')):
        if c and os.path.exists(c):
            return c
    raise SystemExit('Chrome was not found. Set CHROME_PATH to render the PNG icons.')

def shoot(html, width, height, out):
    with tempfile.TemporaryDirectory() as tmp:
        page = pathlib.Path(tmp, 'page.html')
        page.write_text(html)
        subprocess.run([chrome(), '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
                        f'--user-data-dir={tmp}/profile', '--default-background-color=00000000',
                        f'--window-size={width},{height}', f'--screenshot={out}', page.as_uri()],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def render(svg_name, size, out):
    shoot(f'<!DOCTYPE html><style>html,body{{margin:0;background:transparent}}img{{display:block}}</style>'
          f'<img src="{(OUT / svg_name).as_uri()}" width="{size}" height="{size}">', size, size, out)

# The name in the social preview runs through the blade colours, starting beside the amber and coral blades.
GRADIENT = '#f8ac2a 0%, #f97360 22%, #8f63f7 48%, #4a7df2 70%, #2cc8e3 86%, #2fcf96 100%'

# The image GitHub shows when someone shares the repository link. GitHub crops the edges in some places,
# so everything sits well inside the frame. Upload it in the repository's Settings > General > Social preview.
SOCIAL = f'''<!DOCTYPE html><meta charset="utf-8"><style>
html,body{{margin:0;width:1280px;height:640px;overflow:hidden}}
body{{background:{NAVY};display:flex;flex-direction:column;align-items:center;justify-content:center;
 font-family:"Avenir Next","Segoe UI","Helvetica Neue",Arial,sans-serif;color:#fff;text-align:center}}
.lockup{{display:flex;align-items:center;gap:2px}}
img{{flex:none;display:block}}
h1{{margin:0;font-size:100px;font-weight:700;letter-spacing:-.025em;line-height:1;padding:6px 0 10px;white-space:nowrap;
 background:linear-gradient(90deg,{GRADIENT});-webkit-background-clip:text;background-clip:text;color:transparent}}
p{{margin:44px 0 0;font-size:32px;line-height:1.35;color:#c5d3df}}
small{{display:block;margin-top:14px;font-size:23px;font-weight:500;color:#8a9db0}}
</style><div class="lockup"><img src="{(OUT / 'symbol.svg').as_uri()}" width="210" height="210" alt=""><h1>Doc Style Lens</h1></div>
<p>Style review for technical documentation, in your browser.</p>
<small>Works offline. Your documents never leave your computer.</small>'''

if __name__ == '__main__':
    for name, text in files.items():
        (OUT / name).write_text(text)
        print('wrote', name, len(text), 'bytes')
    for name, (svg_name, size) in PNGS.items():
        render(svg_name, size, OUT / name)
        print('rendered', name)
    shoot(SOCIAL, 1280, 640, OUT / 'social-preview.png')
    print('rendered social-preview.png')
