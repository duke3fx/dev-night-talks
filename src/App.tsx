import { Suspense, lazy, type ComponentType } from "react"
import { BrowserRouter, Route, Routes } from "react-router-dom"

import { PageMetadata } from "@/components/layout/PageMetadata"
import { RouteNavigation } from "@/components/layout/RouteNavigation"
import { RouteLoading, RouteLoadError } from "@/components/layout/RouteStatus"
import { routeLoaders } from "@/lib/prefetch"
import Landing from "@/pages/Landing"

function lazyPage(load: () => Promise<{ default: ComponentType }>) {
  return lazy(() => load().catch(() => ({ default: RouteLoadError })))
}

const pages = Object.entries(routeLoaders).map(([path, load]) => ({ path, Page: lazyPage(load) }))
const NotFound = lazyPage(() => import("@/pages/NotFound"))

type AppRoutesProps = { serverPages?: Record<string, ComponentType> }

export function AppRoutes({ serverPages }: AppRoutesProps) {
  return (
    <>
      <PageMetadata />
      <Suspense fallback={<RouteLoading />}>
        <RouteNavigation />
        <Routes>
          <Route path="/" element={<Landing />} />
          {pages.map(({ path, Page }) => (
            <Route key={path} path={path} Component={serverPages?.[path] ?? Page} />
          ))}
          <Route path="*" Component={serverPages?.["*"] ?? NotFound} />
        </Routes>
      </Suspense>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
