import { posts } from "@/lib/blog"
import { events } from "@/lib/events"

const pages = new Map([
  [
    "/",
    [
      "Comunidad tech en Villahermosa",
      "Conoce Dev Night Talks, la comunidad de charlas, encuentros y networking para desarrolladores en Villahermosa, Tabasco.",
    ],
  ],
  ["/groups", ["Comunidades", "Conoce a los grupos locales de AWS, Cursor y Claude en Villahermosa."]],
  ["/join", ["Únete a la comunidad", "Descubre cómo participar en los encuentros de Dev Night Talks en Villahermosa."]],
  ["/contribute", ["Contribuir", "Colabora con el sitio de Dev Night Talks, comparte ideas y conoce a quienes contribuyen al proyecto."]],
  ["/events", ["Eventos", "Consulta próximos encuentros y sesiones anteriores de Dev Night Talks en Villahermosa."]],
  ["/blog", ["Blog", "Tutoriales, crónicas de encuentros y novedades de la comunidad tecnológica de Villahermosa."]],
])

export function publicPaths() {
  return [...pages.keys(), ...posts.map((post) => "/blog/" + post.slug), ...events.map((event) => "/events/" + event.id)]
}

export function pageMetadata(path: string) {
  const origin = process.env.NODE_ENV === "production" ? process.env.SITE_ORIGIN! : window.location.origin
  const absolute = (value: string) => new URL(value, origin).href
  const post = posts.find((post) => path === "/blog/" + post.slug)
  const event = events.find((event) => path === "/events/" + event.id)
  const page = pages.get(path)
  const missing = !post && !event && !page
  const title = (post?.title ?? event?.title ?? page?.[0] ?? "Página no encontrada") + " | Dev Night Talks"
  const description = post?.excerpt ?? event?.description ?? page?.[1] ?? "La página solicitada no existe."
  const fallback = event && process.env.NODE_ENV === "production" ? "/social/" + event.id + ".jpg" : "/image.webp"
  const image = absolute(post?.coverImage ?? event?.imageUrl ?? fallback)
  const url = absolute(path)
  const organization = {
    "@type": "Organization",
    name: "Dev Night Talks",
    url: absolute("/"),
    sameAs: ["https://www.meetup.com/dev-night-talks", "https://www.instagram.com/devnighttalks/"],
  }
  const entity = post
    ? {
        "@type": "Article",
        headline: post.title,
        author: { "@type": "Person", name: post.author },
        datePublished: post.date,
        publisher: organization,
        url,
        image,
        description,
      }
    : event
      ? {
          "@type": "Event",
          name: event.title,
          startDate: event.startsAt,
          endDate: event.endsAt,
          location: { "@type": "Place", name: event.location, address: "Villahermosa, Tabasco, México" },
          url,
          image,
          description,
        }
      : path === "/"
        ? organization
        : null
  return {
    title,
    description,
    image,
    url,
    missing,
    type: post ? "article" : "website",
    schema: entity && JSON.stringify({ "@context": "https://schema.org", ...entity }).replaceAll("<", "\\u003c"),
  }
}
