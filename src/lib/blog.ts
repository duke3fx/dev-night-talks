import { createContext } from "react"

import { getBlogIndex } from "../../scripts/posts" with { type: "macro" }

import { splitMarkdown } from "@/lib/blog-markdown"
import type { BlogPost } from "@/types/blog"

export const InitialPostContext = createContext<BlogPost | undefined>(undefined)
export const { posts, sources } = getBlogIndex()
export const tags = [...new Set(posts.flatMap((post) => post.tags))].sort()

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
})

export function formatPostDate(date: string) {
  return dateFormatter.format(new Date(date))
}

export async function getPostBySlug(slug: string, signal?: AbortSignal): Promise<BlogPost | null> {
  const post = posts.find((item) => item.slug === slug)
  if (!post) return null

  const response = await fetch(sources[slug], { signal })
  if (!response.ok) throw new Error(`No se pudo cargar ${slug} (${response.status})`)
  const { content } = splitMarkdown(await response.text())
  return { ...post, content }
}
