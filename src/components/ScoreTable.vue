<script setup>
const props = defineProps({
  entries: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  highlightName: { type: String, default: "" },
});

const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

function rankClasses(rank) {
  if (rank === 1) return "bg-amber-100 text-amber-700 ring-amber-200";
  if (rank === 2) return "bg-slate-200 text-slate-700 ring-slate-300";
  if (rank === 3) return "bg-orange-100 text-orange-700 ring-orange-200";
  return "bg-slate-100 text-slate-500 ring-slate-200";
}

function isHighlighted(entry) {
  return (
    props.highlightName &&
    entry.player_name === props.highlightName &&
    entry.rank <= 10
  );
}
</script>

<template>
  <div>
    <!-- Loading skeleton -->
    <div v-if="loading" class="space-y-3" aria-busy="true" aria-label="Yükleniyor">
      <div
        v-for="n in 5"
        :key="n"
        class="flex animate-pulse items-center gap-4 rounded-2xl border border-slate-200/70 bg-white p-4"
      >
        <div class="h-10 w-10 rounded-xl bg-slate-200" />
        <div class="flex-1 space-y-2">
          <div class="h-3.5 w-1/3 rounded bg-slate-200" />
          <div class="h-3 w-1/4 rounded bg-slate-100" />
        </div>
        <div class="h-4 w-16 rounded bg-slate-200" />
      </div>
    </div>

    <!-- Empty state -->
    <div
      v-else-if="!entries.length"
      class="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-14 text-center"
    >
      <div
        class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500"
      >
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
      </div>
      <p class="text-lg font-extrabold text-slate-800">Henüz skor yok</p>
      <p class="mt-1 max-w-sm text-sm text-slate-500">
        İlk rekoru sen kır! Bir kategori seç, 20 soruyu 5 saniyelik tempoyla
        tamamla ve adını tabloya yaz.
      </p>
    </div>

    <template v-else>
      <!-- Desktop table -->
      <div
        class="hidden overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-34px_rgba(15,23,42,0.4)] sm:block"
      >
        <div class="overflow-x-auto">
          <table class="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr class="border-b border-slate-200/80 bg-slate-50/70 text-xs font-bold uppercase tracking-wider text-slate-500">
                <th class="px-6 py-4">Sıra</th>
                <th class="px-6 py-4">Oyuncu</th>
                <th class="px-6 py-4">Kategori</th>
                <th class="px-6 py-4 text-right">Puan</th>
                <th class="px-6 py-4 text-center">Doğru</th>
                <th class="px-6 py-4 text-right">Tarih</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr
                v-for="entry in entries"
                :key="`${entry.rank}-${entry.player_name}-${entry.created_at}`"
                class="transition-colors hover:bg-slate-50/70"
                :class="
                  isHighlighted(entry)
                    ? 'bg-indigo-50/70 ring-1 ring-inset ring-indigo-200'
                    : ''
                "
              >
                <td class="px-6 py-4">
                  <span
                    class="inline-flex h-9 w-9 items-center justify-center rounded-xl text-sm font-extrabold ring-1 ring-inset"
                    :class="rankClasses(entry.rank)"
                  >
                    {{ entry.rank }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <span class="font-bold text-slate-900">
                    {{ entry.player_name }}
                  </span>
                  <span
                    v-if="isHighlighted(entry)"
                    class="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-700"
                  >
                    Sen
                  </span>
                </td>
                <td class="px-6 py-4">
                  <span class="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    {{ entry.category }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right text-base font-extrabold tabular-nums text-slate-900">
                  {{ entry.score }}
                </td>
                <td class="px-6 py-4 text-center font-semibold tabular-nums text-slate-600">
                  {{ entry.correct_count }} / 20
                </td>
                <td class="px-6 py-4 text-right text-xs font-medium text-slate-500">
                  {{ formatDate(entry.created_at) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Mobile cards -->
      <div class="space-y-3 sm:hidden">
        <div
          v-for="entry in entries"
          :key="`m-${entry.rank}-${entry.player_name}-${entry.created_at}`"
          class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_12px_30px_-24px_rgba(15,23,42,0.4)]"
          :class="
            isHighlighted(entry)
              ? 'border-indigo-300 bg-indigo-50/60 ring-2 ring-indigo-200'
              : ''
          "
        >
          <div class="flex items-center gap-3">
            <span
              class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ring-1 ring-inset"
              :class="rankClasses(entry.rank)"
            >
              {{ entry.rank }}
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate font-bold text-slate-900">
                {{ entry.player_name }}
                <span
                  v-if="isHighlighted(entry)"
                  class="ml-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700"
                >
                  Sen
                </span>
              </p>
              <p class="mt-0.5 text-xs font-medium text-slate-500">
                {{ entry.category }} · {{ entry.correct_count }} doğru
              </p>
            </div>
            <div class="text-right">
              <p class="text-lg font-extrabold tabular-nums text-slate-900">
                {{ entry.score }}
              </p>
              <p class="text-[11px] font-medium text-slate-400">puan</p>
            </div>
          </div>
          <p class="mt-3 text-right text-[11px] font-medium text-slate-400">
            {{ formatDate(entry.created_at) }}
          </p>
        </div>
      </div>
    </template>
  </div>
</template>
