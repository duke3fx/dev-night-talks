import type { ComponentProps } from "react"
import { useLocation } from "react-router-dom"

import { mainContentId } from "@/lib/navigation"

type MainContentProps = Pick<ComponentProps<"main">, "children" | "className">

export function MainContent({ children, className }: MainContentProps) {
  const { pathname } = useLocation()

  return (
    <main key={pathname} id={mainContentId} tabIndex={-1} data-slot="main-content" className={className}>
      {children}
    </main>
  )
}
