"""Builds full-colour brand marks (assets/img/brands/color/*.svg) from the one-colour
Simple Icons shapes in assets/img/brands/. Colours follow each maker's own emblem:
red Toyota / Mitsubishi / Fiat, blue Ford oval and VW roundel, gold Chevrolet bow tie,
chrome (silver gradient) for the makers whose emblem is metal. Run: python3 tools/brand-colors.py"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent / 'assets/img/brands'
out = root / 'color'; out.mkdir(exist_ok=True)

CHROME = '<linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".46" stop-color="#d3d7dc"/><stop offset=".54" stop-color="#9da3aa"/><stop offset="1" stop-color="#eef0f2"/></linearGradient>'
GOLD = '<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9dc7a"/><stop offset=".5" stop-color="#dcaa3c"/><stop offset=".52" stop-color="#c3912a"/><stop offset="1" stop-color="#e8bf55"/></linearGradient>'

def path(slug):
    return re.search(r'<path d="([^"]+)"', (root / f'{slug}.svg').read_text()).group(1)

# wide emblems: crop the square canvas to the emblem so it can be sized by its width
VIEWBOX = {'ford': '0 8 24 8', 'chevrolet': '0 7.9 24 8.3', 'kia': '0 8.6 24 6.8'}

def svg(slug, defs, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VIEWBOX.get(slug, "0 0 24 24")}"><defs>{defs}</defs>{body}</svg>'

designs = {
    'toyota':     ('', lambda d: f'<path fill="#eb0a1e" d="{d}"/>'),
    'mitsubishi': ('', lambda d: f'<path fill="#e60012" d="{d}"/>'),
    'fiat':       ('', lambda d: f'<circle cx="12" cy="12" r="10.6" fill="#ffffff"/><path fill="#c8102e" d="{d}"/>'),
    'ford':       ('', lambda d: f'<ellipse cx="12" cy="12" rx="11" ry="3.7" fill="#ffffff"/><path fill="#003478" d="{d}"/>'),
    'volkswagen': ('', lambda d: f'<circle cx="12" cy="12" r="11.4" fill="#001e50"/><path fill="#ffffff" d="{d}"/>'),
    # gold bow tie (inner outline of the Simple Icons shape) inside the chrome frame
    'chevrolet':  (GOLD + CHROME, lambda d: '<path fill="url(#gold)" d="M21.411 10.78l-1.244 2.437h-5.232v1.708H9.07v-1.708H2.595L3.84 10.78h5.232V9.073h5.864v1.707z"/>' + f'<path fill="url(#chrome)" d="{d}"/>'),
    'mazda':      (CHROME, lambda d: f'<path fill="url(#chrome)" d="{d}"/>'),
    'nissan':     (CHROME, lambda d: f'<path fill="url(#chrome)" d="{d}"/>'),
    'peugeot':    (CHROME, lambda d: f'<path fill="url(#chrome)" d="{d}"/>'),
    'ram':        (CHROME, lambda d: f'<path fill="url(#chrome)" d="{d}"/>'),
    'kia':        ('', lambda d: f'<path fill="#ffffff" d="{d}"/>'),
}
for slug, (defs, body) in designs.items():
    (out / f'{slug}.svg').write_text(svg(slug, defs, body(path(slug))))
print('wrote', len(designs), 'logos to', out)
