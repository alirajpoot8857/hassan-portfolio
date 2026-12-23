<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { gsap, SplitText, ScrollTrigger } from '@/plugins/gsap'
import { PROFILE } from '@/data/profile'
import { MOTION } from '@/motion.config'
import { useCursor } from '@/composables/useCursor'
import ResponsiveImage from '@/components/ui/ResponsiveImage.vue'
import ImageTrail from '@/components/ui/ImageTrail.vue'

const props = defineProps({
  revealReady: { type: Boolean, default: false },
})

const { setCursor, resetCursor } = useCursor()

const heroRef = ref(null)
const headlineRef = ref(null)
const sublineRef = ref(null)
const ctaGroupRef = ref(null)
const portraitBoxRef = ref(null)
const portraitInnerRef = ref(null)
const textColRef = ref(null)
const spinBadgeRef = ref(null)
const brushPathRef = ref(null)
const figmaBoxRef = ref(null)
const figmaCursorRef = ref(null)
const blob1Ref = ref(null)
const blob2Ref = ref(null)
const dotCanvasRef = ref(null)
const scrollCueDotRef = ref(null)
const trustBarRef = ref(null)

const accentWords = ['brands', 'ads', 'websites', 'reels']
const activeWordIdx = ref(0)
const lahoreTime = ref('--:-- PKT')

let ctx = null
let wordInterval = null
let clockInterval = null
let dotRaf = null
let splitInstance = null
let hasPlayedIntro = false
let pointerPos = { x: -999, y: -999 }
let tiltXTo = null
let tiltYTo = null
let dotNeedsDraw = false
let dotVisible = true

function updateLahoreTime() {
  try {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: PROFILE.timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
    lahoreTime.value = `${fmt.format(new Date())} PKT`
  } catch {
    lahoreTime.value = 'Lahore, PK'
  }
}

function initDotGrid() {
  const canvas = dotCanvasRef.value
  const host = heroRef.value
  if (!canvas || !host || typeof window === 'undefined') return
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return

  const ctx2d = canvas.getContext('2d')
  if (!ctx2d) return

  let width = 0
  let height = 0
  const spacing = 44

  const drawFrame = () => {
    ctx2d.clearRect(0, 0, width, height)
    const hasPointer = pointerPos.x > -500 && pointerPos.y > -500
    for (let x = spacing / 2; x < width; x += spacing) {
      for (let y = spacing / 2; y < height; y += spacing) {
        let ox = x
        let oy = y
        let alpha = 0.13
        let isNear = false
        if (hasPointer) {
          const dx = pointerPos.x - x
          const dy = pointerPos.y - y
          const distSq = dx * dx + dy * dy
          if (distSq < 22500 && distSq > 1) {
            const dist = Math.sqrt(distSq)
            const pull = (1 - dist / 150) * 10
            ox += (dx / dist) * pull
            oy += (dy / dist) * pull
            alpha = 0.14 + (1 - dist / 150) * 0.35
            isNear = true
          }
        }
        ctx2d.fillStyle = isNear ? `rgba(198,255,61,${alpha})` : `rgba(242,242,242,${alpha})`
        ctx2d.fillRect(ox - 1.1, oy - 1.1, 2.2, 2.2)
      }
    }
  }

  const resize = () => {
    const rect = host.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    width = rect.width
    height = rect.height
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
    drawFrame()
  }
  resize()
  window.addEventListener('resize', resize)

  const io = new IntersectionObserver(
    (entries) => {
      dotVisible = entries.some((e) => e.isIntersecting)
    },
    { threshold: 0.02 }
  )
  io.observe(host)

  const loop = () => {
    if (dotVisible && dotNeedsDraw) {
      dotNeedsDraw = false
      drawFrame()
    }
    dotRaf = requestAnimationFrame(loop)
  }
  dotRaf = requestAnimationFrame(loop)

  return () => {
    io.disconnect()
    window.removeEventListener('resize', resize)
    if (dotRaf) cancelAnimationFrame(dotRaf)
  }
}

let cleanupDots = null

function onHeroPointerMove(e) {
  if (!heroRef.value) return
  const rect = heroRef.value.getBoundingClientRect()
  pointerPos.x = e.clientX - rect.left
  pointerPos.y = e.clientY - rect.top
  dotNeedsDraw = true

  if (
    window.matchMedia(MOTION.breakpoints.reducedMotion).matches ||
    window.matchMedia('(pointer: coarse)').matches
  ) {
    return
  }

  // 3D portrait tilt up to 6 deg via quickTo (zero tween churn)
  if (tiltXTo && tiltYTo) {
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    tiltYTo(nx * 12)
    tiltXTo(-ny * 12)
  }
}

function onHeroPointerLeave() {
  pointerPos = { x: -999, y: -999 }
  dotNeedsDraw = true
  tiltXTo?.(0)
  tiltYTo?.(0)
}

function playRevealAnimation() {
  if (hasPlayedIntro || typeof window === 'undefined') return
  hasPlayedIntro = true
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return

  ctx = gsap.context(() => {
    if (portraitBoxRef.value && !window.matchMedia('(pointer: coarse)').matches) {
      gsap.set(portraitBoxRef.value, { transformPerspective: 900 })
      tiltXTo = gsap.quickTo(portraitBoxRef.value, 'rotateX', { duration: 0.35, ease: 'power2.out' })
      tiltYTo = gsap.quickTo(portraitBoxRef.value, 'rotateY', { duration: 0.35, ease: 'power2.out' })
    }

    // SplitText 3D character flip-up on headline
    if (headlineRef.value) {
      splitInstance = SplitText.create(headlineRef.value, {
        type: 'lines,words,chars',
        mask: 'lines',
      })
      gsap.from(splitInstance.chars, {
        yPercent: 115,
        rotateX: -55,
        autoAlpha: 0,
        transformOrigin: '50% 100%',
        duration: 0.55,
        stagger: 0.008,
        ease: MOTION.eases.entrance,
      })
    }

    if (sublineRef.value) {
      gsap.from(sublineRef.value, {
        y: 18,
        autoAlpha: 0,
        duration: 0.52,
        delay: 0.12,
        ease: MOTION.eases.reveal,
      })
    }

    if (ctaGroupRef.value) {
      gsap.from(ctaGroupRef.value.children, {
        y: 16,
        autoAlpha: 0,
        duration: 0.48,
        stagger: 0.05,
        delay: 0.18,
        ease: MOTION.eases.reveal,
      })
    }

    // Brush stroke draw under headline
    if (brushPathRef.value) {
      gsap.fromTo(
        brushPathRef.value,
        { drawSVG: '0%' },
        { drawSVG: '100%', duration: 0.68, delay: 0.22, ease: 'power3.out' }
      )
    }

    // Figma selection box & Hassan cursor micro-animation
    if (figmaBoxRef.value && figmaCursorRef.value) {
      gsap.fromTo(
        figmaBoxRef.value,
        { autoAlpha: 0, scale: 0.97 },
        { autoAlpha: 1, scale: 1, duration: 0.48, delay: 0.26, ease: 'power3.out' }
      )
      gsap.to(figmaCursorRef.value, {
        x: 16,
        y: -8,
        duration: 2.0,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    }

    // Portrait clip reveal + inner scale 1.15 -> 1
    if (portraitBoxRef.value && portraitInnerRef.value) {
      gsap.fromTo(
        portraitBoxRef.value,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.72, delay: 0.08, ease: 'power4.out' }
      )
      gsap.fromTo(
        portraitInnerRef.value,
        { scale: 1.15 },
        { scale: 1, duration: 0.85, delay: 0.08, ease: 'power3.out' }
      )
    }

    // Floating tool badges at different depths
    const badges = heroRef.value?.querySelectorAll('.hero-float-badge')
    badges?.forEach((el, idx) => {
      const depth = Number(el.dataset.depth || 1)
      gsap.fromTo(
        el,
        { y: 18, autoAlpha: 0, scale: 0.9 },
        { y: 0, autoAlpha: 1, scale: 1, duration: 0.48, delay: 0.24 + idx * 0.035, ease: MOTION.eases.pop }
      )
      gsap.to(el, {
        y: idx % 2 === 0 ? -7 * depth : 7 * depth,
        duration: 2.2 + idx * 0.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    })

    if (trustBarRef.value) {
      gsap.from(trustBarRef.value.children, {
        y: 16,
        autoAlpha: 0,
        duration: 0.5,
        stagger: 0.06,
        delay: 0.28,
        ease: 'power3.out',
      })
    }

    if (scrollCueDotRef.value) {
      gsap.to(scrollCueDotRef.value, {
        y: 10,
        opacity: 0.25,
        duration: 1.1,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    }

    // Ambient lime gradient blobs paused offscreen
    if (blob1Ref.value && blob2Ref.value) {
      const blobTl = gsap.timeline({ repeat: -1, yoyo: true })
      blobTl
        .to(blob1Ref.value, { x: 40, y: -30, scale: 1.12, duration: 7, ease: 'sine.inOut' }, 0)
        .to(blob2Ref.value, { x: -35, y: 28, scale: 0.92, duration: 8, ease: 'sine.inOut' }, 0)

      ScrollTrigger.create({
        trigger: heroRef.value,
        start: 'top bottom',
        end: 'bottom top',
        onEnter: () => blobTl.play(),
        onLeave: () => blobTl.pause(),
        onEnterBack: () => blobTl.play(),
        onLeaveBack: () => blobTl.pause(),
      })
    }

    // Circular badge spin speeds up on scroll
    if (spinBadgeRef.value) {
      const spinTween = gsap.to(spinBadgeRef.value, {
        rotation: 360,
        duration: 14,
        repeat: -1,
        ease: 'none',
      })
      ScrollTrigger.create({
        trigger: heroRef.value,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => {
          const vel = Math.min(5, 1 + Math.abs(self.getVelocity()) / 400)
          gsap.to(spinTween, { timeScale: vel, duration: 0.25, overwrite: true })
        },
      })
    }

    // Scroll-out parallax: text moves faster than image and fades
    if (window.matchMedia('(min-width: 1024px)').matches) {
      gsap.to(textColRef.value, {
        y: -70,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.value,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
      gsap.to(portraitBoxRef.value, {
        y: -24,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.value,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    }
  }, heroRef.value)
}

watch(
  () => props.revealReady,
  (val) => {
    if (val) playRevealAnimation()
  },
  { immediate: true }
)

onMounted(() => {
  updateLahoreTime()
  clockInterval = setInterval(updateLahoreTime, 15000)
  wordInterval = setInterval(() => {
    activeWordIdx.value = (activeWordIdx.value + 1) % accentWords.length
  }, 2200)
  cleanupDots = initDotGrid()
  if (props.revealReady) playRevealAnimation()
})

onBeforeUnmount(() => {
  clearInterval(wordInterval)
  clearInterval(clockInterval)
  cleanupDots?.()
  splitInstance?.revert()
  ctx?.revert()
})
</script>

<template>
  <section
    id="hero"
    ref="heroRef"
    class="relative min-h-screen flex items-center pt-28 pb-16 md:pt-32 md:pb-24 overflow-hidden bg-[#0B0B0C]"
    @pointermove="onHeroPointerMove"
    @pointerleave="onHeroPointerLeave"
  >
    <!-- Interactive Bending Dot Grid -->
    <canvas
      ref="dotCanvasRef"
      class="pointer-events-none absolute inset-0 w-full h-full z-0"
      aria-hidden="true"
    />

    <!-- Slow Lime Gradient Blobs (GPU-light radial gradients, zero CSS blur filter) -->
    <div
      ref="blob1Ref"
      class="pointer-events-none absolute -top-32 -left-32 w-[560px] h-[560px] rounded-full will-change-transform"
      style="background: radial-gradient(circle, rgba(198,255,61,0.16) 0%, rgba(198,255,61,0.04) 42%, transparent 70%);"
      aria-hidden="true"
    />
    <div
      ref="blob2Ref"
      class="pointer-events-none absolute -bottom-16 right-1/5 w-[500px] h-[500px] rounded-full will-change-transform"
      style="background: radial-gradient(circle, rgba(198,255,61,0.12) 0%, rgba(198,255,61,0.03) 42%, transparent 70%);"
      aria-hidden="true"
    />

    <!-- Mouse Image Trail (behind text & buttons) -->
    <ImageTrail :container-ref="heroRef" />

    <div class="relative z-10 shell w-full">
      <!-- Top Meta Strip -->
      <div class="flex flex-wrap items-center justify-between gap-4 pb-8 mb-8 border-b border-white/10">
        <div class="flex items-center gap-3">
          <span class="relative flex h-2.5 w-2.5" aria-hidden="true">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C6FF3D] opacity-75" />
            <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#C6FF3D]" />
          </span>
          <span class="font-mono text-xs uppercase tracking-[0.09em] text-[#F2F2F2]">
            {{ PROFILE.availabilityText }}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-4 font-mono text-xs uppercase tracking-[0.08em] text-[#9A9AA2]">
          <span>{{ PROFILE.city }}</span>
          <span class="text-white/25">•</span>
          <span class="text-[#C6FF3D]">{{ lahoreTime }}</span>
        </div>
      </div>

      <!-- 12-Col Hero Grid -->
      <div class="editorial-grid items-center">
        <!-- Left Content Column -->
        <div ref="textColRef" class="col-span-12 lg:col-span-7 xl:col-span-8 space-y-7">
          <!-- Cycling Accent Focus Pill -->
          <div class="inline-flex items-center gap-3 rounded-full border border-white/15 bg-[#1B1B1E]/85 px-4 py-1.5 backdrop-blur-sm">
            <span class="font-mono text-[11px] uppercase tracking-[0.12em] text-[#9A9AA2]">
              Focus
            </span>
            <span class="h-3 w-[1px] bg-white/15" />
            <span class="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#C6FF3D] min-w-[8ch]">
              {{ accentWords[activeWordIdx] }}
            </span>
          </div>

          <!-- Headline inside Figma-style selection box -->
          <div class="relative inline-block">
            <div
              ref="figmaBoxRef"
              class="pointer-events-none hidden sm:block absolute -inset-3 md:-inset-4 border border-[#C6FF3D]/45 rounded-sm"
              aria-hidden="true"
            >
              <span class="absolute -top-1.5 -left-1.5 w-2.5 h-2.5 bg-[#0B0B0C] border border-[#C6FF3D]" />
              <span class="absolute -top-1.5 -right-1.5 w-2.5 h-2.5 bg-[#0B0B0C] border border-[#C6FF3D]" />
              <span class="absolute -bottom-1.5 -left-1.5 w-2.5 h-2.5 bg-[#0B0B0C] border border-[#C6FF3D]" />
              <span class="absolute -bottom-1.5 -right-1.5 w-2.5 h-2.5 bg-[#C6FF3D]" />
              <span
                ref="figmaCursorRef"
                class="absolute -bottom-7 right-2 inline-flex items-center gap-1 rounded-full bg-[#C6FF3D] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#0B0B0C] shadow-lg"
              >
                <svg class="w-2.5 h-2.5" viewBox="0 0 14 14" fill="currentColor">
                  <path d="M1 1L6 13L8.2 7.8L13 5.8L1 1Z" />
                </svg>
                Hassan
              </span>
            </div>

            <h1
              ref="headlineRef"
              class="font-display text-[clamp(2.55rem,6.4vw,6.15rem)] leading-[0.96] tracking-[-0.03em] text-[#F2F2F2]"
            >
              {{ PROFILE.heroHeadline }}
            </h1>

            <!-- Lime Brush Underline SVG -->
            <svg
              class="mt-3 w-52 sm:w-72 h-4 text-[#C6FF3D] overflow-visible"
              viewBox="0 0 280 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                ref="brushPathRef"
                d="M2 11C64 4 148 2 278 9"
                stroke="#C6FF3D"
                stroke-width="3.2"
                stroke-linecap="round"
              />
            </svg>
          </div>

          <p ref="sublineRef" class="max-w-2xl text-[clamp(1rem,1.35vw,1.25rem)] text-[#9A9AA2] leading-relaxed">
            {{ PROFILE.heroSubheadline }}
          </p>

          <!-- Primary Conversion Buttons -->
          <div ref="ctaGroupRef" class="flex flex-wrap items-center gap-4 pt-2">
            <a
              v-magnetic
              :href="PROFILE.whatsappUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-accent"
              @mouseenter="setCursor('link')"
              @mouseleave="resetCursor()"
            >
              <span data-magnetic-text class="inline-flex items-center gap-2">
                WhatsApp Hassan
                <span aria-hidden="true">↗</span>
              </span>
            </a>

            <a
              v-magnetic
              href="#selected-work"
              class="btn-outline"
              @mouseenter="setCursor('link')"
              @mouseleave="resetCursor()"
            >
              <span data-magnetic-text class="inline-flex items-center gap-2">
                View my work
                <span aria-hidden="true">↓</span>
              </span>
            </a>

            <a
              :href="PROFILE.behanceUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="u-link font-mono text-xs uppercase tracking-[0.09em] text-[#9A9AA2] hover:text-[#C6FF3D] ml-1"
              @mouseenter="setCursor('link')"
              @mouseleave="resetCursor()"
            >
              Behance ↗
            </a>
          </div>

          <!-- 5-Second Clarity Trust Strip (100% verified CV facts) -->
          <div
            ref="trustBarRef"
            class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 mt-4 border-t border-white/10 max-w-2xl"
          >
            <div>
              <p class="font-display text-xl text-[#C6FF3D]">6+ Years</p>
              <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-[#9A9AA2]">
                Design, Ads &amp; Web UI
              </p>
            </div>
            <div>
              <p class="font-display text-xl text-[#F2F2F2]">AU · US · PK</p>
              <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-[#9A9AA2]">
                Remote Team Delivery
              </p>
            </div>
            <div>
              <p class="font-display text-xl text-[#F2F2F2]">EN / UR</p>
              <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-[#9A9AA2]">
                Independent &amp; Agency Ready
              </p>
            </div>
          </div>
        </div>

        <!-- Right Portrait & Floating Badges Column -->
        <div class="col-span-12 lg:col-span-5 xl:col-span-4 relative mt-8 lg:mt-0">
          <div class="relative max-w-[420px] mx-auto">
            <!-- Rotating 6+ Years Circular Badge -->
            <div
              class="hidden sm:flex absolute -top-6 -left-6 z-20 w-24 h-24 items-center justify-center rounded-full bg-[#0B0B0C]/90 border border-white/15 backdrop-blur-sm"
              aria-hidden="true"
            >
              <svg ref="spinBadgeRef" viewBox="0 0 100 100" class="w-20 h-20">
                <defs>
                  <path id="exp-circle" d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" />
                </defs>
                <text fill="#C6FF3D" font-size="8.7" font-family="JetBrains Mono, monospace" letter-spacing="2.2">
                  <textPath href="#exp-circle">6+ YEARS EXPERIENCE • META ADS •</textPath>
                </text>
              </svg>
              <span class="absolute font-display text-sm text-[#F2F2F2]">6+</span>
            </div>

            <!-- Portrait Container (unaltered face, feathered edges, grayscale -> color on hover) -->
            <div
              ref="portraitBoxRef"
              class="hassan-portrait-frame rounded-2xl border border-white/10 aspect-square shadow-2xl"
              @mouseenter="setCursor('view', 'HASSAN')"
              @mouseleave="resetCursor()"
            >
              <div ref="portraitInnerRef" class="w-full h-full">
                <ResponsiveImage
                  src="/assets/hassan.jpg"
                  alt="Hassan Raza — Creative & Digital Marketing Executive in Lahore"
                  :width="1080"
                  :height="1080"
                  sizes="(max-width: 1024px) 90vw, 420px"
                  loading="eager"
                  fetchpriority="high"
                  img-class="hassan-portrait-img"
                />
              </div>
              <div class="hassan-portrait-fade" aria-hidden="true" />

              <div class="absolute bottom-4 left-4 right-4 z-10 flex items-end justify-between">
                <div>
                  <p class="font-display text-base text-[#F2F2F2]">{{ PROFILE.name }}</p>
                  <p class="font-mono text-[11px] text-[#C6FF3D]">{{ PROFILE.shortRole }}</p>
                </div>
                <span class="font-mono text-[10px] uppercase tracking-[0.1em] text-[#9A9AA2]">
                  AU · US · PK
                </span>
              </div>
            </div>

            <!-- Floating Tool Badges -->
            <div class="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <span
                v-for="tool in PROFILE.floatingTools"
                :key="tool.name"
                :data-depth="tool.depth"
                class="hero-float-badge inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#1B1B1E]/90 px-3 py-1 font-mono text-[11px] text-[#F2F2F2]/90"
              >
                <span class="text-[#C6FF3D] font-semibold">{{ tool.short }}</span>
                <span class="text-[#9A9AA2]">{{ tool.name }}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Ambient Scroll Cue -->
      <div class="mt-10 hidden md:flex items-center justify-between border-t border-white/10 pt-5">
        <a
          v-magnetic
          href="#selected-work"
          class="inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#9A9AA2] hover:text-[#C6FF3D] transition-colors"
        >
          <span class="relative flex justify-center w-5 h-8 rounded-full border border-white/25 pt-1.5">
            <span ref="scrollCueDotRef" class="w-1 h-2 rounded-full bg-[#C6FF3D]" />
          </span>
          <span data-magnetic-text>Scroll to explore selected work</span>
        </a>
        <span class="font-mono text-[11px] uppercase tracking-[0.1em] text-[#9A9AA2]">
          Press <kbd class="px-1.5 py-0.5 rounded border border-white/15 text-[#F2F2F2]">H</kbd> for layout grid
        </span>
      </div>
    </div>
  </section>
</template>
