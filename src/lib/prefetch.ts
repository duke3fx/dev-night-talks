import { matchPath } from "react-router-dom"

const loadEvents = () => import("@/pages/Events")

export const routeLoaders = {
  "/groups": () => import("@/pages/Groups"),
  "/join": () => import("@/pages/Join"),
  "/contribute": () => import("@/pages/Contribute"),
  "/blog": () => import("@/pages/BlogIndex"),
  "/blog/:slug": () => import("@/pages/BlogPost"),
  "/events": loadEvents,
  "/events/:eventId": loadEvents,
}

const prefetched = new WeakSet<() => Promise<unknown>>()

export function prefetchRoute(pathname: string) {
  const match = Object.entries(routeLoaders).find(([pattern]) => matchPath(pattern, pathname))
  if (!match) return

  const [, load] = match
  if (prefetched.has(load)) return

  prefetched.add(load)
  void load().catch(() => prefetched.delete(load))
}
