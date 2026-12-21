import { readBlogEntries } from "../build/blog"
import type { BlogPostMeta } from "../src/types/blog"

// Bun ejecuta esta macro al empaquetar. Los cuerpos quedan fuera del JS del cliente.
export function getBlogIndex() {
  const entries = readBlogEntries(process.cwd())
  const posts: BlogPostMeta[] = entries.map(({ post }) => {
    const { slug, title, excerpt, date, author, tags, coverImage } = post
    return { slug, title, excerpt, date, author, tags, coverImage }
  })
  const sources = Object.fromEntries(entries.map(({ filename, post }) => [post.slug, "/content/blog/" + filename]))
  return { posts, sources }
}

export async function readPosts(): Promise<Record<string, string>> {
  const files = Array.from(new Bun.Glob("*.md").scanSync("content/blog")).sort()
  return Object.fromEntries(await Promise.all(files.map(async (file) => [file, await Bun.file("content/blog/" + file).text()])))
}
