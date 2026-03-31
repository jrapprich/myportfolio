<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter, withBase } from 'vitepress'
import gsap from 'gsap'

type Card = {
  slug: string
  title: string
  name: string
  excerpt: string
  route: string
  image: string | null
  component: any
}

const router = useRouter()

const sidebarRef = ref<HTMLElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)

const markdownModules = import.meta.glob('../../../works/**/index.md', {
  eager: true,
})

const markdownFiles = import.meta.glob('../../../works/**/index.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const imageFiles = import.meta.glob('../../../works/**/cover.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
})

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

    const mod = markdownModules[path] as any

    return {
      slug,
      title: titleLine?.replace(/^# /, '') || 'Untitled',
      name: nameLine?.replace(/^## /, '') || 'Anonymous',
      excerpt: extractExcerpt(lines),
      route,
      image: imageKey ? (imageFiles[imageKey] as string) : null,
      component: mod?.default || null,
    }
  })

  return items
    .filter(card => card.slug)
    .sort((a, b) => a.title.localeCompare(b.title))
})

const currentSlug = ref<string>('')

function getSlugFromLocation(): string {
  if (typeof window === 'undefined') {
    return cards.value[0]?.slug || ''
  }

  const params = new URLSearchParams(window.location.search)
  const id = params.get('id')

  if (!id) return cards.value[0]?.slug || ''

  const exists = cards.value.some(card => card.slug === id)
  return exists ? id : cards.value[0]?.slug || ''
}

onMounted(() => {
  currentSlug.value = getSlugFromLocation()
})

function selectCard(slug: string, routePath: string) {
  currentSlug.value = slug
  router.go(withBase(routePath))
}

const currentCard = computed(() => {
  return cards.value.find(card => card.slug === currentSlug.value) || cards.value[0] || null
})

function animateContent() {
  if (contentRef.value) {
    gsap.fromTo(
      contentRef.value,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }
    )
  }
}

onMounted(async () => {
  await nextTick()

  if (sidebarRef.value) {
    gsap.from(sidebarRef.value, {
      opacity: 0,
      x: -24,
      duration: 0.7,
      ease: 'power2.out',
    })
  }

  animateContent()
})

watch(currentSlug, async () => {
  await nextTick()
  animateContent()
})
</script>

<template>
  <div class="overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-sm">
    <div class="flex min-h-[80vh] flex-col lg:flex-row">
      <aside
        ref="sidebarRef"
        class="w-full border-b border-gray-300 bg-gray-100 p-4 lg:w-[320px] lg:border-b-0 lg:border-r"
      >
        <div class="mb-4">
          <p class="text-xs uppercase tracking-[0.18em] text-gray-500">
            Works
          </p>
          <h2 class="mt-1 text-xl font-semibold text-gray-900">
            Selected Projects
          </h2>
        </div>

        <ul v-if="cards.length" class="space-y-3">
          <li
            v-for="card in cards"
            :key="card.slug"
          >
            <a
              :href="withBase(card.route)"
              class="block rounded-xl border p-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
              :class="
                card.slug === currentSlug
                  ? 'border-gray-500 bg-white shadow-sm'
                  : 'border-gray-300 bg-white/70 hover:bg-white'
              "
              @click.prevent="selectCard(card.slug, card.route)"
            >
              <div class="flex items-center gap-3">
                <div class="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-200">
                  <img
                    v-if="card.image"
                    :src="card.image"
                    :alt="card.title"
                    class="h-full w-full object-cover"
                  />
                  <div
                    v-else
                    class="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-wide text-gray-500"
                  >
                    No Image
                  </div>
                </div>

                <div class="min-w-0">
                  <div class="truncate text-sm font-semibold leading-snug text-gray-900">
                    {{ card.title }}
                  </div>
                  <div class="truncate text-xs text-gray-600">
                    {{ card.name }}
                  </div>
                </div>
              </div>

              <p
                v-if="card.excerpt"
                class="mt-3 text-sm leading-5 text-gray-600"
              >
                {{ card.excerpt }}
              </p>
            </a>
          </li>
        </ul>

        <div
          v-else
          class="rounded-xl border border-dashed border-gray-300 bg-white p-6 text-sm text-gray-500"
        >
          No works found yet.
        </div>
      </aside>

      <section
        ref="contentRef"
        class="min-w-0 flex-1 bg-white p-5 md:p-8"
      >
        <div v-if="currentCard">
          <div
            v-if="currentCard.image"
            class="mb-8 overflow-hidden rounded-2xl border border-gray-300 bg-gray-100"
          >
            <img
              :src="currentCard.image"
              :alt="currentCard.title"
              class="max-h-[28rem] w-full object-cover"
            />
          </div>

          <div class="mb-8 border-b border-gray-200 pb-6">
            <p class="mb-2 text-xs uppercase tracking-[0.18em] text-gray-500">
              {{ currentCard.name }}
            </p>
            <h1 class="text-3xl font-semibold leading-tight text-gray-900 md:text-4xl">
              {{ currentCard.title }}
            </h1>
            <p
              v-if="currentCard.excerpt"
              class="mt-3 max-w-2xl text-sm leading-6 text-gray-600 md:text-base"
            >
              {{ currentCard.excerpt }}
            </p>
          </div>

          <component
            v-if="currentCard.component"
            :is="currentCard.component"
            class="prose prose-base max-w-none md:prose-lg"
          />
        </div>

        <div
          v-else
          class="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-gray-500"
        >
          Work not found.
        </div>
      </section>
    </div>
  </div>
</template>

