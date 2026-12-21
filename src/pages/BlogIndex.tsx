import { useState } from "react"

import { PostCard } from "@/components/blog/PostCard"
import { SiteFooter } from "@/components/landing/SiteFooter"
import { SiteHeader } from "@/components/landing/SiteHeader"
import { Layout } from "@/components/layout/Layout"
import { MainContent } from "@/components/layout/MainContent"
import { TransitionLink } from "@/components/layout/TransitionLink"
import { Button } from "@/components/ui/button"
import { posts, tags } from "@/lib/blog"

export default function BlogIndex() {
  const [activeTag, setActiveTag] = useState("")
  const filtered = activeTag ? posts.filter((post) => post.tags.includes(activeTag)) : posts

  return (
    <Layout>
      <SiteHeader />
      <MainContent className="flex flex-col gap-16">
        <section className="flex flex-col items-center gap-6 text-center" aria-labelledby="blog-hero-heading">
          <h1 id="blog-hero-heading" className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Blog
          </h1>
          <p className="max-w-xl text-sm text-muted-foreground sm:text-base md:text-lg">
            Artículos, resúmenes de eventos, tutoriales y anuncios de la comunidad.
          </p>
        </section>

        {tags.length > 0 && (
          <section className="flex flex-col gap-4" aria-labelledby="filters-heading">
            <h2 id="filters-heading" className="sr-only">
              Filtrar por etiqueta
            </h2>
            <div className="flex flex-wrap gap-2">
              {["", ...tags].map((tag) => (
                <Button
                  type="button"
                  key={tag}
                  variant={tag === activeTag ? "default" : "outline"}
                  aria-pressed={tag === activeTag}
                  onClick={() => setActiveTag(tag === activeTag ? "" : tag)}
                >
                  {tag || "Todos"}
                </Button>
              ))}
            </div>
            <p className="sr-only" role="status">
              {filtered.length === 1 ? "1 publicación" : `${filtered.length} publicaciones`}
            </p>
          </section>
        )}

        <section aria-labelledby="posts-heading">
          <h2 id="posts-heading" className="sr-only">
            Publicaciones
          </h2>
          {filtered.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground">
              No hay publicaciones {activeTag ? `con la etiqueta "${activeTag}"` : "aún"}.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          )}
        </section>

        <section className="flex flex-col items-center gap-6 border-t border-border pt-16 text-center" aria-labelledby="blog-cta-heading">
          <h2 id="blog-cta-heading" className="font-heading text-xl font-medium text-foreground sm:text-2xl">
            ¿Quieres escribir en el blog?
          </h2>
          <p className="max-w-lg text-sm text-muted-foreground sm:text-base">
            Crea un archivo Markdown en{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">content/blog/</code> con tu contenido y
            abre un pull request.
          </p>
          <ol className="max-w-md text-left text-sm text-muted-foreground sm:text-base">
            <li className="flex gap-2">
              <span className="shrink-0 font-mono text-link">1.</span>
              <span>
                Haz un fork del repositorio y crea una rama{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">feature/blog-tu-post</code>
              </span>
            </li>
            <li className="flex gap-2">
              <span className="shrink-0 font-mono text-link">2.</span>
              <span>
                Crea tu archivo{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">content/blog/tu-post.md</code> con
                frontmatter y contenido
              </span>
            </li>
            <li className="flex gap-2">
              <span className="shrink-0 font-mono text-link">3.</span>
              <span>
                Abre un PR siguiendo la{" "}
                <a
                  href="https://github.com/diegodev18/dev-night-talks/blob/master/docs/CONTRIBUTING.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link underline underline-offset-4 transition-colors hover:text-foreground"
                >
                  guía de contribución
                </a>
              </span>
            </li>
          </ol>
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
            <a
              href="https://github.com/diegodev18/dev-night-talks"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
            >
              Ver repositorio
            </a>
            <TransitionLink
              to="/"
              className="text-sm text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
            >
              Volver al inicio
            </TransitionLink>
          </div>
        </section>
      </MainContent>
      <SiteFooter />
    </Layout>
  )
}
