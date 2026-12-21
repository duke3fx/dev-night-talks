import { useLayoutEffect, useRef } from "react"
import { useLocation, useNavigationType, type Location } from "react-router-dom"

import { focusWithoutScrolling, getFragmentId, mainContentId } from "@/lib/navigation"

export function RouteNavigation() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const committedLocation = useRef<Location>(null)
  const positions = useRef(new Map<string, ScrollToOptions>())

  useLayoutEffect(() => {
    const scrollRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = "manual"

    const recordPosition = () => {
      if (committedLocation.current) {
        positions.current.set(committedLocation.current.key, { left: window.scrollX, top: window.scrollY })
      }
    }

    window.addEventListener("scroll", recordPosition, { passive: true })

    return () => {
      window.history.scrollRestoration = scrollRestoration
      window.removeEventListener("scroll", recordPosition)
    }
  }, [])

  useLayoutEffect(() => {
    const main = document.getElementById(mainContentId)
    if (!main) return

    const previous = committedLocation.current
    const pathChanged = previous !== null && previous.pathname !== location.pathname
    const fragment = getFragmentId(location.hash)
    const restoredPosition = navigationType === "POP" ? positions.current.get(location.key) : undefined

    function goToFragment() {
      const target = document.getElementById(fragment)
      if (!target) return false

      focusWithoutScrolling(target)
      if (restoredPosition) {
        window.scrollTo(restoredPosition)
      } else {
        target.scrollIntoView({ block: "start" })
      }
      return true
    }

    let observer: MutationObserver | undefined
    const frame = requestAnimationFrame(() => {
      if (previous?.key === location.key) return
      committedLocation.current = location

      if (fragment && goToFragment()) return

      if (restoredPosition) {
        window.scrollTo(restoredPosition)
      } else if (pathChanged || (previous?.hash && !fragment)) {
        window.scrollTo({ top: 0, left: 0 })
      }

      if (pathChanged || (previous?.hash && !fragment)) {
        focusWithoutScrolling(main.querySelector("h1") ?? main)
      }

      if (fragment) {
        observer = new MutationObserver(() => {
          if (goToFragment()) observer?.disconnect()
        })
        observer.observe(main, { attributes: true, attributeFilter: ["id"], childList: true, subtree: true })
      }
    })

    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
    }
  }, [location, navigationType])

  return null
}
