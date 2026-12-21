import { mkdir, writeFile } from "node:fs/promises"

import { createCanvas, GlobalFonts } from "@napi-rs/canvas"

export async function writeEventCards(cards) {
  if (!cards.length) return
  await mkdir("dist/social", { recursive: true })
  GlobalFonts.registerFromPath(
    "node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
    "JetBrains Mono",
  )
  for (const { id, title, date, location } of cards) {
    const canvas = createCanvas(1200, 630)
    const ctx = canvas.getContext("2d")
    const background = ctx.createLinearGradient(0, 630, 1200, 0)
    background.addColorStop(0, "#072f3c")
    background.addColorStop(0.55, "#111118")
    background.addColorStop(1, "#30214c")
    ctx.fillStyle = background
    ctx.fillRect(0, 0, 1200, 630)
    ctx.fillStyle = "#7eddf3"
    ctx.font = '30px "JetBrains Mono"'
    ctx.fillText("DEV NIGHT TALKS    /    VILLAHERMOSA", 72, 92)
    ctx.fillRect(72, 136, 1056, 2)
    ctx.fillStyle = "#ffffff"
    ctx.font = 'bold 64px "JetBrains Mono"'
    const lines = [""]
    for (const word of title.split(" ")) {
      const line = (lines.at(-1) + " " + word).trim()
      if (ctx.measureText(line).width > 1056 && lines.at(-1)) lines.push(word)
      else lines[lines.length - 1] = line
    }
    const step = Math.min(82, 285 / lines.length)
    ctx.font = "bold " + Math.min(64, step * 0.8) + 'px "JetBrains Mono"'
    lines.forEach((line, index) => ctx.fillText(line, 72, 316 + (index - (lines.length - 1) / 2) * step, 1056))
    ctx.font = '32px "JetBrains Mono"'
    ctx.fillStyle = "#7eddf3"
    ctx.fillText(date, 72, 495, 1056)
    ctx.fillStyle = "#e0e7f0"
    ctx.fillText(location, 72, 553, 1056)
    await writeFile("dist/social/" + id + ".jpg", await canvas.encode("jpeg", 90))
  }
}
