export type FocalPoint = {
  x: number
  y: number
}

export type WeddingConfig = {
  brideName: string
  groomName: string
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
  welcomeMessage: string
  rsvpUrl: string
  musicPath: string
  photoPath: string
  photoFocalPoint: FocalPoint
}

/**
 * The one file to update when wedding details are confirmed.
 * Date format: YYYY-MM-DD. Times may be written for guests, e.g. "3:30 PM".
 * Focal point values are percentages from 0–100 (x = left/right, y = top/bottom).
 */
export const weddingConfig: WeddingConfig = {
  brideName: 'Jessa',
  groomName: '[Groom’s Name]',
  date: '',
  timezone: '',
  ceremonyTime: '',
  ceremonyVenue: '',
  ceremonyAddress: '',
  ceremonyDirectionsUrl: '',
  receptionTime: '',
  receptionVenue: '',
  receptionAddress: '',
  receptionDirectionsUrl: '',
  attire: '',
  // A short line guests read word by word as they scroll. Clear it to hide the section.
  welcomeMessage: 'Two hearts, one promise, and a day we would love to share with you.',
  rsvpUrl: '',
  musicPath: '/assets/tahanan-wedding.mp3',
  photoPath: '',
  photoFocalPoint: { x: 50, y: 38 },
}
