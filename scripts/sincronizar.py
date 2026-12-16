"""Copia la sección «Descargar» de index.html a tutorial.html para que sean idénticas,
y regenera archivo.html. Córrelo después de tocar la descarga en index.html:

    python3 scripts/sincronizar.py
"""
import pathlib, re, subprocess, sys
root = pathlib.Path(__file__).resolve().parent.parent
idx = (root / 'index.html').read_text()
pat = re.compile(r'    <section class="section download[^"]*" id="descargar">.*?</section>\n', re.S)
sec = pat.search(idx).group(0)
tut = (root / 'tutorial.html').read_text()
tut, n = pat.subn(lambda m: sec, tut, count=1)
assert n == 1, 'tutorial.html no tiene la sección de descarga'
(root / 'tutorial.html').write_text(tut)
subprocess.run([sys.executable, str(root / 'scripts/archivo.py')], check=True)
print('descarga sincronizada')
