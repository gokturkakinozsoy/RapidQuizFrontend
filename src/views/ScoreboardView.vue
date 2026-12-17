<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";

import CategoryIcon from "../components/CategoryIcon.vue";
import ScoreTable from "../components/ScoreTable.vue";
import { fetchScoreboard, getErrorMessage } from "../api/quizApi";
import { useQuizStore } from "../stores/quizStore";

const route = useRoute();
const router = useRouter();
const store = useQuizStore();

const queryCategory =
  typeof route.query.category === "string" ? route.query.category : "";
const selected = ref(queryCategory || "general");
const entries = ref([]);
const loading = ref(true);
const error = ref("");
const showSaved = ref(
  route.query.saved === "1" && Boolean(store.scoreSubmission),
);

const tabs = computed(() => [
  { slug: "general", name: "Genel Top 10", color_hex: "#4F46E5", icon: "globe" },
  ...store.categories.map((category) => ({
    slug: category.slug,
    name: category.name,
    color_hex: category.color_hex,
    icon: category.icon,
  })),
]);

const currentTab = computed(
  () => tabs.value.find((tab) => tab.slug === selected.value) || tabs.value[0],
);

const highlightName = computed(() =>
  showSaved.value ? store.scoreSubmission?.player_name || "" : "",
);

async function loadScoreboard() {
  loading.value = true;
  error.value = "";
  try {
    entries.value = await fetchScoreboard(
      selected.value === "general" ? null : selected.value,
    );
  } catch (err) {
    error.value = getErrorMessage(err, "Skor tablosu yüklenemedi.");
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  await store.loadCategories();
  if (
    selected.value !== "general" &&
    !store.categories.some((category) => category.slug === selected.value)
  ) {
    selected.value = "general";
  }
  await loadScoreboard();
});

function selectTab(slug) {
  if (selected.value === slug && !showSaved.value) return;
  selected.value = slug;
  showSaved.value = false;
  router.replace({
    name: "scoreboard",
    query: slug === "general" ? {} : { category: slug },
  });
  loadScoreboard();
}

function replay() {
  if (selected.value !== "general") {
    router.push({ name: "quiz", params: { slug: selected.value } });
  } else {
    router.push({ name: "home" });
  }
}
</script>

<template>
  <div class="mx-auto max-w-4xl">
    <div class="mb-7 text-center">
      <span class="inline-flex items-center gap-2 rounded-full border border-indigo-200/70 bg-indigo-50 px-3.5 py-1.5 text-xs font-extrabold text-indigo-700">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
        Liderlik Tablosu
      </span>
      <h1 class="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        En hızlılar burada
      </h1>
      <p class="mx-auto mt-2 max-w-xl text-sm text-slate-500 sm:text-base">
        Her kategorinin en yüksek 10 skoru. Hız bonusuyla puanını yükselt,
        adını zirveye yazdır.
      </p>
    </div>

    <!-- Saved score banner -->
    <div
      v-if="showSaved && store.scoreSubmission"
      class="animate-pop-in mb-6 flex flex-col items-center gap-3 rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-teal-50 px-5 py-5 text-center shadow-[0_18px_45px_-32px_rgba(16,185,129,0.65)] sm:flex-row sm:text-left"
    >
      <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/25">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>
      <div>
        <p class="text-base font-extrabold text-slate-900">
          Skorun kaydedildi!
        </p>
        <p class="mt-0.5 text-sm text-slate-600">
          <span class="font-bold text-slate-800">{{ store.scoreSubmission.player_name }}</span>,
          <span class="font-bold text-slate-800">{{ store.scoreSubmission.score }}</span> puanla
          <span class="font-extrabold text-emerald-600">#{{ store.scoreSubmission.rank }}</span>
          sırada yerini aldı.
        </p>
      </div>
    </div>

    <!-- Category tabs -->
    <div
      class="mb-6 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]"
      role="tablist"
      aria-label="Skor tablosu kategorileri"
    >
      <button
        v-for="tab in tabs"
        :key="tab.slug"
        type="button"
        role="tab"
        :aria-selected="selected === tab.slug"
        class="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border-2 px-4 py-2 text-sm font-bold transition-all duration-200"
        :class="
          selected === tab.slug
            ? 'text-white shadow-lg'
            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
        "
        :style="
          selected === tab.slug
            ? {
                backgroundColor: tab.color_hex,
                borderColor: tab.color_hex,
                boxShadow: `0 12px 24px -16px ${tab.color_hex}`,
              }
            : {}
        "
        @click="selectTab(tab.slug)"
      >
        <CategoryIcon :name="tab.icon" :size="16" />
        {{ tab.name }}
      </button>
    </div>

    <!-- Heading row -->
    <div class="mb-4 flex items-center justify-between gap-3">
      <h2 class="text-lg font-extrabold text-slate-900 sm:text-xl">
        {{ currentTab.name }}
      </h2>
      <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">
        İlk 10
      </span>
    </div>

    <!-- Error -->
    <div
      v-if="error"
      class="flex flex-col items-center rounded-3xl border border-red-200 bg-red-50/70 px-6 py-12 text-center"
    >
      <p class="text-base font-extrabold text-red-700">Skor tablosu yüklenemedi</p>
      <p class="mt-1 max-w-md text-sm text-red-600">{{ error }}</p>
      <button
        type="button"
        class="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-700"
        @click="loadScoreboard"
      >
        Tekrar Dene
      </button>
    </div>

    <ScoreTable
      v-else
      :entries="entries"
      :loading="loading"
      :highlight-name="highlightName"
    />

    <!-- Actions -->
    <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
      <button
        v-if="selected !== 'general'"
        type="button"
        class="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 sm:w-auto"
        @click="replay"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
        Tekrar Oyna
      </button>
      <button
        type="button"
        class="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 sm:w-auto"
        @click="router.push({ name: 'home' })"
      >
        {{ selected === "general" ? "Kategori Seç ve Oyna" : "Kategori Değiştir" }}
      </button>
    </div>
  </div>
</template>
