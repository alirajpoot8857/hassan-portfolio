<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  categories: { type: Array, default: () => [] },
  shape: { type: String, default: 'diamond' },
  liveUrl: { type: String, default: null },
  compact: { type: Boolean, default: false },
})

const cleanDomain = computed(() =>
  props.liveUrl ? props.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '') : ''
)
</script>

<template>
  <div
    class="group/tc relative w-full h-full flex flex-col justify-between overflow-hidden bg-[#141417] border border-white/10 p-6 md:p-8 select-none"
  >
    <!-- Subtle Architectural Grid Lines -->
    <div
      class="pointer-events-none absolute inset-0 opacity-20 transition-opacity duration-500 group-hover/tc:opacity-35"
      style="background-image: linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px); background-size: 48px 48px;"
    />

    <!-- Soft Accent Radial Glow -->
    <div
      class="pointer-events-none absolute -right-12 -bottom-12 w-72 h-72 rounded-full opacity-40 transition-transform duration-700 group-hover/tc:scale-125"
      style="background: radial-gradient(circle, rgba(198,255,61,0.16) 0%, transparent 68%);"
    />

    <!-- Kinetic Geometric Shape -->
    <div class="pointer-events-none absolute -right-8 -bottom-8 w-56 h-56 opacity-30 transition-transform duration-700 ease-out group-hover/tc:rotate-12 group-hover/tc:scale-110">
      <svg v-if="shape === 'diamond'" viewBox="0 0 200 200" fill="none" class="w-full h-full">
        <polygon points="100,12 188,100 100,188 12,100" stroke="#C6FF3D" stroke-width="2" />
        <polygon points="100,42 158,100 100,158 42,100" fill="#C6FF3D" fill-opacity="0.14" />
        <circle cx="100" cy="100" r="14" stroke="#C6FF3D" stroke-width="1.5" />
      </svg>
      <svg v-else-if="shape === 'cross'" viewBox="0 0 200 200" fill="none" class="w-full h-full">
        <rect x="82" y="20" width="36" height="160" rx="18" stroke="#C6FF3D" stroke-width="2" />
        <rect x="20" y="82" width="160" height="36" rx="18" fill="#C6FF3D" fill-opacity="0.15" stroke="#C6FF3D" stroke-width="2" />
      </svg>
      <svg v-else viewBox="0 0 200 200" fill="none" class="w-full h-full">
        <rect x="24" y="24" width="152" height="152" rx="20" stroke="#C6FF3D" stroke-width="2" />
        <circle cx="100" cy="100" r="46" fill="#C6FF3D" fill-opacity="0.14" stroke="#C6FF3D" stroke-width="1.5" />
        <path d="M54 100H146M100 54V146" stroke="#C6FF3D" stroke-opacity="0.4" stroke-width="1.5" />
      </svg>
    </div>

    <div class="relative z-10 flex flex-wrap items-center justify-between gap-2">
      <div class="flex flex-wrap gap-1.5">
        <span
          v-for="cat in categories"
          :key="cat"
          class="font-mono text-[10px] tracking-[0.1em] uppercase px-2.5 py-1 rounded-full border border-white/15 bg-black/55 text-[#C6FF3D]"
        >
          {{ cat }}
        </span>
      </div>
      <span
        v-if="cleanDomain"
        class="font-mono text-[10px] tracking-[0.06em] px-2.5 py-1 rounded-full bg-white/5 text-[#F2F2F2]/75"
      >
        {{ cleanDomain }}
      </span>
    </div>

    <div class="relative z-10 mt-auto pt-8">
      <p v-if="subtitle" class="font-mono text-xs uppercase tracking-[0.12em] text-[#9A9AA2] mb-2">
        {{ subtitle }}
      </p>
      <h3
        class="font-display text-[#F2F2F2] leading-[0.95] transition-transform duration-500 group-hover/tc:translate-x-1"
        :class="compact ? 'text-2xl md:text-3xl' : 'text-3xl md:text-5xl'"
      >
        {{ title }}
      </h3>
      <p class="mt-3 font-mono text-[11px] uppercase tracking-[0.08em] text-[#9A9AA2]">
        Editorial Cover · Client Project
      </p>
    </div>
  </div>
</template>
