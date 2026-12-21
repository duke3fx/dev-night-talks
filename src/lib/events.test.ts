import { describe, expect, it } from "bun:test"

import { buildEventCalendar } from "./event-calendar"
import { events, formatEventDate, getUpcomingEvents, isDateOnly, isUpcoming, type CommunityEvent } from "./events"

const timedEvent: CommunityEvent = {
  id: "timed-meetup",
  title: "Meetup con horario",
  description: "Encuentro con hora confirmada",
  startsAt: "2026-05-30T13:00:00-06:00",
  topics: ["Comunidad"],
  location: "Villahermosa",
  meetupUrl: "https://example.com/registro",
}
const dateOnlyEvent: CommunityEvent = { ...timedEvent, id: "date-only-meetup", title: "Meetup sin horario", startsAt: "2026-09-03" }
const sampleEvents = [dateOnlyEvent, timedEvent]

function checkCalendarDate(value: string) {
  // Require an explicit offset for timed events and reject normalized dates like February 30.
  expect(value).toMatch(/^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:Z|[+-]\d{2}:\d{2}))?$/)
  expect(Number.isFinite(Date.parse(value))).toBe(true)
  const day = value.slice(0, 10)
  expect(new Date(day).toISOString().slice(0, 10)).toBe(day)
}

describe("published event catalog", () => {
  it("uses unique URL-safe identifiers", () => {
    const ids = events.map((event) => event.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  })

  it.each(events)("has a valid start and optional exclusive end for $id", (event) => {
    checkCalendarDate(event.startsAt)
    if (event.endsAt !== undefined) {
      checkCalendarDate(event.endsAt)
      expect(isDateOnly(event.endsAt)).toBe(isDateOnly(event.startsAt))
      expect(Date.parse(event.endsAt)).toBeGreaterThan(Date.parse(event.startsAt))
    }
  })
})

describe("event dates in Villahermosa", () => {
  it("keeps a date with an unconfirmed time visible through local midnight", () => {
    expect(isUpcoming(dateOnlyEvent.startsAt, new Date("2026-09-04T05:59:59Z"))).toBe(true)
    expect(isUpcoming(dateOnlyEvent.startsAt, new Date("2026-09-04T06:00:00Z"))).toBe(false)
    expect(formatEventDate(dateOnlyEvent.startsAt)).toMatch(/jueves.*3 de septiembre de 2026.*Horario por confirmar/i)
  })

  it("compares confirmed start times as instants and displays local time", () => {
    expect(isUpcoming(timedEvent.startsAt, new Date("2026-05-30T19:00:00Z"))).toBe(true)
    expect(isUpcoming(timedEvent.startsAt, new Date("2026-05-30T19:00:01Z"))).toBe(false)
    expect(formatEventDate(timedEvent.startsAt)).toContain("13:00")
  })

  it("keeps a late local meetup before a date-only event on the following day", () => {
    const late = { ...timedEvent, startsAt: "2026-09-02T22:00:00-06:00" }
    expect(getUpcomingEvents(new Date("2026-09-01T06:00:00Z"), [dateOnlyEvent, late])).toEqual([late, dateOnlyEvent])
  })

  it("selects the nearest upcoming event and permits an empty schedule", () => {
    const upcoming = getUpcomingEvents(new Date("2026-03-01T06:00:00Z"), sampleEvents)
    expect(upcoming.map((event) => event.id)).toEqual([timedEvent.id, dateOnlyEvent.id])
    expect(getUpcomingEvents(new Date("2027-01-01T06:00:00Z"), sampleEvents)).toEqual([])
  })
})

describe("calendar downloads", () => {
  const generatedAt = new Date("2026-03-01T09:10:11.222Z")

  it("uses the selected event's stable ID, UTC timestamps and registration link", () => {
    const calendar = buildEventCalendar({ ...timedEvent, endsAt: "2026-05-30T15:00:00-06:00" }, generatedAt)
    for (const line of [
      "UID:timed-meetup@devnighttalks",
      "DTSTAMP:20260301T091011Z",
      "DTSTART:20260530T190000Z",
      "DTEND:20260530T210000Z",
      "SUMMARY:Meetup con horario",
      "URL:https://example.com/registro",
    ])
      expect(calendar.split("\r\n")).toContain(line)
    expect(calendar.endsWith("END:VCALENDAR\r\n")).toBe(true)
  })

  it("exports a date without inventing a start time or duration", () => {
    const calendar = buildEventCalendar(dateOnlyEvent, generatedAt)
    expect(calendar).toContain("DTSTART;VALUE=DATE:20260903\r\n")
    expect(calendar).not.toContain("DTEND")
    expect(calendar.replaceAll("\r\n ", "")).toContain("Horario por confirmar.")
  })

  it("escapes user-visible fields and folds UTF-8 content lines on character boundaries", () => {
    const title = "á".repeat(65) + ",;\\\r\n¡Hola!"
    const calendar = buildEventCalendar({ ...timedEvent, title }, generatedAt)
    expect(calendar.split("\r\n").every((line) => new TextEncoder().encode(line).length <= 75)).toBe(true)
    expect(calendar.replaceAll("\r\n ", "")).toContain("SUMMARY:" + "á".repeat(65) + "\\,\\;\\\\\\n¡Hola!")
  })
})
