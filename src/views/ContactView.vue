<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import { gsap } from '@/plugins/gsap'
import { PROFILE } from '@/data/profile'
import { useToast } from '@/composables/useToast'
import { MOTION } from '@/motion.config'
import ImageTrail from '@/components/ui/ImageTrail.vue'

useHead({
  title: 'Contact Hassan Raza | Graphic Designer & Meta Ads Specialist',
  meta: [
    {
      name: 'description',
      content: 'Start a project with Hassan Raza via WhatsApp, email, or project brief form for branding, social creatives, Meta Ads, or Shopify/WordPress UI.',
    },
  ],
})

const route = useRoute()
const { showToast } = useToast()

const headerRef = ref(null)
const formRef = ref(null)
const submitIconRef = ref(null)

const projectTypes = [
  'Branding & Logo Design',
  'Social Media Creatives',
  'Meta Ad Creatives & Campaigns',
  'Website UI/UX (Shopify / WordPress)',
  'Product Graphics & 3D Images',
  'Video, Reels & AI Content',
]

const initialService =
  typeof route.query.service === 'string' && projectTypes.includes(route.query.service)
    ? route.query.service
    : 'Branding & Logo Design'

const form = ref({
  name: '',
  email: '',
  projectType: initialService,
  budget: 'Discuss on call',
  message: '',
})

const errors = ref({})
const submitting = ref(false)
const submitted = ref(false)
const submitNotice = ref('')
const messageLength = computed(() => form.value.message.trim().length)

const budgetOptions = [
  'Discuss on call',
  '$250 – $500',
  '$500 – $1,500',
  '$1,500+',
  'Monthly Retainer',
]

let ctx = null

function validate() {
  const nextErrors = {}
  if (!form.value.name.trim()) nextErrors.name = 'Please enter your name.'
  if (!form.value.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
    nextErrors.email = 'Please enter a valid email address.'
  }
  if (!form.value.message.trim() || form.value.message.trim().length < 10) {
    nextErrors.message = 'Please share a brief overview (at least 10 characters).'
  }
  errors.value = nextErrors

  if (Object.keys(nextErrors).length > 0 && formRef.value) {
    if (!window.matchMedia(MOTION.breakpoints.reducedMotion).matches) {
      gsap.fromTo(
        formRef.value,
        { x: -8 },
        { x: 0, duration: 0.45, ease: 'elastic.out(1, 0.35)' }
      )
    }
    return false
  }
  return true
}

async function handleSubmit() {
  if (!validate()) return
  submitting.value = true
  submitNotice.value = ''

  const formspreeId = import.meta.env.VITE_FORMSPREE_ID

  try {
    if (formspreeId) {
      const res = await fetch(`https://formspree.io/f/${formspreeId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(form.value),
      })
      if (!res.ok) throw new Error('Form submission failed')
      submitNotice.value = 'Inquiry sent! Hassan will respond shortly.'
    } else {
      // Fallback if VITE_FORMSPREE_ID is not yet set in env
      submitNotice.value =
        'Form preview mode: add VITE_FORMSPREE_ID to enable email delivery, or send directly via WhatsApp below.'
    }

    submitted.value = true
    if (submitIconRef.value && !window.matchMedia(MOTION.breakpoints.reducedMotion).matches) {
      gsap.to(submitIconRef.value, {
        morphSVG: 'M4 12.5L9.5 18L20 6',
        duration: 0.45,
        ease: 'power3.out',
      })
    }
  } catch {
    submitNotice.value = 'Could not deliver via Formspree right now. Please message Hassan on WhatsApp or copy his email.'
  } finally {
    submitting.value = false
  }
}

function copyEmail() {
  navigator.clipboard?.writeText(PROFILE.email)
  showToast('Copied!')
}

function copyWhatsapp() {
  navigator.clipboard?.writeText(PROFILE.whatsappDisplay)
  showToast('WhatsApp number copied!')
}

function resetForm() {
  form.value = {
    name: '',
    email: '',
    projectType: initialService,
    budget: 'Discuss on call',
    message: '',
  }
  errors.value = {}
  submitted.value = false
  submitNotice.value = ''
  if (submitIconRef.value && !window.matchMedia(MOTION.breakpoints.reducedMotion).matches) {
    gsap.to(submitIconRef.value, {
      morphSVG: 'M5 12H19M13 6L19 12L13 18',
      duration: 0.35,
      ease: 'power3.out',
    })
  }
}

onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return

  ctx = gsap.context(() => {
    const fields = formRef.value?.querySelectorAll('.cf-field')
    if (fields?.length) {
      gsap.from(fields, {
        y: 26,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.07,
        ease: 'power3.out',
      })
    }
  }, formRef.value)
})

onBeforeUnmount(() => {
  ctx?.revert()
})
</script>

<template>
  <main id="main-content" class="pt-28 md:pt-36 pb-24 bg-[#0B0B0C] min-h-screen">
    <!-- Header with Image Trail -->
    <section ref="headerRef" class="relative overflow-hidden pb-14 border-b border-white/10">
      <ImageTrail :container-ref="headerRef" />
      <div class="relative z-10 shell">
        <span
          v-scramble="{ text: '(Contact) Start A Brief', mode: 'reveal' }"
          class="font-mono-label text-[#C6FF3D] block mb-3"
        >
          (Contact) Start A Brief
        </span>
        <h1 class="font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.96] text-[#F2F2F2] max-w-4xl">
          Ready to launch your next brand or ad campaign?
        </h1>
        <p class="mt-4 max-w-2xl text-[#9A9AA2] text-base md:text-lg">
          Fastest response on WhatsApp for international remote projects, retainer design, Shopify/WordPress UI, and Meta Ads creative sets.
        </p>
      </div>
    </section>

    <section class="shell pt-14">
      <div class="editorial-grid">
        <!-- Left Direct Channels -->
        <div class="col-span-12 lg:col-span-5 space-y-6">
          <div class="rounded-2xl border border-white/10 bg-[#1B1B1E] p-6 md:p-8 space-y-6">
            <div>
              <p class="font-mono text-xs uppercase tracking-[0.1em] text-[#C6FF3D] mb-2">
                Priority Channel
              </p>
              <h2 class="font-display text-2xl text-[#F2F2F2]">WhatsApp Direct</h2>
              <p class="text-sm text-[#9A9AA2] mt-1">
                {{ PROFILE.whatsappDisplay }} · {{ PROFILE.location }}
              </p>
              <a
                v-magnetic
                :href="PROFILE.whatsappUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-accent mt-5 w-full justify-center"
              >
                <span data-magnetic-text>Chat on WhatsApp ↗</span>
              </a>
            </div>

            <div class="hairline" />

            <div class="space-y-4 text-sm">
              <div>
                <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-[#9A9AA2]">WhatsApp Number</p>
                <button
                  type="button"
                  class="u-link mt-1 text-[#F2F2F2] hover:text-[#C6FF3D]"
                  @click="copyWhatsapp"
                >
                  {{ PROFILE.whatsappDisplay }} (Click to copy)
                </button>
              </div>
              <div>
                <p class="font-mono text-[11px] uppercase tracking-[0.08em] text-[#9A9AA2]">Email</p>
                <button
                  type="button"
                  class="u-link mt-1 text-[#F2F2F2] hover:text-[#C6FF3D]"
                  @click="copyEmail"
                >
                  {{ PROFILE.email }} (Click to copy)
                </button>
              </div>

              <div class="flex flex-wrap gap-4 pt-2 font-mono text-xs uppercase tracking-[0.08em]">
                <a :href="PROFILE.behanceUrl" target="_blank" rel="noopener noreferrer" class="u-link hover:text-[#C6FF3D]">
                  Behance ↗
                </a>
                <a :href="PROFILE.linkedinUrl" target="_blank" rel="noopener noreferrer" class="u-link hover:text-[#C6FF3D]">
                  LinkedIn ↗
                </a>
                <a :href="PROFILE.cvUrl" download class="u-link text-[#C6FF3D]">
                  Download CV ↓
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Interactive Form -->
        <div class="col-span-12 lg:col-span-7">
          <form
            ref="formRef"
            novalidate
            class="rounded-2xl border border-white/10 bg-[#1B1B1E] p-6 md:p-10 space-y-6"
            @submit.prevent="handleSubmit"
          >
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="cf-field relative pt-5">
                <input
                  id="c-name"
                  v-model="form.name"
                  type="text"
                  required
                  placeholder=" "
                  class="peer w-full bg-transparent border-b border-white/20 py-3 text-[#F2F2F2] focus:outline-none"
                />
                <label
                  for="c-name"
                  class="pointer-events-none absolute left-0 top-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#C6FF3D] transition-all duration-200 peer-placeholder-shown:top-8 peer-placeholder-shown:text-sm peer-placeholder-shown:text-[#9A9AA2] peer-focus:top-1 peer-focus:text-[11px] peer-focus:text-[#C6FF3D]"
                >
                  Your Name *
                </label>
                <span class="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-[#C6FF3D] origin-left scale-x-0 transition-transform duration-300 peer-focus:scale-x-100" />
                <p v-if="errors.name" class="mt-1.5 text-xs text-red-400">{{ errors.name }}</p>
              </div>

              <div class="cf-field relative pt-5">
                <input
                  id="c-email"
                  v-model="form.email"
                  type="email"
                  required
                  placeholder=" "
                  class="peer w-full bg-transparent border-b border-white/20 py-3 text-[#F2F2F2] focus:outline-none"
                />
                <label
                  for="c-email"
                  class="pointer-events-none absolute left-0 top-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#C6FF3D] transition-all duration-200 peer-placeholder-shown:top-8 peer-placeholder-shown:text-sm peer-placeholder-shown:text-[#9A9AA2] peer-focus:top-1 peer-focus:text-[11px] peer-focus:text-[#C6FF3D]"
                >
                  Email Address *
                </label>
                <span class="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-[#C6FF3D] origin-left scale-x-0 transition-transform duration-300 peer-focus:scale-x-100" />
                <p v-if="errors.email" class="mt-1.5 text-xs text-red-400">{{ errors.email }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="cf-field">
                <label for="c-type" class="block font-mono text-xs uppercase tracking-[0.08em] text-[#9A9AA2] mb-2">
                  Project Type
                </label>
                <select
                  id="c-type"
                  v-model="form.projectType"
                  class="w-full bg-[#111114] border border-white/15 rounded-lg px-3.5 py-3 text-sm text-[#F2F2F2] focus:border-[#C6FF3D] focus:outline-none"
                >
                  <option v-for="pt in projectTypes" :key="pt" :value="pt">{{ pt }}</option>
                </select>
              </div>

              <div class="cf-field">
                <label for="c-budget" class="block font-mono text-xs uppercase tracking-[0.08em] text-[#9A9AA2] mb-2">
                  Estimated Budget
                </label>
                <select
                  id="c-budget"
                  v-model="form.budget"
                  class="w-full bg-[#111114] border border-white/15 rounded-lg px-3.5 py-3 text-sm text-[#F2F2F2] focus:border-[#C6FF3D] focus:outline-none"
                >
                  <option v-for="b in budgetOptions" :key="b" :value="b">{{ b }}</option>
                </select>
              </div>
            </div>

            <div class="cf-field relative pt-5">
              <textarea
                id="c-message"
                v-model="form.message"
                rows="4"
                required
                placeholder=" "
                class="peer w-full bg-transparent border-b border-white/20 py-3 text-[#F2F2F2] focus:outline-none resize-y"
              />
              <label
                for="c-message"
                class="pointer-events-none absolute left-0 top-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#C6FF3D] transition-all duration-200 peer-placeholder-shown:top-8 peer-placeholder-shown:text-sm peer-placeholder-shown:text-[#9A9AA2] peer-focus:top-1 peer-focus:text-[11px] peer-focus:text-[#C6FF3D]"
              >
                Project Brief *
              </label>
              <span class="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-[#C6FF3D] origin-left scale-x-0 transition-transform duration-300 peer-focus:scale-x-100" />
              <div class="mt-2 flex items-center justify-between gap-4">
                <p v-if="errors.message" class="text-xs text-red-400">{{ errors.message }}</p>
                <span v-else class="font-mono text-[10px] uppercase tracking-[0.08em] text-[#9A9AA2]">
                  {{ messageLength >= 10 ? 'Brief ready' : 'Minimum 10 characters' }}
                </span>
                <span class="font-mono text-[10px] text-[#9A9AA2] tabular-nums">{{ messageLength }} chars</span>
              </div>
            </div>

            <div class="cf-field flex flex-wrap items-center justify-between gap-4 pt-2">
              <div class="flex flex-wrap items-center gap-3">
                <button
                  v-magnetic
                  type="submit"
                  :disabled="submitting"
                  class="btn-accent disabled:opacity-60"
                >
                  <span data-magnetic-text class="inline-flex items-center gap-2.5">
                    <span>{{ submitted ? 'Sent' : submitting ? 'Sending...' : 'Send Project Brief' }}</span>
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path ref="submitIconRef" d="M5 12H19M13 6L19 12L13 18" />
                    </svg>
                  </span>
                </button>

                <button
                  v-if="submitted"
                  type="button"
                  class="btn-outline text-xs"
                  @click="resetForm"
                >
                  Send Another
                </button>
              </div>

              <p v-if="submitNotice" class="text-xs font-mono text-[#C6FF3D] max-w-sm">
                {{ submitNotice }}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  </main>
</template>
