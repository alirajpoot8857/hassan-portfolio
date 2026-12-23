import { ref } from 'vue'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '@/plugins/gsap'

const lenisInstance = ref(null)
const scrollProgress = ref(0)
const scrollVelocity = ref(0)
let tickerAttached = false
let tickerFn = null
let isLocked = false

export function useLenis() {
  function initLenis() {
    if (typeof window === 'undefined') return null
    if (lenisInstance.value) return lenisInstance.value

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const instance = new Lenis({
      duration: prefersReduced ? 0 : 0.72,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReduced,
      wheelMultiplier: 1.15,
      touchMultiplier: 1.35,
    })

    if (isLocked) {
      instance.stop()
    }

    instance.on('scroll', ({ progress, velocity }) => {
      scrollProgress.value = progress || 0
      scrollVelocity.value = velocity || 0
      ScrollTrigger.update()
    })

    if (!tickerAttached) {
      tickerFn = (time) => {
        lenisInstance.value?.raf(time * 1000)
      }
      gsap.ticker.add(tickerFn)
      gsap.ticker.lagSmoothing(0)
      tickerAttached = true
    }

    lenisInstance.value = instance
    return instance
  }

  function stopLenis() {
    isLocked = true
    lenisInstance.value?.stop()
  }

  function startLenis() {
    isLocked = false
    lenisInstance.value?.start()
  }

  function resizeLenis() {
    lenisInstance.value?.resize()
  }

  function scrollTo(target, options = {}) {
    if (typeof window === 'undefined') return
    if (lenisInstance.value) {
      lenisInstance.value.scrollTo(target, { offset: 0, ...options })
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: options.immediate ? 'auto' : 'smooth' })
    } else if (typeof target === 'string') {
      document.querySelector(target)?.scrollIntoView({ behavior: options.immediate ? 'auto' : 'smooth' })
    } else if (target instanceof HTMLElement) {
      target.scrollIntoView({ behavior: options.immediate ? 'auto' : 'smooth' })
    }
  }

  function destroyLenis() {
    if (tickerAttached && tickerFn) {
      gsap.ticker.remove(tickerFn)
      tickerAttached = false
      tickerFn = null
    }
    lenisInstance.value?.destroy()
    lenisInstance.value = null
  }

  return {
    lenis: lenisInstance,
    scrollProgress,
    scrollVelocity,
    initLenis,
    stopLenis,
    startLenis,
    resizeLenis,
    scrollTo,
    destroyLenis,
  }
}
