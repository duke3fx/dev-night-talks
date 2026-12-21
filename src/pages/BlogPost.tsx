import { useContext, useEffect, useState } from "react"

import { ArrowLeftIcon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import ReactMarkdown, { type Components } from "react-markdown"
import { useParams } from "react-router-dom"
import rehypeSlug from "rehype-slug"
import remarkGfm from "remark-gfm"

import { SiteFooter } from "@/components/landing/SiteFooter"
import { SiteHeader } from "@/components/landing/SiteHeader"
import { Layout } from "@/components/layout/Layout"
import { MainContent } from "@/components/layout/MainContent"
import { TransitionLink } from "@/components/layout/TransitionLink"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatPostDate, getPostBySlug, InitialPostContext, posts } from "@/lib/blog"
import type { BlogPost as Post, BlogPostMeta } from "@/types/blog"

const markdownComponents: Components = {
  a({ href = "", children, title }) {
    if (/^(?:https?:)?\/\//i.test(href)) {
      return (
        <a href={href} title={title} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      )
    }
    if (href.startsWith("/") || href.startsWith("#")) {
      return (
        <TransitionLink to={href} title={title}>
          {children}
        </TransitionLink>
      )
    }
    return (
      <a href={href} title={title}>
        {children}
      </a>
    )
  },
  img({ src, alt, title }) {
    return (
      <img
        src={src}
        alt={alt ?? ""}
        title={title}
        loading="lazy"
        onError={(event) => {
          event.currentTarget.hidden = true
        }}
      />
    )
  },
  pre({ children }) {
    return <pre tabIndex={0}>{children}</pre>
  },
  table({ children }) {
    return (
      <div role="group" aria-label="Tabla" className="overflow-x-auto" tabIndex={0}>
        <table>{children}</table>
      </div>
    )
  },
}

export default function BlogPost() {
  const { slug } = useParams()
  const meta = posts.find((post) => post.slug === slug)

  return (
    <Layout>
      <SiteHeader />
      <MainContent className="flex flex-col gap-12">
        <TransitionLink
          to="/blog"
          className="flex items-center gap-2 text-sm text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
        >
          <HugeiconsIcon icon={ArrowLeftIcon} className="size-4" strokeWidth={2} aria-hidden />
          Volver al blog
        </TransitionLink>
        {meta ? (
          <Article key={meta.slug} post={meta} />
        ) : (
          <div className="flex flex-col gap-6 text-center">
            <h1 className="font-heading text-4xl font-semibold tracking-tight">404</h1>
            <p className="text-muted-foreground">No se encontró la publicación que buscas.</p>
          </div>
        )}
      </MainContent>
      <SiteFooter />
    </Layout>
  )
}

function PostBody({ slug }: { slug: string }) {
  const initial = useContext(InitialPostContext)
  const [post, setPost] = useState<Post | undefined>(initial?.slug === slug ? initial : undefined)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (post || failed) return
    const controller = new AbortController()
    const { signal } = controller
    // StrictMode puede desmontar el efecto antes de iniciar la petición.
    queueMicrotask(() => {
      if (signal.aborted) return
      void getPostBySlug(slug, signal).then(
        (result) => {
          if (signal.aborted) return
          if (result) setPost(result)
          else setFailed(true)
        },
        () => {
          if (!signal.aborted) setFailed(true)
        },
      )
    })
    return () => controller.abort()
  }, [slug, post, failed])

  if (failed) {
    return (
      <div role="alert" className="flex flex-col items-start gap-4">
        <p>No se pudo cargar la publicación. Verifica tu conexión e inténtalo de nuevo.</p>
        <Button type="button" onClick={() => setFailed(false)}>
          Reintentar
        </Button>
      </div>
    )
  }

  if (!post) {
    return (
      <div role="status" className="flex flex-col gap-6">
        <span className="sr-only">Cargando publicación…</span>
        <div aria-hidden className="flex flex-col gap-4 motion-safe:animate-pulse">
          <div className="h-10 w-3/4 bg-muted" />
          <div className="h-5 w-1/3 bg-muted" />
          <div className="mt-8 h-40 bg-muted" />
        </div>
      </div>
    )
  }

  return (
    <div className="prose wrap-anywhere">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug]} components={markdownComponents}>
        {post.content}
      </ReactMarkdown>
    </div>
  )
}

function Article({ post }: { post: BlogPostMeta }) {
  const currentIndex = posts.indexOf(post)
  const prevPost = posts[currentIndex + 1]
  const nextPost = posts[currentIndex - 1]

  return (
    <>
      <article aria-labelledby="post-title">
        {post.coverImage && (
          <div className="mb-8 overflow-hidden">
            <img
              src={post.coverImage}
              alt=""
              className="w-full object-cover"
              onError={(e) => {
                e.currentTarget.hidden = true
              }}
            />
          </div>
        )}

        <header className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
          <h1 id="post-title" className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-4xl">
            {post.title}
          </h1>
          <div className="flex items-center gap-4 text-xs text-muted-foreground sm:text-sm">
            <span>{post.author}</span>
            <span aria-hidden>&middot;</span>
            <time dateTime={post.date}>{formatPostDate(post.date)}</time>
          </div>
        </header>

        <div className="mt-8">
          <PostBody slug={post.slug} />
        </div>
      </article>

      {(prevPost || nextPost) && (
        <nav className="flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:gap-6" aria-label="Navegación entre publicaciones">
          {prevPost ? (
            <TransitionLink
              to={`/blog/${prevPost.slug}`}
              className="group flex flex-1 flex-col gap-1 rounded border border-border p-4 transition-colors hover:bg-muted"
            >
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <HugeiconsIcon icon={ArrowLeftIcon} className="size-3.5" strokeWidth={2} aria-hidden />
                Anterior
              </span>
              <span className="font-heading text-sm font-medium text-foreground group-hover:text-link">{prevPost.title}</span>
            </TransitionLink>
          ) : (
            <div className="hidden flex-1 sm:block" />
          )}
          {nextPost ? (
            <TransitionLink
              to={`/blog/${nextPost.slug}`}
              className="group flex flex-1 flex-col items-end gap-1 rounded border border-border p-4 text-right transition-colors hover:bg-muted"
            >
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                Siguiente
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" strokeWidth={2} aria-hidden />
              </span>
              <span className="font-heading text-sm font-medium text-foreground group-hover:text-link">{nextPost.title}</span>
            </TransitionLink>
          ) : null}
        </nav>
      )}
    </>
  )
}
