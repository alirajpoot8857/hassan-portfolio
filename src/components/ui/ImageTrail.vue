<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from '@/plugins/gsap'
import { GALLERY_ITEMS } from '@/data/projects'
import { MOTION } from '@/motion.config'

const props = defineProps({
  containerRef: { type: Object, default: null },
})

const poolSize = MOTION.trail.maxVisible
const itemRefs = ref([])
const active = ref(false)
const enabled = ref(false)

const thumbnails = GALLERY_ITEMS.slice(0, 14).map((g) => ({
  src: g.cover.replace('.jpg', '-800.webp'),
  alt: g.title,
}))

let observer = null
let poolIndex = 0
let imgIndex = 0
let lastPos = { x: 0, y: 0 }
let initializedPos = false
let zCounter = 1

function handlePointerMove(e) {
  if (!active.value || !enabled.value) return
  const host = props.containerRef?.value || props.containerRef
  if (!host) return

  const rect = host.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top

  if (!initializedPos) {
    lastPos = { x, y }
    initializedPos = true
    return
  }

  const dist = Math.hypot(x - lastPos.x, y - lastPos.y)
  if (dist < MOTION.trail.distanceThreshold) return

  lastPos = { x, y }
  const el = itemRefs.value[poolIndex]
  if (!el) return

  const thumb = thumbnails[imgIndex % thumbnails.length]
  imgIndex += 1
  poolIndex = (poolIndex + 1) % poolSize
  zCounter += 1

  const img = el.querySelector('img')
  if (img) img.src = thumb.src

  const rot = (Math.random() - 0.5) * 14
  gsap.killTweensOf(el)
  gsap.set(el, {
    x: x - 64,
    y: y - 64,
    zIndex: zCounter,
    rotate: rot,
    scale: 0.45,
    autoAlpha: 0,
  })

  gsap
    .timeline()
    .to(el, {
      scale: 1,
      autoAlpha: 0.65,
      duration: 0.35,
      ease: MOTION.eases.pop,
    })
    .to(
      el,
      {
        scale: 0.85,
        autoAlpha: 0,
        duration: MOTION.trail.fadeAfter,
        ease: 'power2.out',
      },
      '+=0.15'
    )
}

onMounted(() => {
  if (
    window.matchMedia(MOTION.breakpoints.reducedMotion).matches ||
    window.matchMedia('(pointer: coarse)').matches
  ) {
    return
  }
  enabled.value = true

  const host = props.containerRef?.value || props.containerRef
  if (!host) return

  observer = new IntersectionObserver(
    (entries) => {
      active.value = entries.some((entry) => entry.isIntersecting)
    },
    { threshold: 0.05 }
  )
  observer.observe(host)
  host.addEventListener('pointermove', handlePointerMove, { passive: true })
})

onBeforeUnmount(() => {
  observer?.disconnect()
  const host = props.containerRef?.value || props.containerRef
  host?.removeEventListener('pointermove', handlePointerMove)
})
</script>

<template>
  <div
    v-if="enabled"
    class="pointer-events-none absolute inset-0 overflow-hidden z-[1]"
    aria-hidden="true"
  >
    <div
      v-for="n in poolSize"
      :key="n"
      ref="itemRefs"
      class="absolute top-0 left-0 w-32 h-32 rounded-lg overflow-hidden border border-white/15 shadow-2xl opacity-0 will-change-transform"
    >
      <img
        :src="thumbnails[(n - 1) % thumbnails.length].src"
        alt=""
        class="w-full h-full object-cover"
        loading="lazy"
        decoding="async"
      />
    </div>
  </div>
</template>
