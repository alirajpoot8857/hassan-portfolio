import { gsap } from '@/plugins/gsap'
import { MOTION } from '@/motion.config'

export const vMagnetic = {
  getSSRProps() {
    return {}
  },
  mounted(el, binding) {
    if (typeof window === 'undefined') return
    if (
      window.matchMedia(MOTION.breakpoints.reducedMotion).matches ||
      window.matchMedia('(pointer: coarse)').matches
    ) {
      return
    }

    const strength = binding.value?.strength ?? MOTION.magnetic.strength
    const textEl = el.querySelector('[data-magnetic-text]') || el.firstElementChild

    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' })
    const txTo = textEl ? gsap.quickTo(textEl, 'x', { duration: 0.45, ease: 'power3.out' }) : null
    const tyTo = textEl ? gsap.quickTo(textEl, 'y', { duration: 0.45, ease: 'power3.out' }) : null

    const onMove = (e) => {
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const dist = Math.hypot(dx, dy)
      const radius = Math.max(MOTION.magnetic.radius, rect.width * 0.75)

      if (dist < radius) {
        const pull = 1 - dist / radius
        const mx = dx * strength * pull
        const my = dy * strength * pull
        xTo(mx)
        yTo(my)
        if (txTo && tyTo) {
          txTo(mx * (MOTION.magnetic.textMultiplier - 1))
          tyTo(my * (MOTION.magnetic.textMultiplier - 1))
        }
      }
    }

    const onLeave = () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' })
      if (textEl) {
        gsap.to(textEl, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' })
      }
    }

    el.__magneticHandlers = { onMove, onLeave }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
  },
  unmounted(el) {
    const handlers = el.__magneticHandlers
    if (handlers) {
      el.removeEventListener('pointermove', handlers.onMove)
      el.removeEventListener('pointerleave', handlers.onLeave)
      delete el.__magneticHandlers
    }
  },
}
