import { renderToString } from "react-dom/server"
import { StaticRouter } from "react-router-dom"
import { readBlogEntries } from "../build/blog"

import { AppRoutes } from "@/App"
import { InitialPostContext } from "@/lib/blog"
import { events, formatEventDate } from "@/lib/events"
import { routeLoaders } from "@/lib/prefetch"
import { publicPaths } from "@/lib/site"

const initialPosts = readBlogEntries(process.cwd()).map(({ post }) => post)
export const paths = publicPaths()
export const cards = events
  .filter((event) => !event.imageUrl)
  .map(({ id, title, startsAt, location }) => ({ id, title, date: formatEventDate(startsAt), location }))

// Resolver las rutas antes de renderizar evita servir el indicador de carga a clientes sin JS.
const serverPages = Object.fromEntries(
  await Promise.all(
    Object.entries({ ...routeLoaders, "*": () => import("@/pages/NotFound") }).map(
      async ([path, load]) => [path, (await load()).default] as const,
    ),
  ),
)

export function render(path: string) {
  const post = initialPosts.find((item) => path === "/blog/" + item.slug)
  const html = renderToString(
    <div id="root" data-path={path}>
      <InitialPostContext value={post}>
        <StaticRouter location={path}>
          <AppRoutes serverPages={serverPages} />
        </StaticRouter>
      </InitialPostContext>
    </div>,
  )
  // React coloca los metadatos y las precargas antes del contenedor de la aplicación.
  const start = html.indexOf('<div id="root"')
  if (start < 0 || html.includes("<!--$!-->")) throw new Error("Render incompleto en " + path)
  const data = post
    ? '<script id="initial-post" type="application/json">' + JSON.stringify(post).replaceAll("<", "\\u003c") + "</script>"
    : ""
  return { head: html.slice(0, start), body: html.slice(start) + data }
}
