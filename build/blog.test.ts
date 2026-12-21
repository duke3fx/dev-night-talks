import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { describe, expect, it } from "bun:test"

import { parsePost, readBlogEntries } from "./blog"

const document = `---
title: 'Charla: ¿Qué sigue?'
excerpt: "Resumen, con comas"
author: O'Connor
date: 2024-02-29
tags: ["uno, dos", 'tres', tres]
coverImage: '/blog/imagen.jpg'
---

## Charla

---

Contenido`

describe("frontmatter del blog", () => {
  it("lee YAML entrecomillado, CRLF, etiquetas únicas y separadores en el cuerpo", () => {
    expect(parsePost("01-mi-charla.md", document.replaceAll("\n", "\r\n"))).toEqual({
      slug: "mi-charla",
      title: "Charla: ¿Qué sigue?",
      excerpt: "Resumen, con comas",
      author: "O'Connor",
      date: "2024-02-29",
      tags: ["uno, dos", "tres"],
      coverImage: "/blog/imagen.jpg",
      content: "## Charla\r\n\r\n---\r\n\r\nContenido",
    })
  })

  it.each([
    ["title", document.replace("title:", "titulo:")],
    ["excerpt", document.replace('"Resumen, con comas"', '""')],
    ["date", document.replace("2024-02-29", "2025-02-29")],
    ["tags", document.replace(/^tags:.*$/m, "tags: react")],
    ["tags", document.replace(/^tags:.*$/m, "tags: [react, 22]")],
    ["author", document.replace("O'Connor", "false")],
    ["coverImage", document.replace("'/blog/imagen.jpg'", "[]")],
    ["frontmatter", "## No hay metadatos"],
    ["contenido", document.slice(0, document.indexOf("##"))],
  ])("rechaza errores en %s", (field, raw) => {
    expect(() => parsePost("post.md", raw)).toThrow(field)
  })

  it("ordena por fecha y rechaza slugs duplicados aunque los prefijos sean diferentes", () => {
    const root = mkdtempSync(join(tmpdir(), "dev-night-blog-"))
    try {
      const directory = join(root, "content/blog")
      mkdirSync(directory, { recursive: true })
      writeFileSync(join(directory, "01-uno.md"), document)
      writeFileSync(join(directory, "dos.md"), document.replace("2024-02-29", "2024-03-01"))
      expect(readBlogEntries(root).map(({ post }) => post.slug)).toEqual(["dos", "uno"])
      writeFileSync(join(directory, "02-uno.md"), document)
      expect(() => readBlogEntries(root)).toThrow(/Slug duplicado "uno".*01-uno.md.*02-uno.md/)
    } finally {
      rmSync(root, { recursive: true })
    }
  })
})
