import type { RefObject } from 'react'
import { gsap, motionAllowed, ScrollTrigger, SplitText, useGSAP } from './gsap'

const EASE = 'expo.out'

/**
 * All scroll choreography for the opened invitation, kept slow and quiet. Runs once the
 * cover has gone; markup opts in with data attributes so the JSX stays readable:
 *   data-hero="…"            pieces of the hero (eyebrow, arch, photo, meta)
 *   data-split               a heading rises line by line from a mask
 *   data-reveal              fades up out of a soft blur; "stagger" staggers its children
 *   data-floral="left|right" a sprig grows out of the page edge it is anchored to
 *   data-order               the order of events, row by row
 */
export function useInvitationMotion(rootRef: RefObject<HTMLElement | null>, active: boolean) {
  useGSAP(() => {
    if (!active || !motionAllowed()) return
    const root = rootRef.current!
    const all = <T extends Element = HTMLElement>(selector: string) => gsap.utils.toArray<T>(selector, root)

    // Hero: the arch unveils from the bottom while the painting settles, then the names rise.
    const names = all('.hero__names > span').map(name => SplitText.create(name, { type: 'chars', mask: 'chars' }))
    gsap
      .timeline({ defaults: { ease: EASE }, onComplete: () => names.forEach(split => split.revert()) })
      .from('[data-hero="eyebrow"]', { autoAlpha: 0, y: 10, duration: 1.6 }, 0)
      .from('.arch__window', { clipPath: 'inset(100% 0% 0% 0%)', duration: 2, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.1)
      .from('[data-hero="photo"]', { scale: 1.25, duration: 2.6 }, 0.1)
      .from('.arch__frame', { autoAlpha: 0, scale: 0.96, duration: 2 }, 0.8)
      .from(names.flatMap(split => split.chars), { yPercent: 110, duration: 1.5, stagger: 0.06 }, 1)
      .from('.hero__names em', { autoAlpha: 0, duration: 2 }, 1.4)
      .from('[data-hero="meta"]', { autoAlpha: 0, y: 10, duration: 1.4, stagger: 0.15 }, 1.6)
      .from('.scroll-cue', { autoAlpha: 0, duration: 1.2 }, 2.2)

    all('[data-split]').forEach(element => {
      SplitText.create(element, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: self =>
          gsap.from(self.lines, {
            yPercent: 110,
            duration: 1.4,
            ease: EASE,
            stagger: 0.12,
            scrollTrigger: { trigger: element, start: 'top 90%', once: true },
          }),
      })
    })

    all('[data-reveal]').forEach(element => {
      const targets = element.dataset.reveal === 'stagger' ? Array.from(element.children) : element
      gsap.from(targets, {
        y: 22,
        autoAlpha: 0,
        filter: 'blur(6px)',
        duration: 1.4,
        ease: EASE,
        stagger: 0.12,
        clearProps: 'filter',
        scrollTrigger: { trigger: element, start: 'top 90%', once: true },
      })
    })

    all('[data-floral]').forEach(floral => {
      gsap.from(floral, {
        autoAlpha: 0,
        scale: 0.7,
        transformOrigin: floral.dataset.floral === 'right' ? '100% 50%' : '0% 50%',
        duration: 2,
        ease: EASE,
        scrollTrigger: { trigger: floral, start: 'top 92%', once: true },
      })
    })

    all('[data-order] > li').forEach(row => {
      gsap.from(row, {
        autoAlpha: 0,
        y: 16,
        duration: 1.2,
        ease: EASE,
        scrollTrigger: { trigger: row, start: 'top 92%', once: true },
      })
    })

    // A gold hairline under the top bar tracks reading progress.
    gsap.fromTo('.topbar__progress', { scaleX: 0 }, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: '.content', start: 'top top', end: 'bottom bottom', scrub: 0.3 },
    })

    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, { dependencies: [active], revertOnUpdate: true })
}
