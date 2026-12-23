import { gsap } from '@/plugins/gsap'
import { MOTION } from '@/motion.config'

export const vScramble = {
  getSSRProps() {
    return {}
  },
  mounted(el, binding) {
    if (typeof window === 'undefined') return
    if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return

    const originalText = (binding.value?.text || el.textContent || '').trim()
    if (!originalText) return

    el.setAttribute('aria-label', originalText)

    const lockWidth = () => {
      if (binding.value?.fixWidth !== false) {
        const w = el.getBoundingClientRect().width
        if (w > 0) el.style.minWidth = `${Math.ceil(w)}px`
      }
    }

    const runScramble = () => {
      gsap.killTweensOf(el)
      gsap.to(el, {
        duration: MOTION.durations.scramble,
        scrambleText: {
          text: originalText,
          chars: 'upperAndLowerCase',
          speed: 0.55,
          revealDelay: 0.08,
        },
        ease: 'none',
      })
    }

    const triggerMode = binding.value?.mode || 'hover' // 'hover' | 'reveal' | 'both'

    if (triggerMode === 'reveal' || triggerMode === 'both') {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              lockWidth()
              runScramble()
              observer.disconnect()
            }
          })
        },
        { threshold: 0.25 }
      )
      observer.observe(el)
      el.__scrambleObserver = observer
    }

    if (triggerMode === 'hover' || triggerMode === 'both') {
      const onEnter = () => {
        lockWidth()
        runScramble()
      }
      el.addEventListener('pointerenter', onEnter)
      el.__scrambleEnter = onEnter
    }
  },
  unmounted(el) {
    el.__scrambleObserver?.disconnect()
    if (el.__scrambleEnter) {
      el.removeEventListener('pointerenter', el.__scrambleEnter)
    }
    delete el.__scrambleObserver
    delete el.__scrambleEnter
  },
}
