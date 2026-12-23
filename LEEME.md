# Wiki de Boostedmon

Web estática: HTML, CSS y JavaScript, sin nada que compilar.

## Verla en el PC
Abrir el archivo suelto no funciona. En una terminal, dentro de esta carpeta:

    python3 -m http.server 8080 --directory web

y abrir http://localhost:8080

## Publicarla en GitHub Pages (una sola vez)
En una terminal, dentro de esta carpeta (necesita `git` y `github-cli`):

    gh auth login --web --git-protocol https --scopes workflow
    git init -b main
    git config user.name "$(gh api user --jq .login)"
    git config user.email "$(gh api user --jq '"\(.id)+\(.login)@users.noreply.github.com"')"
    git add -A
    git commit -m "Primera version de la wiki"
    gh repo create boostedmon --public --source=. --remote=origin --push

Después, en el repositorio: Settings > Pages > Source > **GitHub Actions**. Y en Actions, abrir "Publicar la wiki" y pulsar "Run workflow".

Hecho el 23-12-2026. La dirección es `https://boostedmon.github.io` (organización `boostedmon`, repositorio `boostedmon.github.io`).

**Ojo:** el repositorio es público, así que cualquiera puede descargar los dos Excel. No subir nunca la dirección de Playit ni archivos de configuración del server.

## Actualizar datos
1. Cambiar el Excel que toque en `excel/`, manteniendo el nombre:
   - `Reajuste pokémon.xlsx`: stats, rol, tipos y habilidades de sus Pokémon.
   - `Datos wiki Boostedmon.xlsx`: movepools, ataques, textos, apariciones y los Pokémon que no están en el Reajuste.
2. Subirlo: `git add -A`, `git commit -m "Actualizar datos"` y `git push`. La web se regenera sola.

Para probarlo antes en el PC: `python3 herramientas/excel_a_web.py` (necesita `pip install openpyxl`). Si algo no cuadra, lo avisa con una línea `AVISO`.

Subir el Excel **no** cambia el server.

## Carpetas
- `web/`: la web. `js/visor.js` es el visor 3D; `js/stats.js`, las barras, la calculadora y el comparador; `js/vistas.js`, las páginas; `js/app.js`, la navegación y el buscador.
- `web/img/` y `web/modelos/`: fotos y modelos sacados de los mods y packs del modpack. Solo hay que rehacerlos si cambian los modelos.
- `herramientas/fotos/`: scripts con los que se hicieron las fotos y los paquetes de modelos.
