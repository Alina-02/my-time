# Genera las fuentes coreanas de la app, recortadas a los caracteres que usa.
# Las fuentes completas pesan ~11 MB; recortadas, unos pocos KB.
#
# Hay que volver a ejecutarlo si se cambian los textos de src/i18n/ko.ts:
#   pip install fonttools brotli
#   python3 tools/make-korean-fonts.py   (desde la carpeta del proyecto)
import re
import urllib.request
from pathlib import Path

from fontTools import subset

SRC = Path('tools/fonts-src')
OUT = Path('src/assets/fonts')
FONTS = {
    # fuente original (Google Fonts, licencia OFL)                 -> archivo de la app
    'https://github.com/google/fonts/raw/main/ofl/gowunbatang/GowunBatang-Bold.ttf': 'gowun-batang-ko.woff2',
    'https://github.com/google/fonts/raw/main/ofl/nanumpenscript/NanumPenScript-Regular.ttf': 'nanum-pen-ko.woff2',
}
# Caracteres de las fechas en coreano (días de la semana, mes, año, mañana/tarde)
DATE_CHARS = '금년목수오요월일전토화후'

HANGUL = re.compile(r'[ㄱ-ㆎ가-힣]')
chars = set(HANGUL.findall(Path('src/i18n/ko.ts').read_text() + DATE_CHARS))
text = ''.join(sorted(chars))
print(f'{len(chars)} caracteres coreanos')

SRC.mkdir(parents=True, exist_ok=True)
for url, out_name in FONTS.items():
    src = SRC / url.rsplit('/', 1)[1]
    if not src.exists():
        print('descargando', src.name)
        urllib.request.urlretrieve(url, src)
    options = subset.Options()
    options.flavor = 'woff2'
    options.layout_features = ['*']
    font = subset.load_font(str(src), options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=text)
    subsetter.subset(font)
    subset.save_font(font, str(OUT / out_name), options)
    print(f'{out_name}: {(OUT / out_name).stat().st_size / 1024:.1f} KB')
