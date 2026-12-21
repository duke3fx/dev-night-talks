import { basename } from "node:path"
import { cp, rm } from "node:fs/promises"
import tailwind from "bun-plugin-tailwind"
import { readPosts } from "./posts"

const siteUrl =
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL)
if (!siteUrl) console.warn("Sin SITE_URL, se usarán URLs locales para la vista previa.")
const site = new URL(siteUrl || "http://localhost:4173")
if (!["http:", "https:"].includes(site.protocol) || site.pathname !== "/") throw new Error("SITE_URL debe ser el origen del sitio")
process.env.SITE_ORIGIN = site.origin
process.env.BUILD_TIME = String(Date.now())

await rm("dist", { recursive: true, force: true })
let latinFont = ""
const build = await Bun.build({
  entrypoints: ["./index.html"],
  outdir: "./dist",
  publicPath: "/",
  target: "browser",
  minify: true,
  splitting: true,
  plugins: [
    tailwind,
    {
      name: "jetbrains-mono",
      setup(builder) {
        builder.onResolve({ filter: /jetbrains-mono-latin(-ext)?-wght-normal\.woff2$/ }, async ({ path }) => {
          const font = Bun.file(Bun.resolveSync(path, import.meta.dir))
          const hash = Bun.hash(await font.bytes()).toString(16)
          const url = "/fonts/" + basename(path, ".woff2") + "-" + hash + ".woff2"
          await Bun.write("dist" + url, font)
          if (path.endsWith("mono-latin-wght-normal.woff2")) latinFont = url
          return { path: url, external: true }
        })
      },
    },
  ],
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
    "process.env.SITE_ORIGIN": JSON.stringify(site.origin),
    "process.env.BUILD_TIME": JSON.stringify(process.env.BUILD_TIME),
  },
})
console.log(build.outputs.length, "archivos generados")
await cp("public", "dist", { recursive: true })
const posts = await readPosts()
await Bun.write("dist/posts.json", JSON.stringify(posts))
for (const [filename, raw] of Object.entries(posts)) await Bun.write("dist/content/blog/" + filename, raw)
if (latinFont) {
  const html = await Bun.file("dist/index.html").text()
  const preload = `<link rel="preload" as="font" type="font/woff2" href="${latinFont}" crossorigin>`
  await Bun.write("dist/index.html", html.replace("</head>", preload + "</head>"))
}

await import("../build/site.mjs")
