import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"

import App from "@/App"
import { InitialPostContext } from "@/lib/blog"
import "@/styles/index.css"

const root = document.getElementById("root")!
const post = document.getElementById("initial-post")?.textContent
const app = (
  <StrictMode>
    <InitialPostContext value={post ? JSON.parse(post) : undefined}>
      <App />
    </InitialPostContext>
  </StrictMode>
)

if (root.dataset.path === (location.pathname.replace(/\/+$/, "") || "/")) {
  hydrateRoot(root, app)
} else {
  // Una ruta desconocida puede recibir el HTML de inicio como fallback de la SPA.
  if (root.dataset.path) {
    document.head
      .querySelectorAll("title, meta[name=description], meta[name=robots], meta[property], meta[name='twitter:card'], link[rel=canonical]")
      .forEach((node) => node.remove())
  }
  createRoot(root).render(app)
}
