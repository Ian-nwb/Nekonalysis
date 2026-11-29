"""Draws the app icon: a close-up of Meng's face together on a warm sunset background.
The cats are the real in-app drawings (scripts/render/cats.tsx renders Mascot.tsx to SVG).
Writes assets/icon.png, android-icon-foreground/background/monochrome.png and splash-icon.png.
Needs inkscape and node (npx tsx)."""
import os, re, subprocess, tempfile

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = os.path.join(ROOT, 'assets')

tmp = tempfile.mkdtemp(dir=os.environ.get('TMPDIR'))
subprocess.run(['npx', 'tsx', 'scripts/render/cats.tsx', tmp], cwd=ROOT, check=True, capture_output=True)

def cat_svg(name, prefix):
    s = open(os.path.join(tmp, f'{name}.svg')).read()
    # each drawing reuses the same gradient/clip ids, so give them unique names
    ids = set(re.findall(r'id="([^"]+)"', s))
    for i in ids:
        s = s.replace(f'id="{i}"', f'id="{prefix}{i}"').replace(f'url(#{i})', f'url(#{prefix}{i})')
    return s

# Secret cats are drawn as a dark silhouette on the icon: a mystery to unlock.
SILHOUETTE = {'mengv1', 'octocat'}

def place(name, cx, cy, size, i, mono=False):
    s = cat_svg(name, f'c{i}')
    if name in SILHOUETTE and not mono:
        s = re.sub(r'fill="(?!none)[^"]+"', 'fill="#231A29"', s)
        s = re.sub(r'stroke="(?!none)[^"]+"', 'stroke="#231A29"', s)
    if mono:
        s = re.sub(r'fill="(?!none)[^"]+"', 'fill="#FFFFFF"', s)
        s = re.sub(r'stroke="(?!none)[^"]+"', 'stroke="#FFFFFF"', s)
    inner = re.sub(r'^<svg[^>]*>', '', s)[:-len('</svg>')]
    return f'<svg x="{cx - size / 2}" y="{cy - size / 2}" width="{size}" height="{size}" viewBox="0 0 200 200">{inner}</svg>'

# back row first, Meng front and center
GROUP = [
    ('dost', 202, 318, 180), ('whitey', 326, 306, 185), ('expen', 450, 296, 200), ('mengv1', 574, 300, 190), ('tuxedo', 698, 306, 185), ('intra', 822, 318, 180),
    ('tilapia', 190, 482, 215), ('lori', 345, 468, 220), ('octocat', 512, 488, 170), ('renji', 679, 468, 220), ('sushi', 834, 482, 215),
    ('orangina', 262, 650, 240), ('chubbs', 762, 640, 250),
    ('meng', 512, 645, 290),
]
def group(mono=False):
    """Meng's face only: crop the drawing to her head and ears, big and centered."""
    s = cat_svg('meng', 'm0')
    if mono:
        s = re.sub(r'fill="(?!none)[^"]+"', 'fill="#FFFFFF"', s)
        s = re.sub(r'stroke="(?!none)[^"]+"', 'stroke="#FFFFFF"', s)
    inner = re.sub(r'^<svg[^>]*>', '', s)[:-len('</svg>')]
    size = 760
    # keep only the head, ears and whiskers (the body and tail are clipped away)
    clip = ('<defs><clipPath id="faceclip">'
            '<path d="M34 108 C34 68 62 50 100 50 C138 50 166 68 166 108 C166 142 138 158 100 158 C62 158 34 142 34 108Z"/>'
            '<rect x="18" y="10" width="164" height="90"/><rect x="18" y="100" width="164" height="36"/>'
            '</clipPath></defs>')
    return (f'<svg x="{512 - size / 2}" y="{512 - size * 148 / 164 / 2}" width="{size}" height="{size * 148 / 164}" viewBox="18 14 164 148">'
            f'{clip}<g clip-path="url(#faceclip)">{inner}</g></svg>')


BG = '''<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#FFD8A8"/><stop offset="0.5" stop-color="#F7B6CF"/><stop offset="1" stop-color="#C99AF0"/></linearGradient></defs>
<rect width="1024" height="1024" fill="url(#sky)"/>
<circle cx="512" cy="470" r="360" fill="#FFF3E6" opacity="0.45"/>
<g fill="#FFFDF9" opacity="0.9">
  <path d="M170 170 l12 30 l30 12 l-30 12 l-12 30 l-12 -30 l-30 -12 l30 -12 z"/>
  <path d="M850 160 l9 22 l22 9 l-22 9 l-9 22 l-9 -22 l-22 -9 l22 -9 z"/>
  <path d="M870 850 l8 20 l20 8 l-20 8 l-8 20 l-8 -20 l-20 -8 l20 -8 z"/>
  <path d="M140 850 l8 20 l20 8 l-20 8 l-8 20 l-8 -20 l-20 -8 l20 -8 z"/>
</g>'''
HILL = '<ellipse cx="512" cy="920" rx="600" ry="210" fill="#9C6BD6" opacity="0.55"/>'

def svg(body): return f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">{body}</svg>'

def render(markup, out, size=1024):
    with tempfile.NamedTemporaryFile('w', suffix='.svg', delete=False, dir=tmp) as f:
        f.write(markup); p = f.name
    subprocess.run(['inkscape', p, '--export-type=png', f'--export-filename={out}', f'--export-width={size}', f'--export-height={size}'], check=True, capture_output=True)

# adaptive foreground: shrink the group into the safe zone (center ~66%)
FG = 'translate(512 512) scale(0.8) translate(-512 -512)'
render(svg(f'<g transform="{FG}">{group()}</g>'), f'{A}/android-icon-foreground.png')
render(svg(BG + HILL), f'{A}/android-icon-background.png')
render(svg(f'<g transform="{FG}">{group(mono=True)}</g>'), f'{A}/android-icon-monochrome.png')
render(svg(BG + HILL + f'<g transform="translate(0 0)">{group()}</g>'), f'{A}/icon.png')
print('icons written')

# splash: Meng alone on a transparent background (the splash color is the plum theme)
render(svg(place('meng', 512, 500, 680, 99)), f'{A}/splash-icon.png')
print('splash written')
