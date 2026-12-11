"""Graficos propios del Video 1 (python -I assets/migajas_video1/graficos/crear_graficos.py)."""
import pathlib
from PIL import Image, ImageDraw, ImageFont

AQUI = pathlib.Path(__file__).resolve().parent
F = lambda n: ImageFont.truetype('C:/Windows/Fonts/ariblk.ttf', n)
N = lambda n: ImageFont.truetype('C:/Windows/Fonts/arial.ttf', n)

# Crash del 83: ventas de la industria de EE. UU. en su mejor momento y en 1985 (Wikipedia, "Video game crash of 1983")
im = Image.new('RGB', (1920, 1080), '#14161c')
d = ImageDraw.Draw(im)
d.text((960, 120), 'VENTAS DE VIDEOJUEGOS EN EE. UU.', font=F(64), fill='white', anchor='mm')
d.text((960, 195), 'en millones de dólares', font=N(38), fill='#aab0bb', anchor='mm')
base, alto = 900, 560
for x, anio, valor, color in ((640, '1983', 3200, '#e9c46a'), (1280, '1985', 100, '#e63946')):
    h = alto * valor / 3200
    d.rectangle((x - 150, base - h, x + 150, base), fill=color)
    d.text((x, base - h - 60), f'${valor:,}'.replace(',', '.') + ' M', font=F(70), fill='white', anchor='mm')
    d.text((x, base + 60), anio, font=F(60), fill='#cfd3da', anchor='mm')
d.line((420, base, 1500, base), fill='#5b6170', width=4)
d.text((1280, 600), 'CASI −97 %', font=F(80), fill='#e63946', anchor='mm')
im.save(AQUI / 'G-crash-1983.png')
print('ok')

# Perdidas de Atari en 1983 (Wikipedia, "Video game crash of 1983")
im = Image.new('RGB', (1920, 1080), '#14161c')
d = ImageDraw.Draw(im)
d.text((960, 330), 'ATARI · 1983', font=F(90), fill='#cfd3da', anchor='mm')
d.text((960, 560), '−$536 MILLONES', font=F(170), fill='#e63946', anchor='mm')
d.text((960, 740), 'de pérdidas en un solo año', font=N(56), fill='white', anchor='mm')
im.save(AQUI / 'G-perdidas-atari-1983.png')
print('ok 2')

# Mensajes de Google Groups: se tapan nombre y foto del usuario y se quita la franja negra de abajo
import glob
for clave, tapas, corte in (('V1-18', [(80, 155, 185, 255), (190, 160, 540, 205)], 318),
                            ('V1-19', [(50, 135, 142, 233), (165, 142, 310, 180)], 468)):
    im = Image.open(glob.glob(str(AQUI.parent / 'paquete' / '*' / (clave + '*')))[0]).convert('RGB')
    im = im.crop((0, 0, {'V1-18': 1550, 'V1-19': 2350}[clave], corte))  # sin el hueco blanco de la derecha
    d = ImageDraw.Draw(im)
    for caja in tapas:
        d.rounded_rectangle(caja, 12, fill='#c9ccd1')
    im.save(AQUI / f'G-{clave}-sin-nombres.png')
print('ok 3')
