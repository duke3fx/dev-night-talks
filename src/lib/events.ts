export type CommunityEvent = {
  id: string
  title: string
  description: string
  startsAt: string
  topics: string[]
  location: string
  imageUrl?: string
  meetupUrl?: string
  embedUrl?: string
  endsAt?: string
  agenda?: readonly { title: string; time: string; detail: string }[]
}

export const events: readonly CommunityEvent[] = [
  {
    id: "grok-bot-2026",
    title: "Grok Bot Villahermosa Meetup",
    description: "Meetup de Grok Bot en Villahermosa para conectar, compartir ideas y convivir con la comunidad tech.",
    startsAt: "2026-09-03",
    topics: ["IA", "Grok Bot", "Comunidad"],
    location: "LATI",
    imageUrl: "/events/grok-bot-villahermosa-meetup.webp",
  },
  {
    id: "1",
    title: "Cursor Meetup",
    description:
      "Primer Cursor Meetup en Villahermosa. Comparte casos de uso, flujos de trabajo y aprende con otros desarrolladores que usan IA. Habrá comida, networking y buenas conversaciones.",
    startsAt: "2026-05-30T13:00:00-06:00",
    topics: ["IA", "Cursor", "Productividad"],
    location: "Museo Regional La Cacaotera",
    meetupUrl: "https://luma.com/g3uj926l",
    embedUrl: "https://luma.com/embed/event/evt-xFfw4kgLf538UUF/simple",
  },
  {
    id: "2",
    title: "Dev Night Talks: Cloud & DevOps",
    description: "Sesión sobre contenedores, Kubernetes y mejores prácticas para desplegar aplicaciones en la nube.",
    startsAt: "2025-03-22T18:00:00-06:00",
    topics: ["Cloud", "Docker", "DevOps"],
    location: "Museo Regional La Cacaotera",
  },
  {
    id: "3",
    title: "Dev Night Talks: React & TypeScript",
    description: "Charla sobre patrones avanzados en React, TypeScript para proyectos reales y componentes reutilizables.",
    startsAt: "2025-02-15T18:00:00-06:00",
    topics: ["React", "TypeScript", "Frontend"],
    location: "Coworking Villahermosa",
  },
  {
    id: "4",
    title: "Dev Night Talks: AI Agents",
    description: "Exploración de agentes autónomos de IA, uso de herramientas y su integración en aplicaciones.",
    startsAt: "2025-01-18T18:00:00-06:00",
    topics: ["IA", "Agentes", "Automatización"],
    location: "Museo Regional La Cacaotera",
  },
  {
    id: "5",
    title: "Dev Night Talks: Open Source",
    description: "Cómo contribuir a proyectos open source, git flow, pull requests y comunidad.",
    startsAt: "2024-12-14T18:00:00-06:00",
    topics: ["Git", "Open Source", "Colaboración"],
    location: "Coworking Villahermosa",
  },
  {
    id: "6",
    title: "Dev Night Talks: Primer Meetup",
    description: "El primer encuentro de Dev Night Talks: presentación del grupo, temas a cubrir y networking.",
    startsAt: "2024-11-16T18:00:00-06:00",
    topics: ["Comunidad", "Kickoff", "Networking"],
    location: "Café La Central",
  },
]

export const eventTimeZone = "America/Mexico_City"

const formatDate = new Intl.DateTimeFormat("es-MX", { dateStyle: "full", timeZone: eventTimeZone })
const formatTime = new Intl.DateTimeFormat("es-MX", { timeStyle: "short", hourCycle: "h23", timeZone: eventTimeZone })
const localDay = new Intl.DateTimeFormat("sv-SE", { timeZone: eventTimeZone, year: "numeric", month: "2-digit", day: "2-digit" })

export function isDateOnly(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
}

export function isUpcoming(startsAt: string, now: Date = new Date()): boolean {
  if (Number.isNaN(Date.parse(startsAt))) return true
  if (isDateOnly(startsAt)) return startsAt >= localDay.format(now)
  return Date.parse(startsAt) >= now.getTime()
}

export function formatEventDate(startsAt: string): string {
  if (Number.isNaN(Date.parse(startsAt))) return "Fecha por confirmar"
  if (isDateOnly(startsAt)) {
    return formatDate.format(new Date(startsAt + "T12:00:00-06:00")) + " · Horario por confirmar"
  }
  const start = new Date(startsAt)
  return formatDate.format(start) + " · " + formatTime.format(start) + " h (Villahermosa)"
}

function eventDay(startsAt: string) {
  if (isDateOnly(startsAt)) return startsAt
  if (Number.isNaN(Date.parse(startsAt))) return "9999-12-31"
  return localDay.format(new Date(startsAt))
}

function compareEventStarts(a: CommunityEvent, b: CommunityEvent) {
  // Compare the local calendar day first. Midnight UTC belongs to the preceding day in Villahermosa.
  return eventDay(a.startsAt).localeCompare(eventDay(b.startsAt)) || Date.parse(a.startsAt) - Date.parse(b.startsAt)
}

export function getUpcomingEvents(now: Date = new Date(), catalog: readonly CommunityEvent[] = events) {
  return catalog.filter((event) => isUpcoming(event.startsAt, now)).sort(compareEventStarts)
}
