"""Draws the share image (public/og.png, 1200x630) and the app icon (public/apple-touch-icon.png)
in the Lab look: dark, Staatliches and Alata, one blue. Run: python3 scripts/og-image.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / 'node_modules/@fontsource'
BG, INK, INK2, INK3, NOTE = '#0a0a09', '#f2ede0', '#c9c3b4', '#9a9486', '#6b99ff'
FACE, JACK, HALF = '#d9d3c4', '#1c1c1a', '#e0a030'
DOTS = ['#d4524a', '#3fb8c9', '#8cc84b', '#c88cff']

display = lambda size: ImageFont.truetype(str(FONTS / 'staatliches/files/staatliches-latin-400-normal.woff'), size)
body = lambda size: ImageFont.truetype(str(FONTS / 'alata/files/alata-latin-400-normal.woff'), size)


def jack(d, x, y, w, h, dot=None, norm=None):
    d.rectangle((x, y, x + w, y + h), fill=JACK, outline='#050505')
    r = w * 0.16
    cx, cy = x + w / 2, y + h / 2
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill='#080808', outline='#3a3a35', width=3)
    if dot:
        d.ellipse((x + w - 16, y + 6, x + w - 8, y + 14), fill=dot)
    if norm:
        d.rectangle((x, y + h - 4, x + w, y + h), fill=norm)


def share_image():
    W, H = 1200, 630
    img = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(img)

    d.text((72, 64), 'PATCHBAY', font=display(170), fill=INK)
    d.multiline_text((76, 250), 'Et kort over studiets stik.\nNavne, signaler og normaling.', font=body(36), fill=INK2, spacing=10)
    d.text((76, 546), 'patchbay.allanasp.dk', font=body(26), fill=INK3)

    # A strip of faceplate, two rows, with the normals between them
    x0, y0 = 72, 380
    d.rectangle((x0 - 16, y0 - 16, W - 56, y0 + 150), fill=FACE)
    w, h, gap = 64, 52, 8
    n = (W - 56 - x0) // (w + gap)
    for i in range(n):
        x = x0 + i * (w + gap)
        dot = DOTS[i % len(DOTS)] if i % 5 else None
        norm = NOTE if i < n // 2 else HALF
        jack(d, x, y0, w, h, dot, norm)
        jack(d, x, y0 + h + 30, w, h, dot)
        cx = x + w / 2
        for yy in range(int(y0 + h + 4), int(y0 + h + 28), 8):
            d.line((cx, yy, cx, yy + 4), fill=norm, width=2)
    img.save(ROOT / 'public/og.png', optimize=True)


def touch_icon():
    S = 180
    img = Image.new('RGB', (S, S), BG)
    d = ImageDraw.Draw(img)
    d.rectangle((22, 28, 80, 80), fill=FACE)
    d.rectangle((100, 100, 158, 152), fill=FACE)
    d.ellipse((36, 39, 66, 69), fill=BG)
    d.ellipse((114, 111, 144, 141), fill=BG)
    pts = []
    for t in range(0, 101):
        u = t / 100
        # cubic bezier from (51,66) via (51,134) (129,44) to (129,114)
        x = (1-u)**3*51 + 3*(1-u)**2*u*51 + 3*(1-u)*u**2*129 + u**3*129
        y = (1-u)**3*66 + 3*(1-u)**2*u*134 + 3*(1-u)*u**2*44 + u**3*114
        pts.append((x, y))
    d.line(pts, fill=NOTE, width=14, joint='curve')
    img.save(ROOT / 'public/apple-touch-icon.png', optimize=True)


share_image()
touch_icon()
