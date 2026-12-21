# Dev Night Talks — sitio web

Sitio de la comunidad **Dev Night Talks** (Villahermosa): landing con información del evento, enlaces a Meetup, agenda en calendario (`.ics`), página de **comunidades hermanas** y mapa de ubicación (LATI).

## Stack

- [React](https://react.dev/) 19 y [TypeScript](https://www.typescriptlang.org/)
- [Bun](https://bun.sh/) 1.5.0 para desarrollo, compilación y pruebas
- [Tailwind CSS](https://tailwindcss.com/) 4 con `bun-plugin-tailwind`
- [shadcn/ui](https://ui.shadcn.com/) (Radix) y [Hugeicons](https://hugeicons.com/)
- [React Router](https://reactrouter.com/) 7

## Requisitos

Instala [Bun](https://bun.sh/) 1.5.0 y ejecuta `bun install --frozen-lockfile` desde la raíz del repositorio.

## Scripts

| Comando            | Descripción                                    |
| ------------------ | ---------------------------------------------- |
| `bun run dev`      | Servidor de desarrollo con HMR                 |
| `bun run build`    | `bun check` y prerenderizado de producción     |
| `bun run preview`  | Vista previa del build estático                |
| `bun lint`         | Análisis estático con Bun                      |
| `bun check`        | Verifica los tipos de TypeScript               |
| `bun fmt`          | Formatea los archivos del proyecto             |
| `bun fmt --check`  | Verifica el formato sin modificar archivos     |
| `bun test`         | Pruebas unitarias con Bun                      |
| `bun run test:e2e` | Verifica el sitio compilado con Chromium y axe |

Antes de la primera prueba de navegador, ejecuta `bunx playwright install chromium --only-shell`. Vuelve a compilar con `bun run build` cuando cambie el código o el contenido. Playwright inicia la vista previa en el puerto 4173.

## Rutas

- `/` — Landing (hero, nosotros, evento, programa, FAQ, partners, CTA Meetup).
- `/groups` — Comunidades relacionadas (AWS, Cursor, Claude Villahermosa); imágenes en `public/groups/*.webp`.
- `/join` y `/contribute` — Participación y colaboraciones.
- `/events` y `/events/:eventId` — Catálogo y ficha para compartir cada encuentro.
- `/blog` y `/blog/:slug` — Publicaciones y filtros por etiqueta.

## Actualizar el contenido

### Eventos

Agrega el evento en `src/lib/events.ts` con un identificador único y estable. Usa `startsAt` con fecha y zona horaria como `2026-05-30T13:00:00-06:00`, o solo `AAAA-MM-DD` si falta confirmar la hora. Las fechas se muestran en la zona de Villahermosa. Si proporcionas `endsAt`, usa el mismo formato. Para eventos de día completo, indica el día siguiente como final exclusivo.

La portada, el catálogo, el programa opcional y las descargas de calendario usan estos datos. Los eventos sin hora se muestran hasta que termina el día local. El cartel opcional `imageUrl` se usa también al compartir el enlace. Si falta, la compilación genera una imagen social con nombre, fecha y sede.

### Blog

Crea un archivo en `content/blog/` siguiendo el ejemplo de las demás publicaciones. El nombre sin prefijo numérico ni extensión define la URL. El encabezado YAML requiere `title`, `excerpt`, `date` (AAAA-MM-DD), `author` y `tags` (lista). `coverImage` es opcional. El proceso de compilación rechaza fechas inválidas, artículos vacíos y rutas duplicadas.

## Publicación

Define `SITE_URL` con el origen público completo (HTTPS, sin ruta) antes de compilar. En Vercel se utiliza `VERCEL_PROJECT_PRODUCTION_URL` si falta esa variable. La vista previa local utiliza `http://localhost:4173` como origen predeterminado.

Publica únicamente `dist/`. El servidor debe resolver rutas sin extensión a archivos HTML, como `/events/1` a `/events/1.html`. Vercel ya tiene esta opción en `vercel.json`. La compilación genera HTML con contenido, etiquetas sociales, datos estructurados, `sitemap.xml` y `robots.txt`. Vuelve a compilar para actualizar la versión estática después de cambiar el contenido o al vencer un encuentro. En el navegador, el calendario se actualiza automáticamente.

## Variables de entorno

No hay variables obligatorias para desarrollo local. El mapa en “Qué es Dev Night Talks” usa embed de OpenStreetMap y un enlace a la ficha de Google Maps (las URLs `/place/` de Google no se pueden incrustar de forma fiable en iframes de terceros sin Maps Embed API + clave).

## Contribuir

¿Quieres colaborar? Consulta la [guía de contribución](docs/CONTRIBUTING.md) para conocer el flujo de trabajo, convención de commits y guía de pull requests.

## Licencia y créditos

Revisa el repositorio en GitHub para licencia y colaboradores: [github.com/diegodev18/dev-night-talks](https://github.com/diegodev18/dev-night-talks).
