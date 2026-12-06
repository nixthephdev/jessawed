import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, motionAllowed, ScrollTrigger } from './gsap'

/** Weighted wheel scrolling once the invitation is open; touch scrolling stays native. */
export function useSmoothScroll(active: boolean) {
  useEffect(() => {
    if (!active || !motionAllowed()) return

    const lenis = new Lenis({ lerp: 0.1 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [active])
}
