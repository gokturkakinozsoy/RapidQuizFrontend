<script setup>
import { RouterLink, RouterView } from "vue-router";
</script>

<template>
  <div class="relative flex min-h-screen flex-col overflow-x-hidden">
    <header
      class="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl"
    >
      <div class="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <RouterLink to="/" class="group flex items-center gap-2.5">
          <span
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25 transition-transform duration-200 group-hover:scale-105"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M13 2 3 14h8l-1 8 11-13h-9l1-7Z" />
            </svg>
          </span>
          <span class="text-lg font-extrabold tracking-tight text-slate-900">
            Rapid<span class="text-indigo-600">Quiz</span>
          </span>
        </RouterLink>

        <nav class="flex items-center gap-1 sm:gap-2" aria-label="Ana menü">
          <RouterLink
            to="/"
            exact-active-class="bg-indigo-50 text-indigo-700"
            class="rounded-xl px-3 py-2 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:px-4"
          >
            Ana Sayfa
          </RouterLink>
          <RouterLink
            to="/scoreboard"
            active-class="bg-indigo-50 text-indigo-700"
            class="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:px-4"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
            Skor Tablosu
          </RouterLink>
        </nav>
      </div>
    </header>

    <main class="relative mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
      <RouterView :key="$route.path" />
    </main>

    <footer class="border-t border-slate-200/60 py-6 text-center text-xs font-medium text-slate-400">
      Rapid Quiz · 20 soru · 5 saniye · anonim ve ücretsiz
    </footer>
  </div>
</template>
