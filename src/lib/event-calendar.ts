import { isDateOnly, type CommunityEvent } from "./events"

function escapeText(value: string) {
  return value
    .replaceAll("\\", "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replaceAll(",", "\\,")
    .replaceAll(";", "\\;")
}

function utcStamp(date: Date) {
  return date
    .toISOString()
    .replaceAll("-", "")
    .replaceAll(":", "")
    .replace(/\.\d{3}/, "")
}

// Calendar applications unfold continuation lines prefixed by a space.
function foldLine(line: string) {
  const encoder = new TextEncoder()
  let folded = ""
  let bytes = 0
  for (const character of line) {
    const length = encoder.encode(character).length
    if (bytes + length > 75) {
      folded += "\r\n "
      bytes = 1
    }
    folded += character
    bytes += length
  }
  return folded
}

export function buildEventCalendar(event: CommunityEvent, generatedAt: Date = new Date()) {
  const allDay = isDateOnly(event.startsAt)
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Dev Night Talks//Eventos//ES",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:" + escapeText(event.id) + "@devnighttalks",
    "DTSTAMP:" + utcStamp(generatedAt),
    allDay ? "DTSTART;VALUE=DATE:" + event.startsAt.replaceAll("-", "") : "DTSTART:" + utcStamp(new Date(event.startsAt)),
  ]
  if (event.endsAt) {
    lines.push(allDay ? "DTEND;VALUE=DATE:" + event.endsAt.replaceAll("-", "") : "DTEND:" + utcStamp(new Date(event.endsAt)))
  }
  lines.push(
    "SUMMARY:" + escapeText(event.title),
    "DESCRIPTION:" + escapeText(event.description + (allDay ? "\nHorario por confirmar." : "")),
    "LOCATION:" + escapeText(event.location),
  )
  if (event.meetupUrl) lines.push("URL:" + event.meetupUrl)
  lines.push("END:VEVENT", "END:VCALENDAR", "")
  return lines.map(foldLine).join("\r\n")
}
