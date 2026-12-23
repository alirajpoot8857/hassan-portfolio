<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { gsap } from '@/plugins/gsap'
import { useCursor } from '@/composables/useCursor'
import { MOTION } from '@/motion.config'

const { cursorMode, cursorLabel } = useCursor()
const enabled = ref(false)
const visible = ref(false)
const dotRef = ref(null)
const followerRef = ref(null)

let fxTo = null
let fyTo = null
let dxTo = null
let dyTo = null

function onMove(e) {
  if (!visible.value) {
    visible.value = true
    if (followerRef.value && dotRef.value) {
      gsap.set(followerRef.value, { x: e.clientX, y: e.clientY })
      gsap.set(dotRef.value, { x: e.clientX, y: e.clientY })
    }
  }
  dxTo?.(e.clientX)
  dyTo?.(e.clientY)
  fxTo?.(e.clientX)
  fyTo?.(e.clientY)
}

function onLeave() {
  visible.value = false
}

watch(cursorMode, (mode) => {
  if (!enabled.value || !followerRef.value || !dotRef.value) return
  if (mode === 'view' || mode === 'drag') {
    gsap.to(followerRef.value, { width: 84, height: 84, backgroundColor: '#C6FF3D', borderColor: '#C6FF3D', duration: 0.22, ease: 'power3.out' })
    gsap.to(dotRef.value, { scale: 0, duration: 0.15 })
  } else if (mode === 'link') {
    gsap.to(followerRef.value, { width: 56, height: 56, backgroundColor: 'rgba(198,255,61,0.14)', borderColor: '#C6FF3D', duration: 0.2, ease: 'power3.out' })
    gsap.to(dotRef.value, { scale: 1.35, duration: 0.15 })
  } else if (mode === 'text') {
    gsap.to(followerRef.value, { width: 4, height: 28, borderRadius: 4, backgroundColor: '#C6FF3D', borderColor: '#C6FF3D', duration: 0.18 })
    gsap.to(dotRef.value, { scale: 0, duration: 0.12 })
  } else {
    gsap.to(followerRef.value, { width: 40, height: 40, borderRadius: 9999, backgroundColor: 'transparent', borderColor: 'rgba(242,242,242,0.45)', duration: 0.22, ease: 'power3.out' })
    gsap.to(dotRef.value, { scale: 1, duration: 0.15 })
  }
})

onMounted(async () => {
  if (
    window.matchMedia(MOTION.breakpoints.reducedMotion).matches ||
    window.matchMedia('(pointer: coarse)').matches
  ) {
    return
  }
  enabled.value = true
  await nextTick()

  if (followerRef.value && dotRef.value) {
    dxTo = gsap.quickTo(dotRef.value, 'x', { duration: 0.06, ease: 'none' })
    dyTo = gsap.quickTo(dotRef.value, 'y', { duration: 0.06, ease: 'none' })
    fxTo = gsap.quickTo(followerRef.value, 'x', { duration: 0.26, ease: 'power3.out' })
    fyTo = gsap.quickTo(followerRef.value, 'y', { duration: 0.26, ease: 'power3.out' })
  }

  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('mouseleave', onLeave)
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('mouseleave', onLeave)
  }
})
</script>

<template>
  <div v-if="enabled" class="pointer-events-none fixed inset-0 z-[98]" aria-hidden="true">
    <div
      ref="followerRef"
      class="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border border-[#f2f2f2]/45 transition-opacity duration-150 will-change-transform"
      :class="visible ? 'opacity-100' : 'opacity-0'"
      style="width: 40px; height: 40px"
    >
      <span
        v-if="cursorMode === 'view' || cursorMode === 'drag'"
        class="font-mono text-[11px] font-semibold tracking-[0.12em] uppercase text-[#0B0B0C]"
      >
        {{ cursorLabel || (cursorMode === 'view' ? 'VIEW' : 'DRAG') }}
      </span>
    </div>
    <div
      ref="dotRef"
      class="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C6FF3D] transition-opacity duration-150 will-change-transform"
      :class="visible ? 'opacity-100' : 'opacity-0'"
      style="width: 8px; height: 8px"
    />
  </div>
</template>
