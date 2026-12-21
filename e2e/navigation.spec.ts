import { expect, test } from "@playwright/test"

test.beforeEach(async ({ page }) => {
  await page.route("https://**/*", (route) => route.abort())
})

test("un clic modificado conserva el comportamiento del navegador", async ({ page }) => {
  await page.goto("/")
  await page.evaluate(() => {
    document.addEventListener(
      "click",
      (event) => {
        document.body.dataset.clickPrevented = String(event.defaultPrevented)
      },
      { once: true },
    )
  })

  const join = page.getByRole("main").getByRole("link", { name: "Únete a la conversación" })
  await join.click({ modifiers: ["ControlOrMeta"] })
  await expect(page.locator("body")).toHaveAttribute("data-click-prevented", "false")
  await expect(page).toHaveURL("/")
})

test("el menú móvil cede el foco al destino y Atrás recupera el desplazamiento", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")

  await page.getByRole("button", { name: "Abrir menú" }).click()
  const dialog = page.getByRole("dialog", { name: "Menú de navegación" })
  await dialog.getByRole("link", { name: "Preguntas frecuentes" }).click()
  const faq = page.getByRole("region", { name: "Preguntas frecuentes" })
  await expect(faq).toBeFocused()
  await expect(faq).toBeInViewport()

  const previousScroll = await page.evaluate(() => window.scrollY)
  const contribute = page.getByRole("link", { name: "Contribuir al proyecto" })
  await contribute.dispatchEvent("click")
  await expect(page.getByRole("heading", { level: 1, name: "Contribuye al proyecto" })).toBeFocused()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await page.goBack()
  await expect(faq).toBeFocused()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(previousScroll)
})

test("el fragmento de un artículo recibe el foco después de cargar el texto", async ({ page }) => {
  await page.route(/01-primer-evento(?:-[\w-]+)?\.md(?:\?.*)?$/, (route) => {
    if (route.request().resourceType() !== "fetch") return route.continue()

    return route.fulfill({
      contentType: "text/markdown",
      body: "---\ntitle: Primer evento\n---\n\n[Ver herramientas](/blog/empezar-con-react#herramientas-necesarias)",
    })
  })
  await page.goto("/blog")
  await page.getByRole("link", { name: /primer evento/i }).click()
  await page.getByRole("link", { name: "Ver herramientas" }).click()

  const heading = page.getByRole("heading", { name: "Herramientas necesarias" })
  await expect(heading).toBeFocused()
  await expect(heading).toBeInViewport()
})
