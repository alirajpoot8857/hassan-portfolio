<script setup>
import { ref } from 'vue'
import { gsap } from '@/plugins/gsap'
import { MOTION } from '@/motion.config'

const active = ref(false)
const routeLabel = ref('')
const wrapRef = ref(null)
const labelRef = ref(null)
let activeTl = null

function cover(title = 'Hassan Raza') {
  if (typeof window === 'undefined') return Promise.resolve()
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) {
    return Promise.resolve()
  }

  activeTl?.kill()
  routeLabel.value = title
  active.value = true

  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      const accentCols = wrapRef.value?.querySelectorAll('.pt-accent-col') || []
      const darkCols = wrapRef.value?.querySelectorAll('.pt-dark-col') || []

      if (!accentCols.length && !darkCols.length) {
        active.value = false
        resolve()
        return
      }

      activeTl = gsap.timeline({
        onComplete: () => resolve(),
      })

      activeTl
        .set([...accentCols, ...darkCols], { scaleY: 0, transformOrigin: 'bottom' })
        .set(labelRef.value, { autoAlpha: 0, yPercent: 40 })
        .to(accentCols, {
          scaleY: 1,
          duration: 0.22,
          stagger: 0.02,
          ease: MOTION.eases.wipeGsap,
        })
        .to(
          darkCols,
          {
            scaleY: 1,
            duration: 0.24,
            stagger: 0.02,
            ease: MOTION.eases.wipeGsap,
          },
          '-=0.14'
        )
        .to(
          labelRef.value,
          { autoAlpha: 1, yPercent: 0, duration: 0.16, ease: 'power3.out' },
          '-=0.08'
        )
    })
  })
}

function uncover() {
  if (typeof window === 'undefined' || !active.value) {
    active.value = false
    return Promise.resolve()
  }
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) {
    active.value = false
    return Promise.resolve()
  }

  activeTl?.kill()

  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      const accentCols = wrapRef.value?.querySelectorAll('.pt-accent-col') || []
      const darkCols = wrapRef.value?.querySelectorAll('.pt-dark-col') || []

      activeTl = gsap.timeline({
        onComplete: () => {
          active.value = false
          activeTl = null
          resolve()
        },
      })

      activeTl
        .to(labelRef.value, { autoAlpha: 0, yPercent: -40, duration: 0.14, ease: 'power2.in' })
        .to(darkCols, {
          scaleY: 0,
          transformOrigin: 'top',
          duration: 0.26,
          stagger: 0.02,
          ease: MOTION.eases.wipeGsap,
        })
        .to(
          accentCols,
          {
            scaleY: 0,
            transformOrigin: 'top',
            duration: 0.22,
            stagger: 0.018,
            ease: MOTION.eases.wipeGsap,
          },
          '-=0.18'
        )
    })
  })
}

function resetImmediate() {
  activeTl?.kill()
  activeTl = null
  active.value = false
}

defineExpose({ cover, uncover, resetImmediate })
</script>

<template>
  <div
    v-show="active"
    ref="wrapRef"
    class="fixed inset-0 z-[95] pointer-events-none grid place-items-center"
    aria-hidden="true"
  >
    <div class="absolute inset-0 grid grid-cols-4">
      <div v-for="n in 4" :key="`a-${n}`" class="pt-accent-col bg-[#C6FF3D] -mr-[1px]" />
    </div>
    <div class="absolute inset-0 grid grid-cols-4">
      <div v-for="n in 4" :key="`d-${n}`" class="pt-dark-col bg-[#0B0B0C] -mr-[1px]" />
    </div>
    <div
      ref="labelRef"
      class="relative z-10 font-display text-3xl md:text-5xl text-[#F2F2F2] tracking-tight"
    >
      {{ routeLabel }}
    </div>
  </div>
</template>
