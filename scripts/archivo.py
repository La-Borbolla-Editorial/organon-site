"""Genera archivo.html: todas las secciones de la página, en uso y retiradas.

Las secciones «en uso» se copian de index.html cada vez que se corre. Las
retiradas viven aquí (o en el primer commit publicado, 57fb169). Al quitar una
sección de index.html, pega su HTML como una entrada retirada antes de borrarla.

    python3 scripts/archivo.py
"""
import re, subprocess, pathlib
root = str(pathlib.Path(__file__).resolve().parent.parent) + '/'
cur = open(root + 'index.html').read()
v1 = subprocess.run(['git', 'show', '57fb169:index.html'], cwd=root, capture_output=True, text=True, check=True).stdout
# Los ejemplos ya no usan nombres que puedan ser de personas reales.
for a, b in [("Lucía Andrade", "Fulana de Tal"), ("LUCÍA ANDRADE", "FULANA DE TAL"), ("Andrade, Lucía", "De Tal, Fulana"),
             ("andrade-2017", "detal-2017"), ("andrade2017", "detal2017"),
             ("Revista de Filosofía Medieval", "Revista Imaginaria de Filosofía"), ("Noone", "Mengano"), ("Andrade", "De Tal")]:
    v1 = v1.replace(a, b)

def between(s, a, b):
    i = s.index(a); j = s.index(b, i)
    return s[i:j]

M = '    <!-- ───────────── '
hero = between(cur, M + 'Hero', M + 'Funciones')
hero = hero[:hero.rindex('</section>') + len('</section>')] + '\n'
funciones = between(cur, M + 'Funciones', '    <!-- ───────────── Destacada')
destacada = between(cur, '    <!-- ───────────── Destacada', '    <!-- ───────────── Más funciones')
mas = between(cur, '    <!-- ───────────── Más funciones', M + 'Descargar')
descargar = cur[cur.index(M + 'Descargar'):cur.index('  </main>')]

# Retiradas al salir la 0.10.0, tal como estaban en 750be0c.
v09 = subprocess.run(['git', 'show', '750be0c:index.html'], cwd=root, capture_output=True, text=True, check=True).stdout
bus_v09 = between(v09, '    <!-- ───────────── Buscador', '    <!-- ───────────── Más funciones')
bus_v09 = re.sub(r' id="(\w+)"', r' data-b="\1"', bus_v09)
can_v09 = between(v09, '          <article class="feat-panel" id="canonicas"', '</article>')
can_v09 = '    <section class="section"><div class="wrap">' + can_v09[can_v09.index('>') + 1:] + '</div></section>\n'

syn_v1 = between(v1, M + 'Sintaxis', M + 'Datos')
dat_v1 = between(v1, M + 'Datos', M + 'Descargar')
# make the retired finder static: drop ids so they don't clash with the live one
dat_v1 = re.sub(r' id="[^"]+"', '', dat_v1)
dat_v1 = dat_v1.replace('class="finder"', 'class="finder static"').replace('data-f=', 'data-old-f=')
dat_v1 = dat_v1.replace('<pre class="code"', '<pre class="code" style="display:none"')
dat_v1 = dat_v1.replace('<pre class="code on"', '<pre class="code on" style="opacity:1;transform:none"')

page_v1 = '''    <section class="section page-section">
      <div class="wrap split">
        <div>
          <p class="eyebrow">La página correcta</p>
          <h2>La hoja del PDF casi nunca es la página que hay que citar.</h2>
          <p class="body">
            Organon lee los números impresos en encabezados y pies, deduce la paginación y te
            pide confirmarla una vez por fuente. Admite preliminares en romanos, hojas dobles
            escaneadas y tramos sin numerar. Antes de guardar cada ficha te enseña la página que
            se citará, y siempre puedes corregirla a mano.
          </p>
        </div>
        <div class="sheets" aria-label="Ejemplo: las hojas del PDF y sus páginas impresas">
          <div class="sheet"><span class="pl">—</span><span class="sl">hoja 1</span></div>
          <div class="sheet"><span class="pl">i</span><span class="sl">hoja 2</span></div>
          <div class="sheet"><span class="pl">ii</span><span class="sl">hoja 3</span></div>
          <div class="sheet"><span class="pl">61</span><span class="sl">hoja 4</span></div>
          <div class="sheet"><span class="pl">…</span><span class="sl">…</span></div>
          <div class="sheet hit"><span class="pl">68</span><span class="sl">hoja 8</span></div>
          <div class="sheet"><span class="pl">69</span><span class="sl">hoja 9</span></div>
        </div>
      </div>
    </section>
'''

grid_v1 = '''    <section class="section">
      <div class="wrap">
        <p class="eyebrow center-e">Tres herramientas, una sola</p>
        <h2 class="center-h">Lo que antes pedía un gestor de referencias,<br>una hoja de cálculo y un procesador de textos.</h2>
        <div class="grid">
          <article class="feat tool"><h3>Lector</h3><p>Resaltados, notas al margen y recortes. Cada ficha lleva la página impresa correcta, no la hoja del PDF, y un clic te devuelve al pasaje exacto.</p></article>
          <article class="feat tool"><h3>Fichero</h3><p>Una tabla como una hoja de cálculo: busca, ordena, filtra por columna y añade columnas propias. CSV de ida y vuelta con Google Sheets.</p></article>
          <article class="feat tool"><h3>Escritura</h3><p>Markdown citando fichas. Organon numera las notas, compone la bibliografía y te deja ver cualquier ficha dentro del texto sin pegarla.</p></article>
          <article class="feat"><h3>Biblioteca</h3><p>Añade fuentes con un DOI o un ISBN, a mano o importándolas en BibTeX, BibLaTeX o CSL JSON, y adjunta su PDF.</p></article>
          <article class="feat"><h3>Citas con formato</h3><p>Chicago (notas o autor-año), APA y MLA, en español o en inglés. Obras canónicas con su referencia propia. Cualquier estilo CSL se añade con su archivo.</p></article>
          <article class="feat"><h3>Exportación</h3><p>Word con notas al pie de verdad, PDF y Markdown. Y un «PDF con fichas»: tu texto con cada ficha desplegada debajo, para trabajar.</p></article>
        </div>
      </div>
    </section>
'''

tree_v1 = '''    <section class="section">
      <div class="wrap split">
        <div>
          <p class="eyebrow">Tus datos</p>
          <h2>Tu tesis vive en una carpeta tuya.</h2>
          <p class="body">
            Un proyecto es una carpeta cualquiera. Dentro quedan las fuentes, los PDF, las
            fichas y tus textos, en archivos legibles que puedes abrir, copiar, versionar con git
            o sincronizar. El PDF original no se toca. Organon solo se conecta a internet
            cuando buscas una fuente por DOI o por ISBN, y solo envía ese identificador.
          </p>
        </div>
        <div class="tree" aria-label="Contenido de la carpeta de un proyecto">
          <div class="t-root">Tesis doctoral/</div>
          <div><span>organon.json</span><em>ajustes y ficheros</em></div>
          <div><span>fuentes.json</span><em>fuentes y paginación</em></div>
          <div><span>fichas.json</span><em>tus fichas</em></div>
          <div><span>marcas.json</span><em>resaltados y notas</em></div>
          <div><span>pdfs/</span><em>los PDF adjuntos</em></div>
          <div><span>escritura/</span><em>un .md por texto</em></div>
        </div>
      </div>
    </section>
'''

dl_v1 = '''    <section class="section download-v1">
      <div class="wrap">
        <img src="assets/icon.png" alt="" width="72" height="72" class="dl-icon">
        <h2>Empieza por un PDF.</h2>
        <p class="body center">De una fuente a un capítulo con notas al pie, en cinco minutos.</p>
        <div class="dl-grid">
          <a class="dl mine" href="#"><span class="dl-os">macOS</span><span class="dl-what">Apple Silicon (M1 o posterior)</span><span class="dl-file">.zip</span></a>
          <a class="dl" href="#"><span class="dl-os">macOS</span><span class="dl-what">Intel</span><span class="dl-file">.zip</span></a>
          <a class="dl" href="#"><span class="dl-os">Windows</span><span class="dl-what">64 bits (Windows 10 u 11)</span><span class="dl-file">instalador .exe</span></a>
        </div>
        <div class="install-notes">
          <p><b>En macOS</b> la app no está firmada. Muévela a Aplicaciones y, la primera vez, quita la cuarentena desde la Terminal:
            <code>xattr -dr com.apple.quarantine /Applications/Organon.app</code></p>
          <p><b>En Windows</b>, si aparece «Windows protegió tu PC», pulsa <i>Más información</i> y luego <i>Ejecutar de todas formas</i>.</p>
        </div>
      </div>
    </section>
'''

copy_v = '''    <section class="arch-copy">
      <div class="wrap">
        <dl>
          <dt>Titular del inicio, 1.ª versión</dt><dd>Lee, ficha, escribe. <em>Cada cita en su página.</em></dd>
          <dt>Botón secundario del inicio</dt><dd>Ver cómo funciona (ancla a la demo)</dd>
          <dt>Título de Funciones, 1.ª</dt><dd>Lo que antes pedía Zotero, una hoja de cálculo y un procesador de textos.</dd>
          <dt>Título de Funciones, 2.ª</dt><dd>Lo que antes pedía un gestor de referencias, una hoja de cálculo y un procesador de textos.</dd>
          <dt>Título de Funciones, 3.ª</dt><dd>Una ficha une las tres.</dd>
          <dt>Título de Funciones, 4.ª</dt><dd>Un flujo une los tres.</dd>
          <dt>Tus datos, 1.ª</dt><dd>Tu tesis vive en una carpeta tuya.</dd>
          <dt>Tus datos, 2.ª</dt><dd>Archivos que puedes leer. <em>Sin Organon, también.</em></dd>
          <dt>Ejemplos</dt><dd>Los nombres de autor pasaron a ser obviamente inventados: Fulana de Tal y Mengano.</dd>
        </dl>
      </div>
    </section>
'''

entries = [
    ('hero', 'on', 'Inicio con la demo del flujo', 'index.html', hero),
    ('funciones', 'on', 'Organon une los tres', 'index.html', funciones),
    ('destacada', 'on', 'Destacada: cita canónica', 'index.html', destacada),
    ('mas', 'on', 'Más funciones, en pestañas', 'index.html', mas),
    ('descargar', 'on', 'Descargar, en granate', 'index.html', descargar),
    ('r-buscador', 'off', 'Buscador (⌘O), como destacada', 'pasó a una pestaña en la 0.10', bus_v09),
    ('r-canonicas', 'off', 'Referencias canónicas, próximamente', 'salió en la 0.10', can_v09),
    ('r-pagina', 'off', 'La página correcta', 'quitada el 15 dic', page_v1),
    ('r-grid', 'off', 'Rejilla de seis funciones', 'cambiada por las tres tarjetas', grid_v1),
    ('r-citar', 'off', 'Citar es escribir un número, como sección', 'pasó a una pestaña', syn_v1),
    ('r-arbol', 'off', 'Tus datos: árbol de archivos', 'cambiado por la carpeta con vista previa', tree_v1),
    ('r-datos', 'off', 'Tus datos: carpeta con vista previa, como sección', 'pasó a una pestaña', dat_v1),
    ('r-descarga', 'off', 'Descarga clara con notas de instalación', 'notas movidas a la documentación', dl_v1),
    ('r-textos', 'off', 'Textos retirados', 'titulares y nombres anteriores', copy_v),
]

idx = '\n'.join(f'          <li><a href="#a-{k}"><span class="st {s}">{"En uso" if s == "on" else "Retirada"}</span>{t}</a></li>' for k, s, t, _, _ in entries)
body = ''
for k, s, t, where, html in entries:
    body += f'''    <div class="arch-label" id="a-{k}"><div class="wrap"><span class="st {s}">{"En uso" if s == "on" else "Retirada"}</span><b>{t}</b><small>{where}</small></div></div>
{html}
'''

head = cur[:cur.index('<body>')]
head = head.replace('<title>Organon · Lee, ficha y escribe tu tesis</title>', '<title>Archivo de secciones · Organon</title>\n  <meta name="robots" content="noindex, nofollow">')
head = head.replace('</head>', '  <link rel="stylesheet" href="archivo.css?v=2">\n</head>')

out = head + f'''<body>
  <header class="nav">
    <div class="wrap nav-inner">
      <a class="brand" href="./"><img src="assets/icon.png" alt="" width="28" height="28"><span>Organon</span></a>
      <nav class="nav-links"><a href="./">Página</a><a href="tutorial.html">Tutorial</a></nav>
      <button class="theme-toggle" type="button" aria-label="Modo oscuro" aria-pressed="false">
        <svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>
        <svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>
      </button>
    </div>
  </header>
  <main>
    <section class="arch-intro">
      <div class="wrap">
        <p class="eyebrow">Solo para nosotros · no enlazada</p>
        <h1>Archivo de <em>secciones.</em></h1>
        <p class="body">Todas las secciones de la página, las que están en uso y las que quitamos, para poder recuperarlas. Las de en uso son copia de index.html: si cambias una allá, vuelve a generar esta página.</p>
        <ul class="arch-index">
{idx}
        </ul>
      </div>
    </section>
{body}  </main>
  <script src="descargar.js?v=1"></script>
  <script src="demo.js?v=43"></script>
</body>
</html>
'''
open(root + 'archivo.html', 'w').write(out)
print('ok', len(out))
