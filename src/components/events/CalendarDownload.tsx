import { Button } from "@/components/ui/button"
import { buildEventCalendar } from "@/lib/event-calendar"
import type { CommunityEvent } from "@/lib/events"

type CalendarDownloadProps = { event: CommunityEvent }

export function CalendarDownload({ event }: CalendarDownloadProps) {
  if (Number.isNaN(Date.parse(event.startsAt))) return null

  function downloadCalendar() {
    const calendar = new Blob([buildEventCalendar(event)], { type: "text/calendar;charset=utf-8" })
    const url = URL.createObjectURL(calendar)
    const link = document.createElement("a")
    link.href = url
    link.download = event.id + ".ics"
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <Button variant="outline" onClick={downloadCalendar} aria-label={`Agregar ${event.title} a mi calendario`}>
      Agregar a mi calendario
    </Button>
  )
}
