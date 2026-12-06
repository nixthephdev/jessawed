export type FocalPoint = {
  x: number
  y: number
}

export type ScheduleIcon = 'arrival' | 'ceremony' | 'photos' | 'cocktails' | 'dinner' | 'toasts' | 'cake' | 'dance' | 'sendoff'

export type ScheduleItem = {
  time: string
  event: string
  icon: ScheduleIcon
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
  brideParents: string
  groomParents: string
  date: string
  timezone: string
  ceremonyTime: string
  ceremonyVenue: string
  ceremonyAddress: string
  ceremonyDirectionsUrl: string
  receptionTime: string
  receptionVenue: string
  receptionAddress: string
  receptionDirectionsUrl: string
  attire: string
  attireColors: Swatch[]
  schedule: ScheduleItem[]
  welcomeMessage: string
  rsvpUrl: string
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
 * Date format: YYYY-MM-DD. Times are written the way guests should read them, e.g. "3:00 PM".
 * Leave a text field blank to show "To be announced"; empty lists hide their section.
 * Focal point values are percentages from 0–100 (x = left/right, y = top/bottom).
 */
export const weddingConfig: WeddingConfig = {
  brideName: 'Jessa',
  groomName: 'Mark',
  // Optional, e.g. "Mr. & Mrs. Santos". Shown on the ceremony card when filled.
  brideParents: '',
  groomParents: '',
  date: '2027-06-19',
  timezone: 'Asia/Manila',
  ceremonyTime: '3:00 PM',
  ceremonyVenue: 'Our Lady of Lourdes Parish',
  ceremonyAddress: 'Tagaytay City, Cavite',
  ceremonyDirectionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Our+Lady+of+Lourdes+Parish+Tagaytay',
  receptionTime: '6:00 PM',
  receptionVenue: 'Taal Vista Hotel',
  receptionAddress: 'Aguinaldo Highway, Tagaytay City, Cavite',
  receptionDirectionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Taal+Vista+Hotel+Tagaytay',
  attire: 'Formal attire',
  attireColors: [
    { name: 'Burgundy', color: '#5a0c1f' },
    { name: 'Mocha', color: '#6b5242' },
    { name: 'Champagne', color: '#d9c3a5' },
  ],
  schedule: [
    { time: '2:30 PM', event: 'Guests arrive and are seated', icon: 'arrival' },
    { time: '3:00 PM', event: 'Wedding ceremony', icon: 'ceremony' },
    { time: '4:15 PM', event: 'Family and group photos', icon: 'photos' },
    { time: '5:00 PM', event: 'Cocktail hour', icon: 'cocktails' },
    { time: '6:00 PM', event: 'Reception and dinner', icon: 'dinner' },
    { time: '7:30 PM', event: 'Speeches and toasts', icon: 'toasts' },
    { time: '8:15 PM', event: 'Cutting of the cake', icon: 'cake' },
    { time: '8:30 PM', event: 'First dance and party', icon: 'dance' },
    { time: '11:00 PM', event: 'Send-off', icon: 'sendoff' },
  ],
  // A short line guests read word by word as they scroll. Clear it to hide it.
  welcomeMessage: 'Please join us as we celebrate the beginning of our life together.',
  rsvpUrl: '',
  giftMessage: 'Your presence is the greatest gift we could receive. Should you wish to bless us further, a gift toward our new home would be warmly appreciated.',
  musicPath: '/assets/tahanan-wedding.mp3',
  photoPath: '',
  photoFocalPoint: { x: 50, y: 38 },
  // Photos for the gallery, e.g. { src: '/photos/01.jpg', alt: 'Jessa and Mark in Baguio' }.
  // While empty, the gallery shows details from the botanical artwork.
  gallery: [],
}
