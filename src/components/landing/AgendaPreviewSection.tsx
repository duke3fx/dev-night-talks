import { CalendarDownload } from "@/components/events/CalendarDownload"
import { getUpcomingEvents } from "@/lib/events"
import { useEventClock } from "@/lib/use-event-clock"

export function AgendaPreviewSection() {
  const [event] = getUpcomingEvents(useEventClock())
  return (
    <section id="agenda" className="scroll-mt-24 flex flex-col items-start gap-4" aria-labelledby="agenda-heading">
      <h2 id="agenda-heading" className="font-heading text-lg font-medium text-foreground sm:text-xl">
        Programa del encuentro
      </h2>
      {event?.agenda?.length ? (
        <ol className="flex flex-col gap-4">
          {event.agenda.map((slot) => (
            <li key={slot.time + slot.title}>
              <h3 className="font-heading font-medium">
                {slot.time} · {slot.title}
              </h3>
              <p className="text-sm text-muted-foreground">{slot.detail}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-muted-foreground">
          {event ? `El programa de ${event.title} está por confirmar.` : "Publicaremos el programa cuando se anuncie el próximo encuentro."}
        </p>
      )}
      {event && <CalendarDownload event={event} />}
    </section>
  )
}
