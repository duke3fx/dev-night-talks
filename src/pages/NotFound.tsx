import { useState } from "react"
import { ArrowLeft01Icon, Search01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Button } from "@/components/ui/button"
import { MainContent } from "@/components/layout/MainContent"
import { Layout } from "@/components/layout/Layout"
import { SiteFooter } from "@/components/landing/SiteFooter"
import { SiteHeader } from "@/components/landing/SiteHeader"
import { TransitionLink } from "@/components/layout/TransitionLink"

type Page = {
  label: string
  href: string
  description: string
}

const pages: Page[] = [
  { label: "Inicio", href: "/", description: "Página principal de Dev Night Talks" },
  { label: "Comunidades", href: "/groups", description: "Grupos de la comunidad" },
  { label: "Eventos", href: "/events", description: "Próximos eventos y ediciones anteriores" },
  { label: "Unirse", href: "/join", description: "Cómo ser parte de la comunidad" },
  { label: "Contribuir", href: "/contribute", description: "Formas de contribuir al proyecto" },
  { label: "Blog", href: "/blog", description: "Artículos y recursos" },
]

function normalizeSearch(text: string) {
  return text
    .trim()
    .toLocaleLowerCase("es-MX")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
}

export default function NotFound() {
  const [query, setQuery] = useState("")
  const normalizedQuery = normalizeSearch(query)
  const results = normalizedQuery
    ? pages.filter(({ label, description }) => normalizeSearch(`${label} ${description}`).includes(normalizedQuery))
    : []

  return (
    <Layout>
      <SiteHeader />
      <MainContent className="flex flex-col items-center gap-6 py-16 text-center sm:gap-8 sm:py-20">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Página no encontrada</h1>

        <div className="flex w-full max-w-md flex-col gap-2">
          <label className="sr-only" htmlFor="page-search">
            Buscar página
          </label>
          <div className="flex items-center gap-2 border bg-background px-3 py-2 text-sm">
            <HugeiconsIcon icon={Search01Icon} className="size-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden />
            <input
              id="page-search"
              type="search"
              placeholder="Buscar página…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <p role="status" className="text-sm text-muted-foreground">
            {normalizedQuery && results.length === 0 ? "No se encontraron páginas." : null}
          </p>

          {results.length > 0 && (
            <ul className="border bg-background">
              {results.map((page) => (
                <li key={page.href}>
                  <TransitionLink
                    to={page.href}
                    className="flex flex-col gap-0.5 px-4 py-2.5 text-left transition-colors hover:bg-accent focus-visible:outline-offset-[-3px]"
                  >
                    <span className="text-sm font-medium text-foreground">{page.label}</span>
                    <span className="text-xs text-muted-foreground">{page.description}</span>
                  </TransitionLink>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Button variant="outline" size="sm" asChild>
          <TransitionLink to="/">
            <HugeiconsIcon icon={ArrowLeft01Icon} data-icon="inline-start" strokeWidth={2} />
            Volver al inicio
          </TransitionLink>
        </Button>
      </MainContent>
      <SiteFooter />
    </Layout>
  )
}
