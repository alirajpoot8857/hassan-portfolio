<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import gsap from 'gsap'

const emit = defineEmits(['start', 'reveal', 'done'])
const root = ref(null), bar = ref(null)
const show = ref(false), count = ref('000')
const letters = 'HASSAN RAZA'.split('')
const words = ['Branding', 'Social & Ads', 'UI/UX', '3D & AI']
let ctx, safety, finished = false, alive = true

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const loadImage = (src) => new Promise((r) => {
  const img = new Image()
  img.onload = img.onerror = r
  img.src = src
})
const seen = () => { try { return sessionStorage.getItem('hr-intro') } catch { return null } }

function finish() {
  if (finished) return
  finished = true
  clearTimeout(safety)
  try { sessionStorage.setItem('hr-intro', '1') } catch {}
  show.value = false
  emit('reveal')
  emit('done')
}

onMounted(async () => {
  if (seen() || matchMedia('(prefers-reduced-motion: reduce)').matches) return finish()
  show.value = true
  emit('start')
  safety = setTimeout(finish, 6000)
  try {
    await nextTick()
    const state = { v: 0 }
    const render = () => {
      count.value = String(Math.round(state.v)).padStart(3, '0')
      gsap.set(bar.value, { scaleX: state.v / 100 })
    }
    let counting
    ctx = gsap.context(() => {
      gsap.from('.pl-letter', { yPercent: 110, rotate: 8, duration: 0.55, stagger: 0.025, ease: 'expo.out' })
      gsap.timeline()
        .fromTo('.pl-word', { yPercent: 100 }, { yPercent: 0, duration: 0.18, stagger: 0.28 }, 0)
        .to('.pl-word:not(:last-child)', { yPercent: -100, duration: 0.18, stagger: 0.28 }, 0.28)
      counting = gsap.to(state, { v: 90, duration: 1.05, ease: 'power2.inOut', onUpdate: render })
    }, root.value)

    const assets = Promise.allSettled([document.fonts.ready, loadImage('/assets/hassan.jpg')])
    await Promise.all([counting, Promise.race([assets, wait(2200)])])
    if (!alive || finished) return

    ctx.add(() => {
      gsap.timeline({ onComplete: finish })
        .to(state, { v: 100, duration: 0.22, onUpdate: render })
        .to('.pl-letter', { yPercent: -110, duration: 0.32, stagger: 0.015, ease: 'power3.in' })
        .to('.pl-content', { autoAlpha: 0, duration: 0.18 }, '-=0.14')
        .call(() => emit('reveal'))
        .to('.pl-strip', { scaleY: 0, transformOrigin: 'top', duration: 0.5, stagger: 0.05, ease: 'power4.inOut' })
    })
  } catch (e) {
    console.error(e)
    finish()
  }
})

onBeforeUnmount(() => { alive = false; clearTimeout(safety); ctx?.revert() })
</script>

<template>
  <div v-if="show" ref="root" class="pl" role="status" aria-label="Loading portfolio">
    <div class="pl-strips" aria-hidden="true"><i v-for="n in 4" :key="n" class="pl-strip" /></div>
    <div class="pl-content" aria-hidden="true">
      <h2 class="pl-name">
        <span v-for="(c, i) in letters" :key="i" class="pl-letter">{{ c === ' ' ? '\u00a0' : c }}</span>
      </h2>
      <div class="pl-words"><span v-for="w in words" :key="w" class="pl-word">{{ w }}</span></div>
      <span class="pl-count">{{ count }}</span>
      <i ref="bar" class="pl-bar" />
    </div>
  </div>
</template>

<style scoped>
.pl { position: fixed; inset: 0; z-index: 9999; color: #f2f2f2; }
.pl-strips { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(4, 1fr); }
.pl-strip { background: #0b0b0c; margin-right: -1px; }
.pl-content { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 1rem; }
.pl-name { display: flex; overflow: hidden; margin: 0; font: 700 clamp(2.2rem, 10vw, 9rem)/1.05 Syne, sans-serif; }
.pl-letter { display: inline-block; }
.pl-words { position: relative; overflow: hidden; width: 16ch; height: 1.6em; text-align: center; font-family: 'JetBrains Mono', monospace; }
.pl-word { position: absolute; inset: 0; }
.pl-count { position: absolute; left: 5vw; bottom: 5vh; color: #c6ff3d; font: 700 clamp(3rem, 9vw, 7rem)/1 Syne, sans-serif; font-variant-numeric: tabular-nums; }
.pl-bar { position: absolute; left: 0; bottom: 0; width: 100%; height: 3px; background: #c6ff3d; transform: scaleX(0); transform-origin: left; }
</style>
