import { mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { paths, render, cards } from "../src/entry-server.tsx"

import { writeEventCards } from "./event-cards.mjs"

const site = new URL(process.env.SITE_ORIGIN)
const template = await readFile("dist/index.html", "utf8")

if (new Set(paths).size !== paths.length || paths.some((path) => !/^\/[a-z0-9/-]*$/.test(path)))
  throw new Error("Rutas duplicadas o inválidas")
await writeEventCards(cards)
for (const path of [...paths, "/404"]) {
  const { head, body } = render(path)
  if (!head || !body || !body.includes("<main")) throw new Error("Prerender incompleto en " + path)
  const output = template.replace("</head>", () => head + "</head>").replace('<div id="root"></div>', () => body)
  const file = join("dist", path === "/" ? "index.html" : path + ".html")
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, output)
}

const locations = paths.map((path) => "  <url><loc>" + new URL(path, site).href + "</loc></url>")
await writeFile(
  "dist/sitemap.xml",
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...locations,
    "</urlset>",
    "",
  ].join("\n"),
)
await writeFile("dist/robots.txt", "User-agent: *\nAllow: /\nSitemap: " + site.origin + "/sitemap.xml\n")
console.log("Páginas prerenderizadas:", paths.length)
