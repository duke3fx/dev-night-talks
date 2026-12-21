import { Link, type LinkProps } from "react-router-dom"

import { prefetchRoute } from "@/lib/prefetch"

export function TransitionLink({ onPointerEnter, onFocus, ...props }: LinkProps) {
  return (
    <Link
      {...props}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        if (!event.defaultPrevented && event.currentTarget.origin === window.location.origin) {
          prefetchRoute(event.currentTarget.pathname)
        }
      }}
      onFocus={(event) => {
        onFocus?.(event)
        if (!event.defaultPrevented && event.currentTarget.origin === window.location.origin) {
          prefetchRoute(event.currentTarget.pathname)
        }
      }}
    />
  )
}
