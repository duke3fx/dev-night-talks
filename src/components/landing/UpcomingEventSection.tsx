import { TransitionLink } from "@/components/layout/TransitionLink"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { formatEventDate, getUpcomingEvents } from "@/lib/events"
import { useEventClock } from "@/lib/use-event-clock"

export function UpcomingEventSection() {
  const [next] = getUpcomingEvents(useEventClock())
  return (
    <section id="evento" className="scroll-mt-24 grid gap-10 lg:grid-cols-2 lg:items-center" aria-labelledby="event-heading">
      <div className="flex justify-center lg:justify-start">
        <Avatar className="size-52 ring-2 ring-primary/35 ring-offset-4 ring-offset-background sm:size-60">
          <AvatarImage
            src="/image.webp"
            alt="Asistentes y organizadores en un meetup de Dev Night Talks"
            width={640}
            height={554}
            loading="lazy"
            decoding="async"
          />
          <AvatarFallback>Comunidad</AvatarFallback>
        </Avatar>
      </div>
      <div className="flex flex-col items-start gap-4">
        <h2 id="event-heading" className="font-heading text-2xl font-semibold tracking-tight text-link sm:text-3xl">
          Próximo encuentro
        </h2>
        {next ? (
          <>
            <h3 className="font-heading text-lg">{next.title}</h3>
            <p className="text-sm text-muted-foreground">
              <time dateTime={next.startsAt}>{formatEventDate(next.startsAt)}</time>
            </p>
            <p className="text-sm">{next.location}</p>
            <Button asChild>
              <TransitionLink to={`/events/${next.id}`}>Ver el evento</TransitionLink>
            </Button>
          </>
        ) : (
          <>
            <p className="text-muted-foreground">Aún no hay una fecha confirmada para el próximo encuentro.</p>
            <Button variant="outline" asChild>
              <TransitionLink to="/events">Explorar eventos anteriores</TransitionLink>
            </Button>
          </>
        )}
      </div>
    </section>
  )
}
