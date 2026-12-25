#!/usr/bin/env python3
"""Recorta las capturas de la portada y las guarda en web/img/portada/ (una de noche y otra de día, con el mismo encuadre).
Uso: python3 herramientas/portada.py CARPETA_DE_CAPTURAS     (necesita: pip install pillow)
Cada línea: nombre, captura de noche, captura de día, recorte (izquierda, arriba, derecha, abajo, de 0 a 1), ancho final.
El recorte acaba en 0.93 para quitar la brújula, que sale aunque se oculte la interfaz con F1."""
import sys, pathlib
from PIL import Image
SAL = pathlib.Path(__file__).resolve().parent.parent / "web/img/portada"; SAL.mkdir(parents=True, exist_ok=True)
L = [
 ("general",  "01.40.09", "01.40.30", (0, 0, .82, .93), 2099),
 ("estadio",  "01.41.27", "01.41.19", (.08, .05, .92, .93), 1500),
 ("torre",    "01.44.22", "01.44.27", (.20, 0, .82, .93), 1200),
 ("angel",    "01.48.23", "01.48.28", (.20, 0, .81, .93), 1200),
 ("arena",    "01.43.34", "01.43.40", (.03, 0, 1, .93), 1500),
 ("guardian", "01.47.58", "01.47.53", (.09, 0, .91, .93), 1500),
 ("templo",   "01.46.48", "01.46.54", (.22, 0, .82, .93), 1200),
]
for n, noche, dia, (a, b, c, d), an in L:
    for suf, f in (("", noche), ("-dia", dia)):
        im = Image.open(pathlib.Path(sys.argv[1]) / f"2026-12-25_{f}.png").convert("RGB"); w, h = im.size
        im = im.crop((round(a*w), round(b*h), round(c*w), round(d*h)))
        if im.width > an: im = im.resize((an, round(im.height*an/im.width)), Image.LANCZOS)
        im.save(SAL / f"{n}{suf}.webp", quality=80, method=6)
        print(n+suf, im.size, (SAL / f"{n}{suf}.webp").stat().st_size // 1024, "KB")
