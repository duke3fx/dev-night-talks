import { readPosts } from "./posts"

const preview = process.argv.includes("--preview")
const root = preview ? "dist" : "public"
const files = Object.fromEntries(
  Array.from(new Bun.Glob("**/*").scanSync(root), (path) => ["/" + path, () => new Response(Bun.file(root + "/" + path))]),
)
if (preview) {
  for (const [path, serve] of Object.entries(files)) {
    if (path.endsWith(".html")) files[path === "/index.html" ? "/" : path.slice(0, -5)] = serve
  }
}
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: process.env.PORT ?? (preview ? 4173 : 5173),
  development: !preview,
  routes: {
    ...files,
    "/posts.json": preview ? files["/posts.json"] : async () => Response.json(await readPosts()),
    "/content/blog/:name": (request) => {
      const name = request.params.name
      if (!/^[a-z0-9-]+\.md$/.test(name)) return new Response(null, { status: 404 })
      return new Response(Bun.file((preview ? "dist/" : "") + "content/blog/" + name))
    },
    "/*": preview ? () => new Response(Bun.file("dist/404.html"), { status: 404 }) : (await import("../index.html")).default,
  },
})
console.log(server.url.href)
