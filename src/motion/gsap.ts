import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

export { gsap, ScrollTrigger, SplitText, useGSAP }

function query(media: string) {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(media).matches
}

/** Scripted motion runs only when the visitor allows it (and never where matchMedia is missing, e.g. tests). */
export const motionAllowed = () => query('(prefers-reduced-motion: no-preference)')

/** Mouse-style pointer: cursor, tilt and magnetic effects are extras for these devices only. */
export const finePointer = () => query('(pointer: fine)')
