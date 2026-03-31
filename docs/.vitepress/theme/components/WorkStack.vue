<template>
  <div class="space-y-8 md:space-y-12">
    <section ref="introRef" class="px-2 md:px-0">
      <p class="mb-3 text-sm uppercase tracking-[0.18em] text-gray-500">
        Joshua Rapprich
      </p>
      <h1 class="max-w-3xl text-2xl font-semibold leading-tight text-gray-900 md:text-4xl">
        Experimental media, sound, and systems — exploring the translation between language, image and audio.
      </h1>
    </section>

    <div ref="carouselRef">
      <Carousel
        :slides="slides"
        :autoplay="true"
        :interval="5000"
        :loop="true"
      />
    </div>

    <section class="rounded-2xl border border-gray-300 bg-gray-100 p-4 md:p-6">
      <div class="mb-5 flex items-center justify-between">
        <h2 class="text-sm uppercase tracking-[0.18em] text-gray-500">
          Selected Works
        </h2>
      </div>

      <div
        v-if="cards.length"
        ref="cardsGridRef"
        class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
      >
        <a
          v-for="card in cards"
          :key="card.slug"
          :href="withBase(card.route)"
          class="work-card group overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-gray-400"
        >
          <div class="aspect-[4/3] w-full overflow-hidden bg-gray-100">
            <img
              v-if="card.image"
              :src="card.image"
              :alt="card.title"
              class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <div
              v-else
              class="flex h-full w-full items-center justify-center text-sm text-gray-500"
            >
              No Image
            </div>
          </div>

          <div class="p-4">
            <p class="mb-2 text-[11px] uppercase tracking-[0.18em] text-gray-500">
              {{ card.name }}
            </p>
            <h3 class="text-base font-semibold leading-snug text-gray-900 md:text-lg">
              {{ card.title }}
            </h3>
            <p
              v-if="card.excerpt"
              class="mt-2 text-sm leading-6 text-gray-700"
            >
              {{ truncateText(card.excerpt, 110) }}
            </p>
          </div>
        </a>
      </div>

      <div
        v-else
        class="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-sm text-gray-500"
      >
        No works found yet. Add a project in <code>docs/works/</code>.
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Carousel from './Carousel.vue'

gsap.registerPlugin(ScrollTrigger)

type Card = {
  slug: string
  title: string
  name: string
  excerpt: string
  route: string
  image: string | null
}

type Slide = {
  title: string
  name: string
  excerpt: string
  image: string | null
  href: string
}

const introRef = ref<HTMLElement | null>(null)
const carouselRef = ref<HTMLElement | null>(null)
const cardsGridRef = ref<HTMLElement | null>(null)

const markdownFiles = import.meta.glob('../../../works/**/index.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const imageFiles = import.meta.glob('../../../works/**/cover.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
})

function truncateText(text: string, maxLength = 120) {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + '…'
}

function extractExcerpt(lines: string[]) {
  const excerptLine = lines.find(line => {
    const trimmed = line.trim()
    return (
      trimmed &&
      !trimmed.startsWith('#') &&
      !trimmed.startsWith('![') &&
      !trimmed.startsWith('<audio') &&
      !trimmed.startsWith('<source') &&
      !trimmed.startsWith('</audio') &&
      !trimmed.startsWith('<video') &&
      !trimmed.startsWith('</video') &&
      !trimmed.startsWith('<') &&
      !trimmed.startsWith('```')
    )
  })

  return excerptLine || ''
}

const cards = computed<Card[]>(() => {
  const items = Object.keys(markdownFiles).map(path => {
    const raw = markdownFiles[path] as string
    const lines = raw.split('\n')

    const titleLine = lines.find(line => line.startsWith('# '))
    const nameLine = lines.find(line => line.startsWith('## '))

    const match = path.match(/works\/([^/]+)\/index\.md$/)
    const slug = match?.[1] ?? ''
    const route = `/works/?id=${slug}`

    const imageKey = Object.keys(imageFiles).find(key =>
      key.includes(`/works/${slug}/cover.`)
    )

    return {
      slug,
      title: titleLine?.replace(/^# /, '') || 'Untitled',
      name: nameLine?.replace(/^## /, '') || 'Anonymous',
      excerpt: extractExcerpt(lines),
      route,
      image: imageKey ? (imageFiles[imageKey] as string) : null,
    }
  })

  return items
    .filter(card => card.slug)
    .sort((a, b) => a.title.localeCompare(b.title))
})

const featuredSlugs = [
  'unusable-utensils',
]

const featuredCards = computed(() => {
  const featured = featuredSlugs
    .map(slug => cards.value.find(card => card.slug === slug))
    .filter((card): card is Card => Boolean(card))

  const remaining = cards.value.filter(card => !featuredSlugs.includes(card.slug))

  return (featured.length ? [...featured, ...remaining] : cards.value).slice(0, 5)
})

const slides = computed<Slide[]>(() =>
  featuredCards.value.map(card => ({
    title: card.title,
    name: card.name,
    excerpt: truncateText(card.excerpt, 120),
    image: card.image,
    href: card.route,
  }))
)

let cardTrigger: ScrollTrigger | null = null

onMounted(async () => {
  await nextTick()

  if (introRef.value) {
    gsap.from(introRef.value, {
      opacity: 0,
      y: 28,
      duration: 0.8,
      ease: 'power2.out',
    })
  }

  if (carouselRef.value) {
    gsap.from(carouselRef.value, {
      opacity: 0,
      y: 24,
      duration: 0.8,
      delay: 0.15,
      ease: 'power2.out',
    })
  }

  if (cardsGridRef.value) {
    const cardElements = cardsGridRef.value.querySelectorAll('.work-card')

    gsap.set(cardElements, {
      opacity: 0,
      y: 36,
    })

    cardTrigger = ScrollTrigger.create({
      trigger: cardsGridRef.value,
      start: 'top 82%',
      once: true,
      onEnter: () => {
        gsap.to(cardElements, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power2.out',
        })
      },
    })
  }
})

onBeforeUnmount(() => {
  cardTrigger?.kill()
})
</script>


