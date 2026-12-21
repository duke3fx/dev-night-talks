import { useSyncExternalStore } from "react"

import { buildTime } from "@/lib/buildTime"

const listeners = new Set<() => void>()
let interval: number | undefined
let snapshot = buildTime

function refresh() {
  snapshot = Date.now()
  for (const notify of listeners) notify()
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  if (listeners.size === 1) {
    refresh()
    interval = window.setInterval(refresh, 60_000)
    window.addEventListener("focus", refresh)
  }
  return () => {
    listeners.delete(notify)
    if (listeners.size === 0) {
      window.clearInterval(interval)
      window.removeEventListener("focus", refresh)
    }
  }
}

export function useEventClock() {
  return new Date(
    useSyncExternalStore(
      subscribe,
      () => snapshot,
      () => buildTime,
    ),
  )
}
