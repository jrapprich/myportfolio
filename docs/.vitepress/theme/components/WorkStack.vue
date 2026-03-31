<template>
  <div
    ref="containerRef"
    class="mx-auto w-full max-w-6xl space-y-8"
  >
    <Carousel
      :slides="slides"
      :autoplay="true"
      :interval="5000"
      :loop="true"
    />

    <div class="rounded-2xl border border-gray-300 bg-gray-100 p-4 md:p-6">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-sm uppercase tracking-[0.18em] text-gray-500">
          Selected Works
        </h2>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <a
          v-for="card in cards"
          :key="card.slug"
          :href="withBase(card.route)"
          class="group overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-gray-400"
        >
          <div class="aspect-[4/3] w-full bg-gray-100">
            <img
              v-if="card.image"
              :src="card.image"
              alt="cover image"
              class="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.01]"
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
            <p class="mt-2 text-sm leading-6 text-gray-700">
              {{ truncateText(card.excerpt, 110) }}
            </p>
          </div>
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import Carousel from './Carousel.vue'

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

const containerRef = ref<HTMLElement | null>(null)

const markdownFiles = import.meta.glob('../../../works/**/index.md', {
  as: 'raw',
  eager: true,
})

const imageFiles = import.meta.glob('../../../works/**/cover.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
})

const cards = ref<Card[]>([])

for (const path in markdownFiles) {
  const raw = markdownFiles[path] as string
  const lines = raw.split('\n')

  const titleLine = lines.find(line => line.startsWith('# '))
  const nameLine = lines.find(line => line.startsWith('## '))

  const excerptLine = lines.find(line => {
    const trimmed = line.trim()
    return (
      trimmed &&
      !trimmed.startsWith('#') &&
      !trimmed.startsWith('![') &&
      !trimmed.startsWith('<audio') &&
      !trimmed.startsWith('<source') &&
      !trimmed.startsWith('</audio')
    )
  })

  const match = path.match(/works\/([^/]+)\/index\.md$/)
  const slug = match?.[1] ?? ''
  const route = `/works/?id=${slug}`

  const folder = path.replace(/\/index\.md$/, '/')
  const imageKey = Object.keys(imageFiles).find(k => k.startsWith(folder))

  cards.value.push({
    slug,
    title: titleLine?.replace(/^# /, '') || 'Untitled',
    name: nameLine?.replace(/^## /, '') || 'Anonymous',
    excerpt: excerptLine || '',
    route,
    image: imageKey ? (imageFiles[imageKey] as string) : null,
  })
}

cards.value.sort((a, b) => a.title.localeCompare(b.title))

function truncateText(text: string, maxLength = 120) {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + '…'
}

const featuredSlugs = [
  'unusable-utensils',
]

const featuredCards = computed(() => {
  const featured = featuredSlugs
    .map(slug => cards.value.find(card => card.slug === slug))
    .filter((card): card is Card => Boolean(card))

  const remaining = cards.value.filter(card => !featuredSlugs.includes(card.slug))

  return [...featured, ...remaining].slice(0, 5)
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
</script>

