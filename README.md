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

| Comando           | Descripción                                |
| ----------------- | ------------------------------------------ |
| `bun run dev`     | Servidor de desarrollo con HMR             |
| `bun run build`   | `bun check` y compilación de producción    |
| `bun run preview` | Vista previa del build estático            |
| `bun lint`        | Análisis estático con Bun                  |
| `bun check`       | Verifica los tipos de TypeScript           |
| `bun fmt`         | Formatea los archivos del proyecto         |
| `bun fmt --check` | Verifica el formato sin modificar archivos |
| `bun test`        | Ejecuta las pruebas de `tests/`            |

## Rutas

- `/` — Landing (hero, nosotros, evento, programa, FAQ, partners, CTA Meetup).
- `/groups` — Comunidades relacionadas (AWS, Cursor, Claude Villahermosa); imágenes en `public/groups/*.webp`.

La navegación del header usa `Link` de React Router; las anclas de la landing usan `/#sección` para funcionar también desde `/groups`.

## Estructura relevante

```
src/
  App.tsx              # Router y scroll a hash en la home
  pages/
    Landing.tsx
    Groups.tsx
  components/
    landing/           # Secciones y header/footer
    layout/Layout.tsx
    ui/                # Componentes shadcn
public/
  dev-night-talks.ics  # Evento para calendario
  groups/              # Imágenes WebP de la página Grupos
```

## Variables de entorno

No hay variables obligatorias para desarrollo local. El mapa en “Qué es Dev Night Talks” usa embed de OpenStreetMap y un enlace a la ficha de Google Maps (las URLs `/place/` de Google no se pueden incrustar de forma fiable en iframes de terceros sin Maps Embed API + clave).

## Contribuir

¿Quieres colaborar? Consulta la [guía de contribución](docs/CONTRIBUTING.md) para conocer el flujo de trabajo, convención de commits y guía de pull requests.

## Licencia y créditos

Revisa el repositorio en GitHub para licencia y colaboradores: [github.com/diegodev18/dev-night-talks](https://github.com/diegodev18/dev-night-talks).
