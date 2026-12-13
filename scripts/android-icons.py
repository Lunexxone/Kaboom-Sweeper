"""Mengganti ikon bawaan Capacitor di proyek android/ dengan ikon Kaboom Sweeper."""
import os
from PIL import Image, ImageDraw
BASE = 'android/app/src/main/res'
fg = Image.open('icons/icon-maskable-512.png').convert('RGBA')
legacy = Image.open('icons/icon-512.png').convert('RGBA')
LEGACY = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
ADAPT = {'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432}
def round_icon(img):
    m = Image.new('L', img.size, 0); ImageDraw.Draw(m).ellipse([0, 0, img.size[0] - 1, img.size[1] - 1], fill=255)
    out = img.copy(); out.putalpha(m); return out
done = 0
for d, s in LEGACY.items():
    folder = f'{BASE}/mipmap-{d}'
    if not os.path.isdir(folder): continue
    im = legacy.resize((s, s), Image.LANCZOS)
    im.save(f'{folder}/ic_launcher.png'); round_icon(im).save(f'{folder}/ic_launcher_round.png')
    fg.resize((ADAPT[d], ADAPT[d]), Image.LANCZOS).save(f'{folder}/ic_launcher_foreground.png'); done += 1
bg = f'{BASE}/values/ic_launcher_background.xml'
if os.path.isdir(f'{BASE}/values'):
    open(bg, 'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#2B5876</color>\n</resources>\n')
print(f'Ikon diganti untuk {done} kepadatan layar')
