export const MOTION = {
  durations: {
    micro: 0.2,
    fast: 0.32,
    reveal: 0.6,
    slowReveal: 0.78,
    pageTransition: 0.58,
    skewReset: 0.42,
    scramble: 0.45,
  },
  staggers: {
    chars: 0.014,
    words: 0.03,
    items: 0.04,
    cards: 0.05,
  },
  eases: {
    reveal: 'power3.out',
    entrance: 'expo.out',
    transition: 'power2.inOut',
    pop: 'back.out(1.4)',
    wipe: 'cubic-bezier(0.76, 0, 0.24, 1)',
    wipeGsap: 'power4.inOut',
  },
  cursor: {
    dotSize: 8,
    followerSize: 40,
    lerp: 0.22,
  },
  magnetic: {
    radius: 80,
    strength: 0.32,
    textMultiplier: 1.45,
  },
  trail: {
    distanceThreshold: 90,
    maxVisible: 8,
    fadeAfter: 0.5,
  },
  skew: {
    maxDeg: 4,
  },
  breakpoints: {
    desktop: '(min-width: 1024px) and (pointer: fine)',
    mobile: '(max-width: 1023px), (pointer: coarse)',
    reducedMotion: '(prefers-reduced-motion: reduce)',
  },
}
