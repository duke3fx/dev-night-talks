import { Link } from "react-router-dom"

import { SiteFooter } from "@/components/landing/SiteFooter"
import { SiteHeader } from "@/components/landing/SiteHeader"
import { Layout } from "@/components/layout/Layout"
import { MainContent } from "@/components/layout/MainContent"
import { Button } from "@/components/ui/button"

export function RouteLoading() {
  return (
    <Layout>
      <SiteHeader />
      <MainContent className="flex flex-1 items-center justify-center py-16">
        <p role="status" className="text-sm text-muted-foreground">
          Cargando página…
        </p>
      </MainContent>
      <SiteFooter />
    </Layout>
  )
}

export function RouteLoadError() {
  return (
    <Layout>
      <SiteHeader />
      <MainContent className="flex flex-1 flex-col items-center justify-center gap-6 py-16 text-center">
        <div role="alert" className="flex flex-col gap-3">
          <h1 className="font-heading text-xl font-semibold">No se pudo cargar la página</h1>
          <p className="text-sm text-muted-foreground">Intenta recargar la página.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={() => window.location.reload()}>Recargar página</Button>
          <Button variant="outline" asChild>
            <Link to="/">Volver al inicio</Link>
          </Button>
        </div>
      </MainContent>
      <SiteFooter />
    </Layout>
  )
}
