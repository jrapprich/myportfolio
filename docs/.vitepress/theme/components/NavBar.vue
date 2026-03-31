<script setup lang="ts">
import { computed } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'

const { theme } = useData()
const route = useRoute()

const navItems = computed(() => theme.value.nav || [])

function normalize(path: string) {
  return path.replace(/\/$/, '')
}

function isActive(link: string) {
  if (!link || link.startsWith('http') || link.startsWith('mailto:')) return false
  return normalize(route.path) === normalize(withBase(link))
}

function resolveLink(link: string) {
  if (link.startsWith('http') || link.startsWith('mailto:')) return link
  return withBase(link)
}
</script>

<template>
  <header class="sticky top-0 z-50 border-b border-gray-300 bg-white/80 backdrop-blur">
    <nav class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">

      <!-- LOGO / NAME -->
      <a
        :href="withBase('/')"
        class="text-sm font-semibold uppercase tracking-[0.18em] text-gray-900 transition hover:text-gray-600"
      >
        Joshua Rapprich
      </a>

      <!-- NAVIGATION -->
      <ul class="flex items-center gap-2 md:gap-3">
        <li
          v-for="item in navItems"
          :key="item.link"
        >
          <a
            :href="resolveLink(item.link)"
            :target="item.link.startsWith('http') ? '_blank' : undefined"
            :rel="item.link.startsWith('http') ? 'noreferrer' : undefined"
            class="rounded-full px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 hover:text-gray-900"
            :class="isActive(item.link)
              ? 'bg-gray-900 text-white hover:bg-gray-900 hover:text-white'
              : ''"
          >
            {{ item.text }}
          </a>
        </li>
      </ul>

    </nav>
  </header>
</template>
