<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'
import { gsap } from '@/plugins/gsap'
import { findProjectBySlug, getNextProject } from '@/data/projects'
import { PROFILE } from '@/data/profile'
import { MOTION } from '@/motion.config'
import ResponsiveImage from '@/components/ui/ResponsiveImage.vue'
import TypographicCover from '@/components/ui/TypographicCover.vue'
import ImageTrail from '@/components/ui/ImageTrail.vue'
import GalleryLightbox from '@/components/ui/GalleryLightbox.vue'

const route = useRoute()
const router = useRouter()

const headerRef = ref(null)
const mediaWrapRef = ref(null)
const detailLightboxIdx = ref(-1)

const project = computed(() => findProjectBySlug(String(route.params.slug || '')))
const nextProject = computed(() => getNextProject(String(route.params.slug || '')))
const lightboxItems = computed(() =>
  project.value?.cover
    ? [
        {
          id: project.value.id,
          title: project.value.title,
          description: project.value.description,
          cover: project.value.cover,
          width: project.value.coverWidth || 1080,
          height: project.value.coverHeight || 1080,
          badgeLabel: 'Client Work',
        },
      ]
    : []
)

useHead({
  title: () => (project.value ? `${project.value.title} | Case Study — Hassan Raza` : 'Project | Hassan Raza'),
  meta: [
    {
      name: 'description',
      content: () => project.value?.description || 'Client project case study by Hassan Raza.',
    },
  ],
})

let ctx = null

function animateHero() {
  if (typeof window === 'undefined') return
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return
  ctx?.revert()
  ctx = gsap.context(() => {
    if (mediaWrapRef.value) {
      gsap.fromTo(
        mediaWrapRef.value,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, ease: 'power4.out' }
      )
    }
  }, headerRef.value)
}

watch(
  () => route.params.slug,
  async () => {
    await nextTick()
    animateHero()
  }
)

onMounted(() => {
  animateHero()
})

onBeforeUnmount(() => {
  ctx?.revert()
})
</script>

<template>
  <main id="main-content" class="pt-28 md:pt-36 pb-24 bg-[#0B0B0C] min-h-screen">
    <div v-if="project">
      <section ref="headerRef" class="relative overflow-hidden pb-12 border-b border-white/10">
        <ImageTrail :container-ref="headerRef" />
        <div class="relative z-10 shell">
          <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
            <RouterLink to="/works" class="u-link font-mono text-xs uppercase tracking-[0.08em] text-[#9A9AA2] hover:text-[#C6FF3D]">
              ← Back to Works
            </RouterLink>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="cat in project.category"
                :key="cat"
                class="font-mono text-[11px] uppercase tracking-[0.08em] px-3 py-1 rounded-full border border-white/15 text-[#C6FF3D]"
              >
                {{ cat }}
              </span>
            </div>
          </div>

          <h1 class="font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.95] text-[#F2F2F2]">
            {{ project.title }}
          </h1>
          <p v-if="project.subtitle" class="mt-3 font-mono text-sm uppercase tracking-[0.08em] text-[#9A9AA2]">
            {{ project.subtitle }}
          </p>
        </div>
      </section>

      <!-- Meta + Cover -->
      <section class="shell pt-12 space-y-12">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div class="md:col-span-4 rounded-2xl border border-white/10 bg-[#1B1B1E] p-6 space-y-5">
            <div>
              <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-[#9A9AA2]">Client</p>
              <p class="mt-1 font-display text-lg text-[#F2F2F2]">{{ project.client }}</p>
            </div>
            <div class="hairline" />
            <div>
              <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-[#9A9AA2]">Role</p>
              <p class="mt-1 text-sm text-[#F2F2F2]">{{ project.role }}</p>
            </div>
            <div class="hairline" />
            <div>
              <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-[#9A9AA2]">Tools &amp; Disciplines</p>
              <div class="mt-2 flex flex-wrap gap-1.5">
                <span
                  v-for="tool in project.tools"
                  :key="tool"
                  class="rounded-full border border-white/12 bg-[#0B0B0C] px-3 py-1 font-mono text-[11px] text-[#F2F2F2]/85"
                >
                  {{ tool }}
                </span>
              </div>
            </div>
            <div v-if="project.liveUrl" class="pt-2">
              <a
                v-magnetic
                :href="project.liveUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-accent w-full justify-center"
              >
                <span data-magnetic-text>Visit Live Website ↗</span>
              </a>
            </div>
            <div class="pt-1">
              <a
                :href="PROFILE.whatsappUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-outline w-full justify-center text-xs"
              >
                Request Similar Project on WhatsApp
              </a>
            </div>
          </div>

          <div class="md:col-span-8 space-y-8">
            <div ref="mediaWrapRef" class="rounded-2xl overflow-hidden border border-white/10 bg-[#1B1B1E]">
              <button
                v-if="project.cover"
                type="button"
                class="group relative block w-full text-left cursor-zoom-in"
                aria-label="Inspect full-resolution artwork"
                @click="detailLightboxIdx = 0"
              >
                <ResponsiveImage
                  :src="project.cover"
                  :alt="project.title"
                  :width="project.coverWidth || 1080"
                  :height="project.coverHeight || 1080"
                  sizes="(max-width: 768px) 95vw, 65vw"
                  loading="eager"
                  reveal
                  img-class="w-full h-auto object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <span class="absolute bottom-4 right-4 rounded-full bg-[#0B0B0C]/90 border border-[#C6FF3D]/60 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#C6FF3D]">
                  Inspect Full Size ↗
                </span>
              </button>
              <div v-else class="aspect-[16/10]">
                <TypographicCover
                  :title="project.title"
                  :subtitle="project.subtitle"
                  :categories="project.category"
                  :shape="project.accentShape"
                  :live-url="project.liveUrl"
                />
              </div>
            </div>

            <div class="rounded-2xl border border-white/10 bg-[#1B1B1E] p-6 md:p-8 space-y-4">
              <h2 class="font-display text-2xl text-[#F2F2F2]">Project Overview</h2>
              <p class="text-base text-[#F2F2F2]/90 leading-relaxed">{{ project.description }}</p>
              <p class="text-sm text-[#9A9AA2]">Deliverables: {{ project.workDone }}</p>
            </div>
          </div>
        </div>

        <!-- Next Project -->
        <div
          v-if="nextProject"
          class="rounded-2xl border border-white/10 bg-[#1B1B1E] p-6 md:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 cursor-pointer hover:border-[#C6FF3D]/60 transition-colors"
          @click="router.push(`/works/${nextProject.slug}`)"
        >
          <div>
            <span class="font-mono text-xs uppercase tracking-[0.1em] text-[#C6FF3D]">Next Client Case</span>
            <h3 class="mt-1 font-display text-2xl md:text-4xl text-[#F2F2F2]">{{ nextProject.title }}</h3>
            <p class="mt-1 text-sm text-[#9A9AA2]">{{ nextProject.role }}</p>
          </div>
          <span class="btn-outline">View Case →</span>
        </div>
      </section>
    </div>

    <div v-else class="shell py-20 text-center space-y-6">
      <h1 class="font-display text-4xl text-[#F2F2F2]">Project not found</h1>
      <RouterLink to="/works" class="btn-accent">Browse All Works</RouterLink>
    </div>

    <GalleryLightbox
      v-if="lightboxItems.length"
      :items="lightboxItems"
      :active-index="detailLightboxIdx"
      @update:active-index="detailLightboxIdx = $event"
      @close="detailLightboxIdx = -1"
    />
  </main>
</template>
