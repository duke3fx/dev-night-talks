import { afterEach, expect, it, spyOn, mock } from "bun:test"

import { getPostBySlug, posts, tags, sources } from "@/lib/blog"

afterEach(() => mock.restore())

it("genera un índice sin cuerpos y una lista de etiquetas sin duplicados", () => {
  expect(posts.every((post) => !("content" in post))).toBe(true)
  expect(tags).toEqual([...new Set(posts.flatMap((post) => post.tags))].sort())
})

it("no pide archivos para slugs desconocidos y permite reintentar solo la publicación solicitada", async () => {
  const request = spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(new Response("<html>404</html>"))
    .mockResolvedValueOnce(new Response("---\ntitle: Prueba\n---\n## Artículo"))
  await expect(getPostBySlug("__proto__")).resolves.toBeNull()
  expect(request).not.toHaveBeenCalled()

  const post = posts[0]
  await expect(getPostBySlug(post.slug)).rejects.toThrow("503")
  await expect(getPostBySlug(post.slug)).rejects.toThrow("frontmatter")
  await expect(getPostBySlug(post.slug)).resolves.toEqual({ ...post, content: "## Artículo" })
  expect(request.mock.calls.map(([url]) => url)).toEqual(Array(3).fill(sources[post.slug]))
})
