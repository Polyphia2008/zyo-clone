"""Side-by-side images: reference (left) vs clone (right). Output is gitignored."""
from pathlib import Path
from PIL import Image, ImageDraw

REF = Path('reference-screenshots/public')
CLONE = Path('clone-screenshots/public')
OUT = Path('comparison-screenshots')
OUT.mkdir(exist_ok=True)
PAIRS = {'landing': 'landing', 'login': 'login', 'register': 'register', 'pricing': 'pricing',
         'profile-thorbabie': 'profile-luna', 'profile-Mppp': 'profile-kai'}
for ref, clone in PAIRS.items():
    for vp in ('desktop', 'mobile'):
        a, b = REF / f'{ref}-{vp}.png', CLONE / f'{clone}-{vp}.png'
        if not (a.exists() and b.exists()):
            print('skip', ref, vp)
            continue
        left, right = Image.open(a).convert('RGB'), Image.open(b).convert('RGB')
        gap, head = 24, 40
        canvas = Image.new('RGB', (left.width + right.width + gap, max(left.height, right.height) + head), (60, 0, 60))
        draw = ImageDraw.Draw(canvas)
        draw.text((12, 14), f'REFERENCE zyo.lol  {ref} {vp}  {left.size}', fill='white')
        draw.text((left.width + gap + 12, 14), f'CLONE  {clone} {vp}  {right.size}', fill='white')
        canvas.paste(left, (0, head))
        canvas.paste(right, (left.width + gap, head))
        canvas.save(OUT / f'{ref}-{vp}.png', optimize=True)
        print(f'{ref}-{vp}: ref {left.size} clone {right.size}')
