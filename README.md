# Mis tiempos

App para el móvil (PWA) con relojes para Dance, Korean y Read, tareas diarias y estadísticas con rachas.
Hecha con React + TypeScript + Vite. Funciona sin conexión y guarda los datos en el propio dispositivo.

## Uso

```bash
npm install        # solo la primera vez
npm run dev        # versión de desarrollo en http://localhost:5173 (se recarga al guardar)
npm run build      # comprueba los tipos y genera la versión final en dist/
npm run preview    # sirve dist/ para probarla tal cual se publicará
```

## Publicar en Netlify

1. `npm run build`
2. En Netlify → tu sitio → **Deploys**, arrastra la carpeta **`dist`**.

Los datos de quien ya use la app se conservan: viven en su navegador, ligados a la dirección del sitio.

## Estructura

```
src/
  App.tsx              pantallas, pestañas, aviso y diálogo de confirmar
  screens/             Relojes, Tareas y Estadísticas
  components/          calendario, gráfico, diálogo, barra inferior…
  data/                actividades y tareas (con sus iconos)
  i18n/                textos en castellano, inglés y coreano
  state/               formato de los datos, guardado y acciones
  lib/                 fechas, formatos, rachas, estaciones, periodos
  styles.css           estilos y paletas por estación
  sw.js                service worker (vite.config.ts le añade la lista de archivos al compilar)
public/                iconos y manifests de cada estación
tools/make-icons.py    regenera los iconos de public/icons
tools/make-korean-fonts.py  regenera las fuentes coreanas recortadas
```

Para añadir o cambiar una tarea o actividad, edita `src/data/tasks.tsx` o `src/data/activities.ts`,
y añade su nombre en los tres idiomas.

## Idiomas

Castellano, inglés y coreano, en `src/i18n/` (`es.ts` es la referencia: TypeScript avisa si a otro
idioma le falta algún texto). La app arranca en el idioma del móvil y se puede cambiar en Estadísticas.

Las fuentes coreanas están recortadas a los caracteres que usa la app. Si cambias los textos de
`src/i18n/ko.ts`, vuelve a generarlas:

```bash
pip install fonttools brotli
python3 tools/make-korean-fonts.py
```
