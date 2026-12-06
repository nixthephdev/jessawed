import type { RefObject } from 'react'
import { gsap, motionAllowed, ScrollTrigger, SplitText, useGSAP } from './gsap'

const EASE = 'expo.out'

/**
 * All scroll choreography for the opened invitation. Runs once the cover has gone;
 * markup opts in with data attributes so the JSX stays readable:
 *   data-hero="…"         pieces of the Save the Date envelope (eyebrow, envelope, photo, flowers)
 *   data-split            heading lines rise from a mask
 *   data-reveal           fades up; "stagger" staggers its children
 *   data-scrub-words      words brighten as the passage scrolls through view
 *   data-sway="left|right|top"  florals grow out from the page edge they are anchored to, then drift with the scroll
 *   data-timeline         the schedule's line draws down as each entry arrives
 */
export function useInvitationMotion(rootRef: RefObject<HTMLElement | null>, active: boolean) {
  useGSAP(() => {
    if (!active || !motionAllowed()) return
    const root = rootRef.current!
    const all = <T extends Element = HTMLElement>(selector: string) => gsap.utils.toArray<T>(selector, root)
    const one = (selector: string) => root.querySelector<HTMLElement>(selector)

    // Save the Date: the envelope rises, the photo slides up out of the pocket,
    // flowers unfurl beside it, the seal presses down and the names rise letter by letter.
    const names = all('.hero__names > span').map(name => SplitText.create(name, { type: 'chars', mask: 'chars' }))
    const hero = gsap.timeline({ defaults: { ease: EASE }, onComplete: () => names.forEach(split => split.revert()) })
    hero
      .from('[data-hero="eyebrow"]', { y: 16, autoAlpha: 0, letterSpacing: '0.6em', duration: 1.4 }, 0)
      .from('[data-hero="envelope"]', { y: 70, autoAlpha: 0, duration: 1.4 }, 0.1)
      .from('[data-hero="photo"]', { yPercent: 55, rotate: 0, duration: 1.6, ease: 'power4.out' }, 0.55)
      .from('[data-hero="flowers"]', { scale: 0.55, rotate: -18, autoAlpha: 0, transformOrigin: '70% 90%', duration: 1.6 }, 0.75)
      .from('.envelope__seal', { scale: 2.4, autoAlpha: 0, duration: 0.9, ease: 'back.out(2.2)' }, 1.05)
      .from(names.flatMap(split => split.chars), { yPercent: 110, duration: 1.2, stagger: 0.05 }, 1)
      .from('.hero__names em', { scale: 0, rotate: -40, autoAlpha: 0, duration: 1.3, ease: 'back.out(2)' }, 1.25)
      .from('.hero__date', { y: 14, autoAlpha: 0, duration: 1 }, 1.5)
      .from('.hero__sketch', { autoAlpha: 0, y: 40, duration: 2.2, ease: 'power2.out' }, 0.4)

    // Scrolling past the envelope: the flowers lean and the sketch drifts. These move inner
    // elements or other properties, so they never fight the intro above.
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      .to('.envelope__flowers img', { rotate: -8, transformOrigin: '70% 90%', ease: 'none' }, 0)
      .to('.hero__sketch', { yPercent: 18, ease: 'none' }, 0)

    all('[data-split]').forEach(element => {
      SplitText.create(element, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: self =>
          gsap.from(self.lines, {
            yPercent: 115,
            duration: 1.2,
            ease: EASE,
            stagger: 0.1,
            scrollTrigger: { trigger: element, start: 'top 90%', once: true },
          }),
      })
    })

    // Burgundy cards lift into place as they arrive.
    all('.card').forEach(card => {
      gsap.from(card, {
        y: 70,
        scale: 0.96,
        autoAlpha: 0,
        duration: 1.3,
        ease: EASE,
        scrollTrigger: { trigger: card, start: 'top 92%', once: true },
      })
    })

    all('[data-reveal]').forEach(element => {
      const targets = element.dataset.reveal === 'stagger' ? Array.from(element.children) : element
      gsap.from(targets, {
        y: 30,
        autoAlpha: 0,
        duration: 1.1,
        ease: EASE,
        stagger: 0.12,
        scrollTrigger: { trigger: element, start: 'top 88%', once: true },
      })
    })

    all('[data-scrub-words]').forEach(element => {
      const split = SplitText.create(element, { type: 'words' })
      gsap.fromTo(split.words, { opacity: 0.2 }, {
        opacity: 1,
        stagger: 0.1,
        ease: 'none',
        scrollTrigger: { trigger: element, start: 'top 85%', end: 'bottom 60%', scrub: 0.6 },
      })
    })

    // Sprigs sit flush against the page edge, so they grow from that edge and only drift
    // vertically: tilting them would pull the painted edge away from the page edge.
    const ORIGINS: Record<string, string> = { left: '0% 50%', right: '100% 50%', top: '100% 0%' }
    all('[data-sway]').forEach(floral => {
      const origin = ORIGINS[floral.dataset.sway ?? ''] ?? '50% 50%'
      gsap.from(floral, {
        scale: 0.55,
        autoAlpha: 0,
        transformOrigin: origin,
        duration: 1.6,
        ease: 'expo.out',
        scrollTrigger: { trigger: floral, start: 'top 90%', once: true },
      })
      gsap.fromTo(floral.firstElementChild, { y: -18 }, {
        y: 18,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: { trigger: floral, start: 'top bottom', end: 'bottom top', scrub: 1 },
      })
    })

    const timeline = one('[data-timeline]')
    if (timeline) {
      gsap.from(timeline, {
        '--line': 0,
        ease: 'none',
        scrollTrigger: { trigger: timeline, start: 'top 80%', end: 'bottom 70%', scrub: 0.5 },
      })
      Array.from(timeline.children).forEach(item => {
        gsap.from(item.children, {
          x: (i: number) => (i < 2 ? -24 : 24),
          autoAlpha: 0,
          duration: 0.9,
          ease: EASE,
          stagger: 0.05,
          scrollTrigger: { trigger: item, start: 'top 86%', once: true },
        })
      })
    }

    gsap.from('.footer > *', {
      y: 24,
      autoAlpha: 0,
      duration: 1.2,
      ease: EASE,
      stagger: 0.12,
      scrollTrigger: { trigger: '.footer', start: 'top 92%', once: true },
    })

    // A thin gold thread across the top of the screen tracks reading progress.
    gsap.fromTo('.scroll-progress', { scaleX: 0 }, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
    })

    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, { dependencies: [active], revertOnUpdate: true })
}
