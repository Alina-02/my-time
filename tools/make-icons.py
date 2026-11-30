# Genera el icono de la app para cada estación (mismos colores que styles.css).
# Uso: python3 tools/make-icons.py   (desde la carpeta del proyecto)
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

def make(top, bottom, dance, korean, read, ink):
    img = Image.new('RGB', (S, S))
    t, b = hex2rgb(top), hex2rgb(bottom)
    for y in range(S):
        f = y / (S - 1)
        ImageDraw.Draw(img).line([(0, y), (S, y)], fill=tuple(round(t[i] + (b[i] - t[i]) * f) for i in range(3)))
    d = ImageDraw.Draw(img)
    c, r, w = S / 2, S * 0.29, round(S * 0.06)
    box = [c - r, c - r, c + r, c + r]
    # Tres arcos, uno por actividad (0° = las 3 en punto, sentido horario)
    for color, a0, a1 in ((dance, -80, 20), (korean, 40, 140), (read, 160, 260)):
        d.arc(box, a0, a1, fill=color, width=w)
    # Agujas
    hw = round(S * 0.045)
    d.line([(c, c), (c, c - S * 0.16)], fill=ink, width=hw)
    d.line([(c, c), (c + S * 0.12, c + S * 0.07)], fill=ink, width=hw)
    for x, y in ((c, c - S * 0.16), (c + S * 0.12, c + S * 0.07)):
        d.ellipse([x - hw / 2, y - hw / 2, x + hw / 2, y + hw / 2], fill=ink)
    d.ellipse([c - S * 0.04, c - S * 0.04, c + S * 0.04, c + S * 0.04], fill=ink)
    return img

for name, colors in SEASONS.items():
    img = make(*colors)
    for size in (192, 512):
        img.resize((size, size), Image.LANCZOS).save(f'public/icons/{name}-{size}.png', optimize=True)
    print('ok', name)
