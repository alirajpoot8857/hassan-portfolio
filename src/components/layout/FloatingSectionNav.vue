<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { ScrollTrigger } from '@/plugins/gsap'
import { useLenis } from '@/composables/useLenis'

const { scrollTo } = useLenis()

const activeId = ref('hero')
const isVisible = ref(false)

const sections = [
  { id: 'hero', num: '00', label: 'Intro' },
  { id: 'selected-work', num: '01', label: 'Work' },
  { id: 'design-gallery', num: '02', label: 'Gallery' },
  { id: 'about', num: '03', label: 'About' },
  { id: 'services', num: '04', label: 'Services' },
  { id: 'experience', num: '05', label: 'Timeline' },
  { id: 'process', num: '06', label: 'Process' },
  { id: 'tools', num: '07', label: 'Stack' },
]

let triggers = []
let visTrigger = null
let initTimer = null

function cleanup() {
  clearTimeout(initTimer)
  visTrigger?.kill()
  visTrigger = null
  triggers.forEach((t) => t.kill())
  triggers = []
}

function bindTriggers() {
  if (typeof window === 'undefined') return
  cleanup()

  visTrigger = ScrollTrigger.create({
    start: 280,
    onUpdate: (self) => {
      isVisible.value = self.scroll() > 280
    },
  })
  isVisible.value = (window.scrollY || 0) > 280

  sections.forEach((sec) => {
    const el = document.getElementById(sec.id)
    if (!el) return
    triggers.push(
      ScrollTrigger.create({
        trigger: el,
        start: 'top 52%',
        end: 'bottom 52%',
        onEnter: () => {
          activeId.value = sec.id
        },
        onEnterBack: () => {
          activeId.value = sec.id
        },
      })
    )
  })
}

function jump(id) {
  if (id === 'hero') {
    scrollTo(0)
  } else {
    const el = document.getElementById(id)
    if (el) scrollTo(el)
  }
}

onMounted(async () => {
  await nextTick()
  initTimer = setTimeout(() => {
    bindTriggers()
  }, 80)
})

onBeforeUnmount(() => {
  cleanup()
})
</script>

<template>
  <aside
    class="hidden xl:flex fixed left-5 bottom-6 z-40 flex-col gap-1 rounded-2xl border border-white/12 bg-[#0B0B0C]/85 p-2 backdrop-blur-md transition-all duration-300"
    :class="isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'"
    aria-label="Quick section navigation"
  >
    <button
      v-for="sec in sections"
      :key="sec.id"
      type="button"
      class="group flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-left font-mono text-[10px] uppercase tracking-[0.08em] transition-colors"
      :class="
        activeId === sec.id
          ? 'bg-[#C6FF3D] text-[#0B0B0C] font-semibold'
          : 'text-[#9A9AA2] hover:text-[#F2F2F2] hover:bg-white/5'
      "
      @click="jump(sec.id)"
    >
      <span>{{ sec.num }}</span>
      <span>{{ sec.label }}</span>
    </button>
  </aside>
</template>
