"""
El icono de aura Music de bolsillo (29-nov-2026, «ponle icono de aura Music bueno»).

Un vinilo sobre el verde salvia de aura, con la «a» del logo de verdad en la etiqueta:
se recorta del wordmark oficial (public/ilustraciones/music/aura-wordmark-mask.png,
x 12-174, y 12-173), nunca la dibuja un modelo. Sin dependencias más allá de Pillow.

    python3 scripts/icono-aura-music.py public/icons c
"""
import sys, math
from PIL import Image, ImageDraw, ImageFilter, ImageChops
OUT = sys.argv[1]
S = 1024
mask = Image.open('public/ilustraciones/music/aura-wordmark-mask.png').split()[3]
a_alpha = mask.crop((12, 12, 175, 174))  # la «a» del logo, medida (163x162)

def hexrgb(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))

def degradado(c1, c2, size=S):
    """Radial: luz arriba a la izquierda (c1) hacia c2."""
    img = Image.new('RGB', (size,size))
    px = img.load(); a=hexrgb(c1); b=hexrgb(c2)
    cx, cy = size*0.28, size*0.22; maxd = math.hypot(size, size)*0.85
    for y in range(size):
        for x in range(size):
            t = min(1, math.hypot(x-cx, y-cy)/maxd)
            px[x,y] = tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))
    return img

def surcos(img, cx, cy, r0, r1, paso, color, alfa):
    capa = Image.new('RGBA', img.size, (0,0,0,0)); d = ImageDraw.Draw(capa)
    r = r0
    while r < r1:
        d.ellipse((cx-r, cy-r, cx+r, cy+r), outline=color+(alfa,), width=max(2, S//340))
        r += paso
    return Image.alpha_composite(img.convert('RGBA'), capa)

def pegar_a(img, lado, color, cx=S/2, cy=S/2):
    a = a_alpha.resize((lado, round(lado*162/163)), Image.LANCZOS)
    capa = Image.new('RGBA', a.size, color+(255,)); capa.putalpha(a)
    # sombra suave para que la «a» se despegue del fondo
    # Con margen: difuminada dentro de su caja justa, la sombra se cortaba en un rectángulo.
    m = round(S/20)
    alfa = Image.new('L', (a.width+2*m, a.height+2*m), 0); alfa.paste(a.point(lambda v: v*0.35), (m, m))
    sombra = Image.new('RGBA', alfa.size, (20,60,45,0)); sombra.putalpha(alfa.filter(ImageFilter.GaussianBlur(S/90)))
    x, y = round(cx-a.width/2), round(cy-a.height/2)
    img.alpha_composite(sombra, (x-m, y-m+round(S/90)))
    img.alpha_composite(capa, (x, y))
    return img

def variante_a(escala_a=0.46):
    img = degradado('#7BCDB1', '#3C9A79').convert('RGBA')
    img = surcos(img, S/2, S/2, S*0.30, S*0.72, S*0.028, (255,255,255), 26)
    return pegar_a(img, round(S*escala_a), (255,255,255))

def variante_b():
    img = Image.new('RGBA', (S,S), hexrgb('#EEF5F1')+(255,))
    d = ImageDraw.Draw(img)
    R = S*0.44
    d.ellipse((S/2-R, S/2-R, S/2+R, S/2+R), fill=hexrgb('#141716')+(255,))
    img = surcos(img, S/2, S/2, S*0.21, R-S*0.02, S*0.022, (255,255,255), 22)
    d = ImageDraw.Draw(img); L = S*0.19
    d.ellipse((S/2-L, S/2-L, S/2+L, S/2+L), fill=hexrgb('#5DBB9C')+(255,))
    return pegar_a(img, round(S*0.22), (255,255,255))



def brillo(img, cx, cy, R):
    """El reflejo de un vinilo: dos cuñas de luz opuestas, muy suaves."""
    capa = Image.new('L', img.size, 0); d = ImageDraw.Draw(capa)
    for ang in (-50, 130):
        d.pieslice((cx-R, cy-R, cx+R, cy+R), ang-14, ang+14, fill=46)
    capa = capa.filter(ImageFilter.GaussianBlur(S/40))
    disco = Image.new('L', img.size, 0); ImageDraw.Draw(disco).ellipse((cx-R, cy-R, cx+R, cy+R), fill=255)
    capa = ImageChops.multiply(capa, disco)
    blanco = Image.new('RGBA', img.size, (255,255,255,0)); blanco.putalpha(capa)
    return Image.alpha_composite(img, blanco)

def vinilo(fondo, etiqueta, letra, R=0.45, L=0.215, la=0.25):
    img = fondo.convert('RGBA') if isinstance(fondo, Image.Image) else Image.new('RGBA', (S,S), hexrgb(fondo)+(255,))
    R = S*R
    sombra = Image.new('RGBA', (S,S), (0,0,0,0)); ImageDraw.Draw(sombra).ellipse((S/2-R, S/2-R+S*0.015, S/2+R, S/2+R+S*0.015), fill=(10,40,30,90))
    img = Image.alpha_composite(img, sombra.filter(ImageFilter.GaussianBlur(S/60)))
    ImageDraw.Draw(img).ellipse((S/2-R, S/2-R, S/2+R, S/2+R), fill=hexrgb('#141716')+(255,))
    img = surcos(img, S/2, S/2, S*L+S*0.03, R-S*0.025, S*0.021, (255,255,255), 20)
    img = brillo(img, S/2, S/2, R)
    Lr = S*L
    ImageDraw.Draw(img).ellipse((S/2-Lr, S/2-Lr, S/2+Lr, S/2+Lr), fill=hexrgb(etiqueta)+(255,))
    return pegar_a(img, round(S*la), hexrgb(letra))

def variante_b2(): return vinilo('#EEF5F1', '#5DBB9C', '#FFFFFF')
def variante_c(): return vinilo(degradado('#7BCDB1', '#3C9A79'), '#EEF5F1', '#2E7D62')

if __name__ == '__main__':
    for nombre in sys.argv[2:]:
        f = globals()['variante_'+nombre]
        im = f().convert('RGB')
        im.save(f'{OUT}/{nombre}-1024.png'); im.resize((180,180), Image.LANCZOS).save(f'{OUT}/{nombre}-180.png')
    if sys.argv[2:] == ['c']:
        # Los de verdad: «any» a sangre, «maskable» con el vinilo dentro de la zona segura (radio 40 %).
        normal = variante_c().convert('RGB')
        enmascarable = vinilo(degradado('#7BCDB1', '#3C9A79'), '#EEF5F1', '#2E7D62', R=0.36, L=0.172, la=0.2).convert('RGB')
        for lado in (192, 512):
            normal.resize((lado, lado), Image.LANCZOS).save(f'{OUT}/music-{lado}.png', optimize=True)
            enmascarable.resize((lado, lado), Image.LANCZOS).save(f'{OUT}/music-maskable-{lado}.png', optimize=True)
        normal.resize((180, 180), Image.LANCZOS).save(f'{OUT}/music-apple-touch-icon.png', optimize=True)
        for f in ('c-1024.png', 'c-180.png'):
            import os; os.remove(f'{OUT}/{f}')
