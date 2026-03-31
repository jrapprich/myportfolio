<template>
  <section
    class="relative w-full overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-sm"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
    @touchstart="onTouchStart"
    @touchend="onTouchEnd"
  >
    <div class="relative h-[70vh] min-h-[500px] w-full bg-gray-100">
      <div
        v-for="(slide, index) in slides"
        :key="slide.href || index"
        class="absolute inset-0 transition-opacity duration-500"
        :class="index === current ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'"
      >
        <a
          v-if="slide.href"
          :href="withBase(slide.href)"
          class="block h-full w-full"
        >
          <div class="relative flex h-full w-full items-center justify-center bg-gray-100">
            <img
              v-if="slide.image"
              :src="slide.image"
              :alt="slide.title"
              class="h-full w-full object-contain p-4 md:p-6"
            />

            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-6 md:p-10 text-white">
              <p v-if="slide.name" class="mb-2 text-xs uppercase tracking-[0.18em] opacity-80 md:text-sm">
                {{ slide.name }}
              </p>
              <h2 class="text-2xl font-semibold leading-tight md:text-5xl">
                {{ slide.title }}
              </h2>
              <p v-if="slide.excerpt" class="mt-3 max-w-xl text-sm opacity-90 md:text-base">
                {{ slide.excerpt }}
              </p>
            </div>
          </div>
        </a>

        <div v-else class="relative flex h-full w-full items-center justify-center bg-gray-100">
          <img
            v-if="slide.image"
            :src="slide.image"
            :alt="slide.title"
            class="h-full w-full object-contain p-4 md:p-6"
          />

          <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-6 md:p-10 text-white">
            <p v-if="slide.name" class="mb-2 text-xs uppercase tracking-[0.18em] opacity-80 md:text-sm">
              {{ slide.name }}
            </p>
            <h2 class="text-2xl font-semibold leading-tight md:text-5xl">
              {{ slide.title }}
            </h2>
            <p v-if="slide.excerpt" class="mt-3 max-w-xl text-sm opacity-90 md:text-base">
              {{ slide.excerpt }}
            </p>
          </div>
        </div>
      </div>

      <button
        v-if="slides.length > 1"
        type="button"
        class="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 px-4 py-3 text-white backdrop-blur transition hover:bg-black/55"
        @click="prev"
        aria-label="Previous slide"
      >
        ‹
      </button>

      <button
        v-if="slides.length > 1"
        type="button"
        class="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 px-4 py-3 text-white backdrop-blur transition hover:bg-black/55"
        @click="next"
        aria-label="Next slide"
      >
        ›
      </button>

      <div
        v-if="slides.length > 1"
        class="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2"
      >
        <button
          v-for="(_, index) in slides"
          :key="index"
          type="button"
          class="h-2.5 w-2.5 rounded-full transition"
          :class="index === current ? 'bg-white' : 'bg-white/40'"
          @click="goTo(index)"
          :aria-label="`Go to slide ${index + 1}`"
        />
      </div>

      <button
        v-if="slides.length > 1"
        type="button"
        class="absolute inset-y-0 left-0 z-[5] w-1/5 md:hidden"
        @click="prev"
        aria-label="Previous slide mobile area"
      />
      <button
        v-if="slides.length > 1"
        type="button"
        class="absolute inset-y-0 right-0 z-[5] w-1/5 md:hidden"
        @click="next"
        aria-label="Next slide mobile area"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'

type Slide = {
  title: string
  name?: string
  excerpt?: string
  image?: string | null
  href?: string
}

const props = withDefaults(defineProps<{
  slides: Slide[]
  autoplay?: boolean
  interval?: number
  loop?: boolean
}>(), {
  autoplay: true,
  interval: 5000,
  loop: true,
})

const current = ref(0)
const isHovered = ref(false)
let timer: number | null = null

function goTo(index: number) {
  if (index < 0) {
    current.value = props.loop ? props.slides.length - 1 : 0
    return
  }

  if (index >= props.slides.length) {
    current.value = props.loop ? 0 : props.slides.length - 1
    return
  }

  current.value = index
}

function next() {
  goTo(current.value + 1)
}

function prev() {
  goTo(current.value - 1)
}

function startAutoplay() {
  stopAutoplay()

  if (!props.autoplay || props.slides.length <= 1) return

  timer = window.setInterval(() => {
    if (!isHovered.value) next()
  }, props.interval)
}

function stopAutoplay() {
  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }
}

let startX = 0
let endX = 0

function onTouchStart(e: TouchEvent) {
  startX = e.changedTouches[0].clientX
}

function onTouchEnd(e: TouchEvent) {
  endX = e.changedTouches[0].clientX
  const diff = startX - endX

  if (Math.abs(diff) < 40) return
  if (diff > 0) next()
  else prev()
}

watch(
  () => props.slides,
  () => {
    current.value = 0
    startAutoplay()
  },
  { deep: true }
)

onMounted(() => {
  startAutoplay()
})

onBeforeUnmount(() => {
  stopAutoplay()
})
</script>
