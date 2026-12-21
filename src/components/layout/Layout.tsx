import type { ReactNode } from "react"

import { mainContentId } from "@/lib/navigation"
import { cn } from "@/lib/utils"

type LayoutProps = {
  children: ReactNode
  className?: string
}

export function Layout({ children, className }: LayoutProps) {
  return (
    <div data-slot="site-layout" className="dark relative isolate flex min-h-svh flex-col bg-background font-sans text-foreground">
      <a
        href={`#${mainContentId}`}
        className="sr-only focus:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-20 focus-visible:bg-background focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm"
      >
        Saltar al contenido
      </a>
      <div className="landing-rainbow-backdrop" aria-hidden />
      <div className={cn("relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col gap-24 px-6 py-10 sm:gap-32 sm:py-20", className)}>
        {children}
      </div>
    </div>
  )
}
