<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from '@/plugins/gsap'
import { MOTION } from '@/motion.config'

const props = defineProps({
  number: { type: String, required: true }, // e.g. '01'
  label: { type: String, required: true }, // e.g. 'Selected Work'
  title: { type: String, required: true },
  light: { type: Boolean, default: false },
})

const rootRef = ref(null)
const numRef = ref(null)
const fillRef = ref(null)
const displayNum = ref(props.number)

let ctx = null

onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return

  const targetVal = parseInt(props.number.replace(/\D/g, ''), 10)
  const suffix = props.number.replace(/\d/g, '')

  ctx = gsap.context(() => {
    if (!Number.isNaN(targetVal) && targetVal > 0 && numRef.value) {
      const counter = { v: 0 }
      displayNum.value = `00${suffix}`
      gsap.to(counter, {
        v: targetVal,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: rootRef.value,
          start: 'top 86%',
          once: true,
        },
        onUpdate: () => {
          displayNum.value = `${String(Math.round(counter.v)).padStart(2, '0')}${suffix}`
        },
      })
    }

    if (fillRef.value) {
      gsap.fromTo(
        fillRef.value,
        { clipPath: 'inset(0% 100% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.0,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: rootRef.value,
            start: 'top 84%',
            end: 'top 42%',
            scrub: 0.8,
          },
        }
      )
    }
  }, rootRef.value)
})

onBeforeUnmount(() => {
  ctx?.revert()
})
</script>

<template>
  <div ref="rootRef" class="flex flex-col items-start min-w-0">
    <span
      class="inline-flex items-center gap-1.5 font-mono-label mb-2 w-fit"
      :class="light ? 'rounded-full bg-[#C6FF3D] px-3 py-1 text-[#0B0B0C] font-semibold' : 'text-[#C6FF3D]'"
    >
      (<span ref="numRef" class="tabular-nums">{{ displayNum }}</span>)
      <span v-scramble="{ text: label, mode: 'hover' }">{{ label }}</span>
    </span>

    <h2 class="relative block font-display text-[clamp(2rem,4.5vw,4.2rem)] leading-[0.98]">
      <!-- Outline Layer -->
      <span
        aria-hidden="true"
        class="block select-none"
        :style="{
          WebkitTextStroke: light ? '1px rgba(17,17,19,0.28)' : '1px rgba(242,242,242,0.28)',
          color: 'transparent',
        }"
      >
        {{ title }}
      </span>
      <!-- Filled Overlay Layer wiped on scroll -->
      <span
        ref="fillRef"
        class="absolute inset-0 block"
        :class="light ? 'text-[#111113]' : 'text-[#F2F2F2]'"
      >
        {{ title }}
      </span>
    </h2>
  </div>
</template>
