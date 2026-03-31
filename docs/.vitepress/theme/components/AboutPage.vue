<script setup lang="ts">
import { useRoute } from 'vitepress'
import { computed } from 'vue'

const route = useRoute()
const currentPath = computed(() => route.path.replace(/\/$/, ''))

const links = [
  {
    title: 'Email',
    path: 'mailto:jrapprich@hfk-bremen.de'
  },
  {
    title: 'GitHub',
    path: 'https://github.com/jrapprich'
  }
]
</script>

<template>
  <div class="flex min-h-[80vh] flex-col overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-sm lg:flex-row">
    <!-- Sidebar -->
    <aside class="w-full border-b border-gray-300 bg-gray-100 p-4 lg:w-1/4 lg:border-b-0 lg:border-r lg:p-6">
      <h2 class="mb-4 text-sm uppercase tracking-[0.18em] text-gray-500">
        Contact
      </h2>

      <ul class="space-y-3">
        <li
          v-for="link in links"
          :key="link.path"
        >
          <a
            :href="link.path"
            :target="link.path.startsWith('http') ? '_blank' : undefined"
            :rel="link.path.startsWith('http') ? 'noreferrer' : undefined"
            class="block rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-900 transition hover:bg-gray-200"
            :class="{ 'bg-gray-900 text-white border-gray-900': currentPath === link.path.replace(/\/$/, '') }"
          >
            {{ link.title }}
          </a>
        </li>
      </ul>
    </aside>

    <!-- Markdown Content -->
    <section class="w-full overflow-auto break-words bg-white p-6 lg:w-3/4 lg:p-8">
      <Content class="prose prose-base max-w-none break-words md:prose-lg" />
    </section>
  </div>
</template>

