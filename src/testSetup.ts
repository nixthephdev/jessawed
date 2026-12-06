import '@testing-library/jest-dom/vitest'

// jsdom has no matchMedia; GSAP's ScrollTrigger needs it on load. No query matches, so the
// envelope keeps its animated path and the scroll choreography (motion-only) stays off in tests.
if (typeof window.matchMedia !== 'function') {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })
}
