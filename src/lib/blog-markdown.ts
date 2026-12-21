export function splitMarkdown(raw: string) {
  const match = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n([\s\S]*)$/.exec(raw)
  if (!match) throw new Error("Falta el bloque de frontmatter delimitado por ---")

  const content = match[2].trim()
  if (!content) throw new Error("La publicación no tiene contenido")
  return { frontmatter: match[1], content }
}
