import type { RefObject } from 'react'
import { gsap, motionAllowed, ScrollTrigger, SplitText, useGSAP } from './gsap'

const EASE = 'expo.out'

/**
 * All scroll choreography for the opened invitation. Runs once the envelope has fully
 * opened; markup opts in with data attributes so the JSX stays readable:
 *   data-split            heading lines rise from a mask ("chars" for letter by letter)
 *   data-reveal           fades up; "stagger" staggers children, "sides" slides them in from alternate sides
 *   data-scrub-words      words brighten as the passage scrolls through view
 *   data-parallax="8"     drifts ±n% while in view
 *   data-clip             frame wipes open from the bottom while its image settles
 *   data-draw             SVG strokes (pathLength=1) trace themselves
 *   data-rule             a hairline grows from the centre
 */
export function useInvitationMotion(rootRef: RefObject<HTMLElement | null>, active: boolean) {
  useGSAP(() => {
    if (!active || !motionAllowed()) return
    const root = rootRef.current!
    const all = <T extends Element = HTMLElement>(selector: string) => gsap.utils.toArray<T>(selector, root)

    // Hero: monogram turns into place, names rise letter by letter, the ampersand blooms.
    const names = all('.hero h2 > span').map(name => SplitText.create(name, { type: 'chars,lines', mask: 'lines' }))
    gsap
      .timeline({ defaults: { ease: EASE }, onComplete: () => names.forEach(split => split.revert()) })
      .from('.hero__monogram', { scale: 0, rotation: -135, duration: 1.5, ease: 'back.out(1.5)' })
      .from('.hero__date', { y: 18, autoAlpha: 0, duration: 1 }, 0.35)
      .from(names.flatMap(split => split.chars), { yPercent: 115, duration: 1.3, stagger: 0.045 }, 0.4)
      .from('.hero h2 em', { scale: 0, rotation: -45, autoAlpha: 0, duration: 1.3, ease: 'back.out(2)' }, 0.75)
      .from('.hero__invitation', { y: 24, autoAlpha: 0, duration: 1.2 }, 1)
      .from('.hero__flourish', { scaleX: 0, autoAlpha: 0, duration: 1.4 }, 1.15)
      .from('.hero', { '--rail': 0, duration: 1.8, ease: 'power3.inOut' }, 0)

    // Leaving the hero: the monogram and names drift apart for depth.
    gsap
      .timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      .to('.hero__monogram', { y: 90, ease: 'none' }, 0)
      .to('.hero h2', { y: 50, ease: 'none' }, 0)

    all('[data-split]').forEach(element => {
      const chars = element.dataset.split === 'chars'
      SplitText.create(element, {
        type: chars ? 'chars,lines' : 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: self =>
          gsap.from(chars ? self.chars : self.lines, {
            yPercent: 115,
            duration: 1.2,
            ease: EASE,
            stagger: chars ? 0.06 : 0.1,
            scrollTrigger: { trigger: element, start: 'top 88%', once: true },
          }),
      })
    })

    all('[data-reveal]').forEach(element => {
      const mode = element.dataset.reveal
      const targets = mode === 'stagger' || mode === 'sides' ? Array.from(element.children) : element
      gsap.from(targets, {
        y: mode === 'sides' ? 20 : 44,
        x: mode === 'sides' ? (index: number) => (index % 2 ? 60 : -60) : 0,
        autoAlpha: 0,
        duration: 1.2,
        ease: EASE,
        stagger: 0.15,
        scrollTrigger: { trigger: element, start: 'top 85%', once: true },
      })
    })

    all('[data-scrub-words]').forEach(element => {
      const split = SplitText.create(element, { type: 'words' })
      gsap.fromTo(split.words, { opacity: 0.16 }, {
        opacity: 1,
        stagger: 0.1,
        ease: 'none',
        scrollTrigger: { trigger: element, start: 'top 80%', end: 'bottom 55%', scrub: 0.6 },
      })
    })

    all('[data-parallax]').forEach(element => {
      const amount = Number(element.dataset.parallax) || 8
      gsap.fromTo(element, { yPercent: -amount }, {
        yPercent: amount,
        ease: 'none',
        scrollTrigger: { trigger: element.parentElement ?? element, start: 'top bottom', end: 'bottom top', scrub: true },
      })
    })

    all('[data-clip]').forEach(element => {
      const media = element.querySelector('img')
      const timeline = gsap.timeline({ scrollTrigger: { trigger: element, start: 'top 82%', once: true } })
      // clearProps so the finished frame never clips its own shadow or corner brackets.
      timeline.from(element, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', clearProps: 'clipPath' })
      if (media) timeline.from(media, { scale: 1.35, duration: 2, ease: EASE }, 0)
    })

    all<SVGGeometryElement>('[data-draw]').forEach(path => {
      gsap.fromTo(path, { strokeDashoffset: 1 }, {
        strokeDashoffset: 0,
        duration: 2.2,
        ease: 'power2.inOut',
        scrollTrigger: { trigger: path.ownerSVGElement ?? path, start: 'top 85%', once: true },
      })
    })

    all('[data-rule]').forEach(rule => {
      gsap.from(rule, {
        scaleX: 0,
        duration: 1.4,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: rule, start: 'top 90%', once: true },
      })
    })

    // Diamond ornaments spin into place as they arrive.
    all('.detail__icon, .rsvp-section__ornament').forEach(icon => {
      gsap.from(icon, {
        scale: 0,
        rotation: -135,
        duration: 1.3,
        ease: 'back.out(1.6)',
        scrollTrigger: { trigger: icon, start: 'top 88%', once: true },
      })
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
