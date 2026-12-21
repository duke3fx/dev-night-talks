import { readFile } from "node:fs/promises"

import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test.beforeEach(async ({ page }) => {
  await page.route("https://**/*", (route) => route.abort())
  page.on("pageerror", (error) => {
    throw error
  })
})

test("las rutas del sitemap incluyen contenido, metadatos y enlaces canónicos sin JavaScript", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text()
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]))
  expect(urls.length).toBeGreaterThan(6)
  for (const url of urls) {
    const response = await request.get(url.pathname)
    expect(response.ok()).toBe(true)
    const html = await response.text()
    expect(html).toContain('data-path="' + url.pathname + '"')
    expect(html).toContain("<main")
    expect(html).toContain("<h1")
    expect(html).toContain('rel="canonical" href="' + url.href + '"')
    const image = new URL(html.match(/property="og:image" content="([^"]+)"/)?.[1] ?? "")
    if (image.origin === url.origin) {
      const asset = await request.get(image.pathname)
      expect(asset.headers()["content-type"]).toMatch(/^image\//)
    }
    if (url.pathname.startsWith("/blog/")) expect(html).toContain('"@type":"Article"')
    if (url.pathname.startsWith("/events/")) expect(html).toContain('"@type":"Event"')
  }
})

test("el teclado llega al contenido y la navegación cambia el foco y los metadatos", async ({ page }) => {
  await page.goto("/")
  await page.keyboard.press("Tab")
  await expect(page.getByRole("link", { name: /saltar al contenido/i })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("main")).toBeFocused()
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Eventos", exact: true }).click()
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused()
  await expect(page).toHaveTitle(/^Eventos /)
  await expect(page.locator("link[rel=canonical]")).toHaveCount(1)
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", /\/events$/)
  await page.getByRole("button", { name: "Pasados" }).click()
  await expect(page.getByRole("button", { name: "Pasados" })).toHaveAttribute("aria-pressed", "true")
})

test("la descarga corresponde al encuentro seleccionado", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-05-29T18:00:00Z"))
  await page.goto("/events/1")
  const download = page.waitForEvent("download")
  await page.getByRole("button", { name: /agregar cursor meetup/i }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe("1.ics")
  expect(await readFile(await file.path(), "utf8")).toContain("DTSTART:20260530T190000Z")
})

test("el blog pide solo el artículo elegido y permite reintentar", async ({ page }) => {
  const requests: string[] = []
  await page.route("**/*.md", (route) => {
    requests.push(route.request().url())
    return requests.length === 1 ? route.fulfill({ status: 503 }) : route.continue()
  })
  await page.goto("/blog")
  const tag = page.getByRole("button", { name: "react", exact: true })
  await tag.click()
  await expect(tag).toHaveAttribute("aria-pressed", "true")
  expect(requests).toHaveLength(0)
  await page.getByRole("link", { name: /empezar con react/i }).click()
  await page.getByRole("button", { name: /reintentar/i }).click()
  await expect(page.getByRole("article")).toContainText("Herramientas necesarias")
  expect(requests).toHaveLength(2)
  expect(requests[0]).toBe(requests[1])
})

for (const path of ["/", "/events", "/events/grok-bot-2026", "/blog", "/blog/empezar-con-react", "/join", "/contribute", "/groups"]) {
  test("accesibilidad y ancho móvil de " + path, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto(path)
    await expect(page.getByRole("main")).toBeVisible()
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
  })
}

test("el enlace directo a un artículo muestra el texto sin JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  await page.goto("/blog/empezar-con-react")
  await expect(page.getByRole("heading", { name: "Herramientas necesarias" })).toBeVisible()
  await page.close()
})

test("un fallo al cargar una ruta ofrece recuperación", async ({ page }) => {
  await page.goto("/")
  await page.route("**/*.js", (route) => route.abort())
  await page.getByRole("main").getByRole("link", { name: "Únete a la conversación" }).click()
  await expect(page.getByRole("alert")).toContainText("No se pudo cargar")
  await page.getByRole("link", { name: "Volver al inicio" }).click()
  await expect(page).toHaveURL("/")
})

test("los controles del encabezado no se superponen al cambiar de ancho", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await page.evaluate(() => document.fonts.ready)
  for (const width of [768, 1024, 1100, 1280, 1536]) {
    await page.setViewportSize({ width, height: 850 })
    const gaps = await page.getByRole("banner").evaluate((header) => {
      const bounds = Array.from(header.querySelectorAll("a, button"), (node) => node.getBoundingClientRect()).filter((rect) => rect.width)
      return bounds.slice(1).map((rect, index) => rect.left - bounds[index].right)
    })
    expect(Math.min(...gaps), "Separación a " + width + " px").toBeGreaterThanOrEqual(0)
  }
})
