import { useState } from "react"
import { CalendarIcon, PinLocation01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { TransitionLink } from "@/components/layout/TransitionLink"
import { CalendarDownload } from "@/components/events/CalendarDownload"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { formatEventDate, type CommunityEvent } from "@/lib/events"

type EventCardProps = { event: CommunityEvent; upcoming: boolean; showEmbed?: boolean; heading?: "h1" | "h2" | "h3" }

export function EventCard({ event, upcoming, showEmbed = false, heading: Heading = "h2" }: EventCardProps) {
  const [failedImage, setFailedImage] = useState<string>()
  return (
    <Card data-slot="event-card">
      {event.imageUrl && failedImage !== event.imageUrl && (
        <img
          src={event.imageUrl}
          alt={`Portada de ${event.title}`}
          className="aspect-square w-full object-cover"
          width={960}
          height={960}
          loading="lazy"
          decoding="async"
          onError={() => setFailedImage(event.imageUrl)}
        />
      )}
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={upcoming ? "default" : "secondary"}>{upcoming ? "Próximo" : "Pasado"}</Badge>
          {event.topics.map((topic) => (
            <Badge key={topic} variant="outline">
              {topic}
            </Badge>
          ))}
        </div>
        <CardTitle>
          <Heading className="font-heading text-lg">
            {Heading === "h1" ? (
              event.title
            ) : (
              <TransitionLink className="hover:underline" to={`/events/${event.id}`}>
                {event.title}
              </TransitionLink>
            )}
          </Heading>
        </CardTitle>
        <CardDescription>{event.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto flex flex-col gap-2 text-sm text-muted-foreground">
        <p className="flex items-start gap-2">
          <HugeiconsIcon icon={CalendarIcon} aria-hidden="true" className="shrink-0" />
          <time dateTime={event.startsAt}>{formatEventDate(event.startsAt)}</time>
        </p>
        <p className="flex items-start gap-2">
          <HugeiconsIcon icon={PinLocation01Icon} aria-hidden="true" className="shrink-0" />
          {event.location}
        </p>
        {upcoming && showEmbed && event.embedUrl && (
          <iframe
            src={event.embedUrl}
            loading="lazy"
            title={`Registro para ${event.title}`}
            className="h-80 w-full border border-border"
            allow="fullscreen; payment"
          />
        )}
      </CardContent>
      {upcoming && (
        <CardFooter className="flex flex-wrap gap-2">
          {event.meetupUrl && (
            <Button asChild>
              <a href={event.meetupUrl} target="_blank" rel="noopener noreferrer">
                Registrarse
              </a>
            </Button>
          )}
          <CalendarDownload event={event} />
        </CardFooter>
      )}
    </Card>
  )
}
