# organon-site

La página de [Organon](https://github.com/La-Borbolla-Editorial/organon): lector de PDF, fichero y editor para escribir una tesis.

Es un sitio estático, sin compilación: `index.html`, `styles.css`, `demo.js` y `assets/`. Se publica en Netlify desde `main`, en https://organon.laborbollaeditorial.com/.

Para verlo en local:

```bash
python3 -m http.server 4173
```

Al publicar una versión nueva de Organon, cambia el número de versión y los tres enlaces de descarga en `index.html` (busca `v0.10.0`) y corre `python3 scripts/sincronizar.py` para copiarlos a las demás páginas.

## Modo oscuro

Los colores son los del tema «Noche» de la app (`src/theme.ts` en el repo de Organon), con el rojo de Organon (#7a2e2e) como acento; en texto se usa `--accent-text`, el mismo rojo más claro para que se lea sobre fondo oscuro. Las variables de color están en `:root` y en `:root[data-theme="dark"]` al principio de `styles.css`; cualquier color nuevo debe ir como variable en los dos bloques. `theme.js` sigue al sistema hasta que se pulsa el botón de la barra, y guarda la elección en el navegador. La sección «Descargar» y las páginas de PDF de las maquetas se ven igual en los dos modos.

Las fuentes EB Garamond (`assets/fonts/`) se distribuyen bajo la SIL Open Font License.

## Archivo de secciones

`archivo.html` (no enlazada, `noindex`) reúne todas las secciones, las que están en uso y las que se quitaron. Se genera con:

```bash
python3 scripts/archivo.py
```

Las secciones en uso se copian de `index.html`. Antes de quitar una sección de `index.html`, añádela como «Retirada» en `scripts/archivo.py`.

La sección destacada (hoy, la cita canónica) es siempre la función más nueva y notable de la última versión. «Más funciones» tiene siempre algunas funciones en uso y una «Próximamente». Es de pestañas: cada `<article class="feat-panel">` es una. `data-tab` le da nombre y `data-soon` le pone la etiqueta «Próximamente».

## Descarga

La sección «Descargar» es la misma en todas las páginas. Se edita en `index.html` y se copia a las demás con `python3 scripts/sincronizar.py`. Su comportamiento (la tarjeta «Para ti» y la palabra que se escribe a máquina) está en `descargar.js`.

Las funciones escondidas por ahora (hoy, «Corrector propio») están en `scripts/pendientes/`.
