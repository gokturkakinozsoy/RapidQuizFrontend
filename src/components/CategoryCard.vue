<script setup>
import CategoryIcon from "./CategoryIcon.vue";

const props = defineProps({
  category: { type: Object, required: true },
});

defineEmits(["play", "show-scoreboard"]);

const accent = props.category.color_hex || "#3B82F6";
</script>

<template>
  <article
    :style="{ '--accent': accent }"
    class="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_14px_40px_-28px_rgba(15,23,42,0.45)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[color-mix(in_srgb,var(--accent)_35%,white)] hover:shadow-[0_28px_55px_-28px_var(--accent)]"
  >
    <div
      class="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-15 blur-2xl transition-opacity duration-300 group-hover:opacity-30"
      :style="{ backgroundColor: accent }"
    />

    <div class="mb-5 flex items-start justify-between gap-3">
      <div
        class="flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm"
        :style="{
          color: accent,
          backgroundColor: `color-mix(in srgb, ${accent} 14%, white)`,
        }"
      >
        <CategoryIcon :name="category.icon" :size="28" />
      </div>
      <span
        class="rounded-full px-3 py-1 text-xs font-bold"
        :style="{
          color: accent,
          backgroundColor: `color-mix(in srgb, ${accent} 11%, white)`,
        }"
      >
        {{ category.question_count ?? 20 }} Soru
      </span>
    </div>

    <h3 class="text-xl font-extrabold tracking-tight text-slate-900">
      {{ category.name }}
    </h3>
    <p class="mt-2 min-h-[2.75rem] flex-1 text-sm leading-relaxed text-slate-500">
      {{ category.description }}
    </p>

    <div class="mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
      <span
        class="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        5 sn / soru
      </span>
      <span class="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z" />
        </svg>
        Hız bonusu
      </span>
    </div>

    <div class="mt-6 flex flex-col gap-2.5 sm:flex-row">
      <button
        type="button"
        class="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0"
        :style="{
          backgroundColor: accent,
          boxShadow: `0 12px 24px -14px ${accent}`,
        }"
        @click="$emit('play', category.slug)"
      >
        Başla
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>
      <button
        type="button"
        class="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-600 transition-colors duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
        @click="$emit('show-scoreboard', category.slug)"
      >
        Top 10'u Gör
      </button>
    </div>
  </article>
</template>
