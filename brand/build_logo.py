import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

def text_path(fontfile, text, size, tracking=0.0, features=None):
    blob = hb.Blob.from_file_path(fontfile); face = hb.Face(blob); font = hb.Font(face)
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(font, buf, features or {})
    tt = TTFont(fontfile); gs = tt.getGlyphSet(); order = tt.getGlyphOrder(); upem = tt['head'].unitsPerEm; s = size / upem
    x = 0.0; parts = []; bp = BoundsPen(gs)
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]; pen = SVGPathPen(gs, ntos=lambda v: ('%.2f' % v).rstrip('0').rstrip('.'))
        tp = TransformPen(pen, (s, 0, 0, -s, (x + pos.x_offset) * s, -pos.y_offset * s))
        gs[name].draw(tp); parts.append(pen.getCommands())
        gs[name].draw(TransformPen(bp, (s, 0, 0, -s, (x + pos.x_offset) * s, -pos.y_offset * s)))
        x += pos.x_advance + tracking * upem / size
    return ' '.join(parts), x * s, bp.bounds   # bounds = (xmin, ymin, xmax, ymax) in SVG coords (y down)

def mark(ink, paper, accent, detail=True, uid=''):
    """Pen nib writing a line, with a block cursor ahead of it. 64x64 box, hard offset shadow (retro window style)."""
    g = f'''<rect x="6" y="6" width="56" height="56" rx="9" fill="{accent}"/>
<rect x="2" y="2" width="56" height="56" rx="9" fill="{ink}"/>
<g transform="translate(0 2.2) rotate(18 28 49)">
<rect x="21" y="6.5" width="14" height="5.2" rx="1.6" fill="{paper}"/>
<path d="M28 49 L19 30.5 C16.6 25 18 16.8 23 14 L33 14 C38 16.8 39.4 25 37 30.5 Z" fill="{paper}"/>
<path d="M28 49 L28 32" stroke="{ink}" stroke-width="2.2" stroke-linecap="round" fill="none"/>
<circle cx="28" cy="30" r="3" fill="{ink}"/>
</g>'''
    if detail:
        g += f'\n<path d="M8.5 51.6 H27" stroke="{paper}" stroke-width="2.4" stroke-linecap="round" fill="none"/>'
    g += f'\n<rect x="41" y="41" width="7" height="11.8" fill="{accent}"/>'
    return g

INK, PAPER, MUST = '#0c0c0c', '#f5f5f3', '#d4a63f'
svg = lambda w, h, body, extra='': f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"{extra}>\n{body}\n</svg>\n'

# mark only (64 box, shadow extends to 62 -> use 64x64 viewBox)
open('../public/logo-mark.svg', 'w').write(svg(64, 64, '<title>Lekhoni</title>\n' + mark(INK, PAPER, MUST)))
open('../public/logo-mark-dark.svg', 'w').write(svg(64, 64, '<title>Lekhoni</title>\n' + mark(PAPER, INK, MUST)))
open('../public/favicon.svg', 'w').write(svg(64, 64, '<title>Lekhoni</title>\n' + mark(INK, PAPER, MUST, detail=False)))

# wordmark outlines (no font needed to display)
bn, bnw, bnb = text_path('fonts/HindSiliguri-Bold.ttf', 'লেখনী', 40)
en, enw, enb = text_path('fonts/SpaceMono-Bold.ttf', 'LEKHONI', 13, tracking=0.36)
def lockup(ink, paper, accent):
    W = 64 + 18 + max(bnw, enw) + 8; H = 64
    bh = bnb[3] - bnb[1]; k = 33 / bh                       # Bangla block 33px tall, top at y=5
    bx = 82 - bnb[0] * k; by = 5 - bnb[1] * k
    ex = 82 - enb[0]; ey = 55 - enb[3]                      # Latin caps bottom at y=55
    body = '<title>লেখনী · Lekhoni</title>\n' + mark(ink, paper, accent) + '\n'
    body += f'<path transform="translate({bx:.2f} {by:.2f}) scale({k:.4f})" d="{bn}" fill="{ink}"/>\n'
    body += f'<path transform="translate({ex:.2f} {ey:.2f})" d="{en}" fill="{ink}"/>\n'
    body += f'<rect x="82" y="58.2" width="{enw:.1f}" height="2.4" fill="{accent}"/>\n'
    return svg(round(W), H, body)
open('../public/logo.svg', 'w').write(lockup(INK, PAPER, MUST))
open('../public/logo-dark.svg', 'w').write(lockup(PAPER, INK, MUST))
print('ok')
