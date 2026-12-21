import { useState } from "react"
import { useParams } from "react-router-dom"

import { EventCard } from "@/components/events/EventCard"
import { SiteFooter } from "@/components/landing/SiteFooter"
import { SiteHeader } from "@/components/landing/SiteHeader"
import { Layout } from "@/components/layout/Layout"
import { MainContent } from "@/components/layout/MainContent"
import { TransitionLink } from "@/components/layout/TransitionLink"
import { Button } from "@/components/ui/button"
import { events, isUpcoming } from "@/lib/events"
import { useEventClock } from "@/lib/use-event-clock"
import NotFound from "@/pages/NotFound"

const filters = { all: "Todos", upcoming: "Próximos", past: "Pasados" } as const
type Filter = keyof typeof filters

export default function Events() {
  const [filter, setFilter] = useState<Filter>("all")
  const now = useEventClock()
  const { eventId } = useParams()
  if (eventId !== undefined) {
    const event = events.find((item) => item.id === eventId)
    if (!event) return <NotFound />
    return (
      <Layout>
        <SiteHeader />
        <MainContent className="mx-auto flex w-full max-w-2xl flex-col items-start gap-6">
          <TransitionLink className="text-link underline" to="/events">
            Ver todos los eventos
          </TransitionLink>
          <EventCard event={event} upcoming={isUpcoming(event.startsAt, now)} heading="h1" showEmbed />
        </MainContent>
        <SiteFooter />
      </Layout>
    )
  }
  const filteredEvents = events.filter((event) => filter === "all" || (filter === "upcoming") === isUpcoming(event.startsAt, now))

  return (
    <Layout>
      <SiteHeader />
      <MainContent className="flex flex-col gap-10">
        <section className="flex flex-col gap-6" aria-labelledby="events-page-heading">
          <div className="flex max-w-3xl flex-col gap-4">
            <h1 id="events-page-heading" className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Eventos
            </h1>
            <p className="text-pretty text-sm text-muted-foreground sm:text-base">
              Explora los próximos encuentros y las sesiones anteriores de Dev Night Talks.
            </p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar eventos por fecha">
            {(Object.keys(filters) as Filter[]).map((key) => (
              <Button
                key={key}
                variant={key === filter ? "default" : "outline"}
                size="sm"
                aria-pressed={key === filter}
                aria-controls="event-results"
                onClick={() => setFilter(key)}
              >
                {filters[key]}
              </Button>
            ))}
          </div>
          <p role="status" className={filteredEvents.length ? "sr-only" : "text-muted-foreground"}>
            {filteredEvents.length
              ? `${filteredEvents.length} eventos en la categoría ${filters[filter]}.`
              : "No hay eventos en esta categoría."}
          </p>
          <div id="event-results" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} upcoming={isUpcoming(event.startsAt, now)} />
            ))}
          </div>
        </section>
      </MainContent>
      <SiteFooter />
    </Layout>
  )
}
