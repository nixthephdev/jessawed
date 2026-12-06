/** A YYYY-MM-DD string as a UTC date, or null if it is not a real calendar date. */
export function parseDate(date: string) {
  const parsed = new Date(`${date}T00:00:00Z`)
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === date ? parsed : null
}

/** "3:00 PM", "3 pm" or "15:00" as minutes after midnight, or null. */
export function parseTime(time: string) {
  const match = time.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*([ap])?\.?m?\.?$/i)
  if (!match) return null
  let hours = Number(match[1])
  const minutes = Number(match[2] ?? 0)
  const meridiem = match[3]?.toLowerCase()
  if (minutes > 59 || hours > 23 || (meridiem && (hours < 1 || hours > 12))) return null
  if (meridiem === 'p' && hours !== 12) hours += 12
  if (meridiem === 'a' && hours === 12) hours = 0
  return hours * 60 + minutes
}

export function formatDate(date: string, options: Intl.DateTimeFormatOptions) {
  const parsed = parseDate(date)
  return parsed ? new Intl.DateTimeFormat('en', { ...options, timeZone: 'UTC' }).format(parsed) : ''
}

/** Day, month name, year and weekday of a wedding date, for the large date blocks. */
export function dateParts(date: string) {
  const parsed = parseDate(date)
  if (!parsed) return null
  return {
    day: parsed.getUTCDate(),
    month: formatDate(date, { month: 'long' }),
    year: parsed.getUTCFullYear(),
    weekday: formatDate(date, { weekday: 'long' }),
  }
}

/** Offset of an IANA timezone from UTC at a moment, in milliseconds. */
function zoneOffset(timezone: string, at: number) {
  const name = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, timeZoneName: 'longOffset' })
    .formatToParts(at)
    .find(part => part.type === 'timeZoneName')?.value
  const match = name?.match(/^GMT([+-])(\d{2}):(\d{2})$/)
  if (!match) return 0
  const [, sign, hours, minutes] = match
  return (sign === '-' ? -1 : 1) * (Number(hours) * 60 + Number(minutes)) * 60_000
}

/**
 * The instant a wall-clock time on the wedding date happens in the venue's timezone.
 * Without a readable time it is midnight at the start of that day.
 */
export function weddingInstant(date: string, timezone: string, time = '') {
  const parsed = parseDate(date)
  if (!parsed || !timezone.trim()) return null
  const wall = +parsed + (parseTime(time) ?? 0) * 60_000
  try {
    const guess = wall - zoneOffset(timezone, wall)
    return wall - zoneOffset(timezone, guess)
  } catch {
    return null
  }
}

/** Weeks of the wedding month, Monday first; empty cells are null. */
export function monthGrid(date: string) {
  const parsed = parseDate(date)
  if (!parsed) return null
  const year = parsed.getUTCFullYear()
  const month = parsed.getUTCMonth()
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const lead = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7
  const cells: (number | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, index) => index + 1)]
  while (cells.length % 7) cells.push(null)
  const weeks: (number | null)[][] = []
  for (let index = 0; index < cells.length; index += 7) weeks.push(cells.slice(index, index + 7))
  return { weeks, selected: parsed.getUTCDate(), title: formatDate(date, { month: 'long', year: 'numeric' }) }
}

const stamp = (instant: number) => new Date(instant).toISOString().replace(/[-:]|\.\d{3}/g, '')

type CalendarEvent = { title: string; start: number; hours: number; location: string; details: string }

export function googleCalendarUrl({ title, start, hours, location, details }: CalendarEvent) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${stamp(start)}/${stamp(start + hours * 3_600_000)}`,
    location,
    details,
  })
  return `https://calendar.google.com/calendar/render?${params}`
}

/** A one-event .ics file as a data URL, for Apple Calendar and Outlook. */
export function icsUrl({ title, start, hours, location, details }: CalendarEvent) {
  const escape = (text: string) => text.replace(/[\\,;]/g, match => `\\${match}`).replace(/\n/g, '\\n')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wedding Invitation//EN',
    'BEGIN:VEVENT',
    `UID:${stamp(start)}-wedding@invitation`,
    `DTSTAMP:${stamp(start)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(start + hours * 3_600_000)}`,
    `SUMMARY:${escape(title)}`,
    `LOCATION:${escape(location)}`,
    `DESCRIPTION:${escape(details)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join('\r\n'))}`
}

// ── Words, for classic invitation wording ──

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
const ORDINALS = ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth']

/** 0–99 in words: 27 → "twenty-seven". */
export function numberWords(n: number): string {
  if (n < 20) return ONES[n]
  const tens = TENS[Math.floor(n / 10)]
  return n % 10 ? `${tens}-${ONES[n % 10]}` : tens
}

/** 1–99 as an ordinal in words: 19 → "nineteenth", 21 → "twenty-first". */
export function ordinalWords(n: number): string {
  if (n < 20) return ORDINALS[n]
  const tens = TENS[Math.floor(n / 10)]
  return n % 10 ? `${tens}-${ORDINALS[n % 10]}` : tens.replace(/y$/, 'ieth')
}

/** A year in words: 2027 → "two thousand and twenty-seven" (2000–2099; other years stay numeric). */
export function yearWords(year: number) {
  if (year < 2000 || year > 2099) return String(year)
  const rest = year - 2000
  return rest ? `two thousand and ${numberWords(rest)}` : 'two thousand'
}

/** "3:00 PM" → "three o'clock in the afternoon"; "6:30 PM" → "half past six in the evening". */
export function timeInWords(time: string) {
  const total = parseTime(time)
  if (total === null) return ''
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  if (hours === 12 && minutes === 0) return 'twelve noon'
  if (hours === 0 && minutes === 0) return 'midnight'
  const period = hours < 12 ? 'in the morning' : hours < 17 ? 'in the afternoon' : 'in the evening'
  const word = (h: number) => numberWords(h % 12 || 12)
  let phrase: string
  if (minutes === 0) phrase = `${word(hours)} o'clock`
  else if (minutes === 15) phrase = `quarter past ${word(hours)}`
  else if (minutes === 30) phrase = `half past ${word(hours)}`
  else if (minutes === 45) phrase = `quarter to ${word(hours + 1)}`
  else phrase = `${word(hours)} ${minutes < 10 ? `oh ${numberWords(minutes)}` : numberWords(minutes)}`
  return `${phrase} ${period}`
}

/** "Saturday, the nineteenth of June" for a wedding date. */
export function dateInWords(date: string) {
  const parsed = parseDate(date)
  if (!parsed) return null
  return {
    day: `${formatDate(date, { weekday: 'long' })}, the ${ordinalWords(parsed.getUTCDate())} of ${formatDate(date, { month: 'long' })}`,
    year: yearWords(parsed.getUTCFullYear()),
  }
}
