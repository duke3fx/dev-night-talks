import { EventCard } from "@/components/events/EventCard"
import { TransitionLink } from "@/components/layout/TransitionLink"
import { Button } from "@/components/ui/button"
import { getUpcomingEvents } from "@/lib/events"
import { useEventClock } from "@/lib/use-event-clock"

export function EventsSection() {
  const upcoming = getUpcomingEvents(useEventClock())
  if (!upcoming.length) return null

  return (
    <section id="eventos" className="scroll-mt-24 flex flex-col gap-6" aria-labelledby="eventos-heading">
      <h2 id="eventos-heading" className="font-heading text-2xl font-semibold tracking-tight text-link sm:text-3xl">
        Próximos eventos
      </h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {upcoming.map((event) => (
          <EventCard key={event.id} event={event} upcoming showEmbed heading="h3" />
        ))}
      </div>
      <div className="flex justify-center">
        <Button variant="outline" size="sm" asChild>
          <TransitionLink to="/events">Ver todos los eventos</TransitionLink>
        </Button>
      </div>
    </section>
  )
}
