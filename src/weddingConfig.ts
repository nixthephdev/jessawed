export type FocalPoint = {
  x: number
  y: number
}

export type ScheduleItem = {
  time: string
  event: string
}

export type GalleryPhoto = {
  src: string
  alt: string
}

export type Swatch = {
  name: string
  color: string
}

export type WeddingConfig = {
  brideName: string
  groomName: string
  hostLine: string
  invitationWording: string
  date: string
  timezone: string
  location: string
  ceremonyTime: string
  ceremonyVenue: string
  ceremonyAddress: string
  ceremonyDirectionsUrl: string
  receptionTime: string
  receptionVenue: string
  receptionAddress: string
  receptionDirectionsUrl: string
  attire: string
  attireNote: string
  attireColors: Swatch[]
  schedule: ScheduleItem[]
  rsvpUrl: string
  rsvpBy: string
  giftMessage: string
  musicPath: string
  photoPath: string
  photoFocalPoint: FocalPoint
  gallery: GalleryPhoto[]
}

/**
 * The one file to update when wedding details are confirmed.
 *
 * SAMPLE DETAILS: the date, venues, times, attire and schedule below are placeholders
 * so the invitation can be previewed. Replace them before sending the link to guests.
 *
 * Dates use YYYY-MM-DD. Times are written the way guests should read them, e.g. "3:00 PM";
 * the invitation also spells them out ("three o'clock in the afternoon").
 * Leave a text field blank to show "To be announced"; empty lists hide their section.
 * Focal point values are percentages from 0–100 (x = left/right, y = top/bottom).
 */
export const weddingConfig: WeddingConfig = {
  brideName: 'Jessa',
  groomName: 'Dale',
  // The line above the names, e.g. "Together with their families" or "Mr. & Mrs. Santos invite you".
  hostLine: 'Together with their families',
  invitationWording: 'request the honour of your presence at the celebration of their marriage',
  date: '2027-06-19',
  timezone: 'Asia/Manila',
  location: 'Tagaytay City, Cavite',
  ceremonyTime: '3:00 PM',
  ceremonyVenue: 'Our Lady of Lourdes Parish',
  ceremonyAddress: 'Tagaytay City, Cavite',
  ceremonyDirectionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Our+Lady+of+Lourdes+Parish+Tagaytay',
  receptionTime: '6:00 PM',
  receptionVenue: 'Taal Vista Hotel',
  receptionAddress: 'Aguinaldo Highway, Tagaytay City, Cavite',
  receptionDirectionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Taal+Vista+Hotel+Tagaytay',
  attire: 'Formal Attire',
  attireNote: 'We kindly encourage our guests to dress in these tones.',
  attireColors: [
    { name: 'Oxblood', color: '#4a0d1c' },
    { name: 'Mocha', color: '#6b5242' },
    { name: 'Champagne', color: '#d8c3a5' },
    { name: 'Ivory', color: '#f1e9dc' },
  ],
  schedule: [
    { time: '2:30 PM', event: 'Arrival of guests' },
    { time: '3:00 PM', event: 'Wedding ceremony' },
    { time: '4:15 PM', event: 'Family & group portraits' },
    { time: '5:00 PM', event: 'Cocktail hour' },
    { time: '6:00 PM', event: 'Reception & dinner' },
    { time: '7:30 PM', event: 'Toasts & speeches' },
    { time: '8:15 PM', event: 'Cutting of the cake' },
    { time: '8:30 PM', event: 'First dance & celebration' },
    { time: '11:00 PM', event: 'Farewell' },
  ],
  // A link to your RSVP form (e.g. Google Forms). The reply-by date shows either way.
  rsvpUrl: '',
  rsvpBy: '2027-05-01',
  giftMessage: 'Your presence on our wedding day is the greatest gift of all. Should you wish to honour us with a gift, a contribution toward our new home would be received with heartfelt gratitude.',
  musicPath: '/assets/tahanan-wedding.mp3',
  photoPath: '',
  photoFocalPoint: { x: 50, y: 38 },
  // Photos for the gallery, e.g. { src: '/photos/01.jpg', alt: 'Jessa and Dale in Baguio' }.
  // While empty, the gallery shows details from the botanical artwork.
  gallery: [],
}
