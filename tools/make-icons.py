# Genera el icono de la app para cada estación (mismos colores que styles.css).
# Uso: python3 tools/make-icons.py   (desde la carpeta del proyecto)
from pathlib import Path

from PIL import Image, ImageDraw

SEASONS = {
    #          fondo arriba, fondo abajo, Dance,     Korean,    Read,      agujas
    'spring': ('#f5f2e4', '#e6ead2', '#d4668f', '#8a74c8', '#4f9653', '#33402f'),
    'summer': ('#fbf1df', '#f5dfbd', '#e0613f', '#2f88b3', '#cf9218', '#4a3423'),
    'autumn': ('#f6ebdd', '#ecd9c2', '#c2573a', '#8d5a8f', '#b4842d', '#4a3326'),
    'winter': ('#f4f2ef', '#e1e5ea', '#b8456a', '#4a72b8', '#3a877d', '#2e3542'),
}
S = 1024  # se dibuja grande y se reduce para suavizar los bordes

def hex2rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def draw_clock(img, dance, korean, read, ink, scale=1.0):
    d = ImageDraw.Draw(img)
    c, r, w = S / 2, S * 0.29 * scale, round(S * 0.06 * scale)
    box = [c - r, c - r, c + r, c + r]
    # Tres arcos, uno por actividad (0° = las 3 en punto, sentido horario)
    for color, a0, a1 in ((dance, -80, 20), (korean, 40, 140), (read, 160, 260)):
        d.arc(box, a0, a1, fill=color, width=w)
    # Agujas
    hw = round(S * 0.045 * scale)
    tips = ((c, c - S * 0.16 * scale), (c + S * 0.12 * scale, c + S * 0.07 * scale))
    for x, y in tips:
        d.line([(c, c), (x, y)], fill=ink, width=hw)
        d.ellipse([x - hw / 2, y - hw / 2, x + hw / 2, y + hw / 2], fill=ink)
    k = S * 0.04 * scale
    d.ellipse([c - k, c - k, c + k, c + k], fill=ink)


def gradient(top, bottom):
    img = Image.new('RGBA', (S, S))
    t, b = hex2rgb(top), hex2rgb(bottom)
    for y in range(S):
        f = y / (S - 1)
        ImageDraw.Draw(img).line([(0, y), (S, y)], fill=tuple(round(t[i] + (b[i] - t[i]) * f) for i in range(3)))
    return img


def make(top, bottom, dance, korean, read, ink):
    img = gradient(top, bottom)
    draw_clock(img, dance, korean, read, ink)
    return img.convert('RGB')


# App de Android (Capacitor): un único icono, con los colores de otoño (la paleta base).
# Android no deja cambiar el icono del lanzador según la fecha sin trucos que pueden quitarlo
# de la pantalla de inicio.
RES = Path('android/app/src/main/res')
DENSITIES = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}


def android(top, bottom, dance, korean, read, ink):
    if not RES.exists():
        return
    # Icono adaptable: el fondo es un degradado (XML) y el primer plano, el reloj sobre transparente
    # (más pequeño: el sistema recorta el tercio exterior del lienzo de 108 dp)
    fg = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    draw_clock(fg, dance, korean, read, ink, scale=0.7)
    full = make(top, bottom, dance, korean, read, ink)
    mask = Image.new('L', (S, S), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, S, S], fill=255)
    round_icon = full.convert('RGBA')
    round_icon.putalpha(mask)
    for name, k in DENSITIES.items():
        folder = RES / f'mipmap-{name}'
        folder.mkdir(exist_ok=True)
        fg.resize((round(108 * k),) * 2, Image.LANCZOS).save(folder / 'ic_launcher_foreground.png', optimize=True)
        full.resize((round(48 * k),) * 2, Image.LANCZOS).save(folder / 'ic_launcher.png', optimize=True)
        round_icon.resize((round(48 * k),) * 2, Image.LANCZOS).save(folder / 'ic_launcher_round.png', optimize=True)
    (RES / 'drawable' / 'ic_launcher_background.xml').write_text(f"""<?xml version="1.0" encoding="utf-8"?>
<!-- Generado por tools/make-icons.py -->
<shape xmlns:android="http://schemas.android.com/apk/res/android">
    <gradient android:angle="270" android:startColor="{top}" android:endColor="{bottom}" />
</shape>
""")
    print('ok android')


for name, colors in SEASONS.items():
    img = make(*colors)
    for size in (192, 512):
        img.resize((size, size), Image.LANCZOS).save(f'public/icons/{name}-{size}.png', optimize=True)
    print('ok', name)

android(*SEASONS['autumn'])
