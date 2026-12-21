import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { parse } from "yaml"

import { splitMarkdown } from "../src/lib/blog-markdown"
import type { BlogPost } from "../src/types/blog"

function requiredText(value: unknown, field: string) {
  if (typeof value !== "string" || !value.trim()) throw new Error(`Se esperaba texto en "${field}"`)
  return value.trim()
}

export function parsePost(filename: string, raw: string): BlogPost {
  const slug = filename.replace(/^\d+-/, "").replace(/\.md$/, "")
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`Slug inválido en ${filename}`)

  const { frontmatter, content } = splitMarkdown(raw)
  const data: unknown = parse(frontmatter)
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("El frontmatter debe ser un objeto")
  const fields = data as Record<string, unknown>
  const date = requiredText(fields.date, "date")
  const timestamp = Date.parse(date)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) {
    throw new Error('Se esperaba una fecha válida AAAA-MM-DD en "date"')
  }
  if (!Array.isArray(fields.tags)) throw new Error('Se esperaba una lista en "tags"')
  const tags = [...new Set(fields.tags.map((tag) => requiredText(tag, "tags")))]

  return {
    slug,
    title: requiredText(fields.title, "title"),
    excerpt: requiredText(fields.excerpt, "excerpt"),
    author: requiredText(fields.author, "author"),
    date,
    tags,
    ...(fields.coverImage !== undefined && { coverImage: requiredText(fields.coverImage, "coverImage") }),
    content,
  }
}

export function readBlogEntries(root: string) {
  const directory = join(root, "content/blog")
  const filenames = readdirSync(directory)
    .filter((name) => name.endsWith(".md"))
    .sort()
  const slugs = new Map<string, string>()
  return filenames
    .map((filename) => {
      const file = join(directory, filename)
      let post: BlogPost
      try {
        post = parsePost(filename, readFileSync(file, "utf8"))
      } catch (error) {
        throw new Error(`${file}: ${error}`, { cause: error })
      }
      const previous = slugs.get(post.slug)
      if (previous) throw new Error(`Slug duplicado "${post.slug}" en ${previous} y ${filename}`)
      slugs.set(post.slug, filename)
      return { filename, post }
    })
    .sort((a, b) => b.post.date.localeCompare(a.post.date))
}
