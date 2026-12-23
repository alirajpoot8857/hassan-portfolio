<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from '@/plugins/gsap'
import { MOTION } from '@/motion.config'

const props = defineProps({
  src: { type: String, required: true },
  alt: { type: String, required: true },
  width: { type: Number, default: 1200 },
  height: { type: Number, default: 1200 },
  sizes: { type: String, default: '(max-width: 768px) 100vw, 50vw' },
  loading: { type: String, default: 'lazy' },
  decoding: { type: String, default: 'async' },
  fetchpriority: { type: String, default: undefined },
  imgClass: { type: String, default: '' },
  reveal: { type: Boolean, default: false },
  parallax: { type: Boolean, default: false },
})

const wrapRef = ref(null)
const imgElRef = ref(null)
let ctx = null

const webpFull = computed(() => props.src.replace(/\.(jpe?g|png)$/i, '.webp'))
const webp800 = computed(() =>
  props.src.includes('/assets/gallery/')
    ? props.src.replace(/\.(jpe?g|png)$/i, '-800.webp')
    : webpFull.value
)
const webpSrcset = computed(() =>
  webp800.value !== webpFull.value
    ? `${webp800.value} 800w, ${webpFull.value} ${props.width}w`
    : `${webpFull.value} ${props.width}w`
)

onMounted(() => {
  if (typeof window === 'undefined' || (!props.reveal && !props.parallax)) return
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return

  ctx = gsap.context(() => {
    if (props.reveal && wrapRef.value) {
      gsap.fromTo(
        wrapRef.value,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.58,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: wrapRef.value,
            start: 'top 92%',
            once: true,
          },
        }
      )
    }

    if (props.reveal && imgElRef.value) {
      gsap.fromTo(
        imgElRef.value,
        { scale: 1.24 },
        {
          scale: 1,
          duration: 0.68,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: wrapRef.value,
            start: 'top 92%',
            once: true,
          },
        }
      )
    }

    if (props.parallax && imgElRef.value && !window.matchMedia('(pointer: coarse)').matches) {
      gsap.fromTo(
        imgElRef.value,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapRef.value,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      )
    }
  }, wrapRef.value)
})

onBeforeUnmount(() => {
  ctx?.revert()
})
</script>

<template>
  <picture ref="wrapRef" class="block w-full h-full overflow-hidden">
    <source type="image/webp" :srcset="webpSrcset" :sizes="sizes" />
    <img
      ref="imgElRef"
      :src="src"
      :alt="alt"
      :width="width"
      :height="height"
      :loading="loading"
      :decoding="decoding"
      :fetchpriority="fetchpriority"
      :class="imgClass"
    />
  </picture>
</template>
