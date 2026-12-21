export type BlogPostMeta = {
  slug: string
  title: string
  excerpt: string
  date: string
  author: string
  tags: string[]
  coverImage?: string
}

export type BlogPost = BlogPostMeta & {
  content: string
}
