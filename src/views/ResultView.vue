<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";

import CategoryIcon from "../components/CategoryIcon.vue";
import { useQuizStore } from "../stores/quizStore";

const router = useRouter();
const store = useQuizStore();

const playerName = ref("");
const localError = ref("");

const summary = computed(() => store.summary);
const category = computed(() => store.activeCategory);
const categorySlug = computed(() => store.activeCategory?.slug || "");
const categoryMeta = computed(() =>
  store.categories.find((item) => item.slug === categorySlug.value),
);
const accent = computed(
  () => categoryMeta.value?.color_hex || "#4F46E5",
);
const categoryIcon = computed(() => categoryMeta.value?.icon || "code");

const answeredCount = computed(() => {
  if (!summary.value) return 0;
  return (
    summary.value.correct_count +
    summary.value.wrong_count +
    summary.value.timeout_count
  );
});

const accuracy = computed(() => {
  if (!answeredCount.value || !summary.value) return 0;
  return Math.round((summary.value.correct_count / answeredCount.value) * 100);
});

const headline = computed(() => {
  const score = summary.value?.total_score ?? 0;
  if (score >= 2200) return "Efsanevi! 🔥";
  if (score >= 1500) return "Muhteşem iş! 🚀";
  if (score >= 800) return "Harika tempo! 👏";
  return "İyi deneme! 💪";
});

const maxScore = computed(() => (store.totalQuestions || 20) * 150);

onMounted(() => {
  store.loadCategories();
  if (!store.summary) {
    router.replace({ name: "home" });
  }
});

async function handleSave() {
  const trimmed = playerName.value.trim();
  if (trimmed.length < 2) {
    localError.value = "Takma adın en az 2 karakter olmalı.";
    return;
  }
  if (trimmed.length > 30) {
    localError.value = "Takma adın en fazla 30 karakter olabilir.";
    return;
  }
  localError.value = "";

  const result = await store.saveScore(trimmed);
  if (result) {
    router.push({
      name: "scoreboard",
      query: { category: categorySlug.value, saved: "1" },
    });
  }
}

function goScoreboard() {
  router.push({
    name: "scoreboard",
    query: categorySlug.value ? { category: categorySlug.value } : {},
  });
}

function replay() {
  if (categorySlug.value) {
    router.push({ name: "quiz", params: { slug: categorySlug.value } });
  } else {
    router.push({ name: "home" });
  }
}
</script>

<template>
  <div v-if="summary" class="mx-auto max-w-3xl" :style="{ '--accent': accent }">
    <!-- Summary card -->
    <section class="overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-[0_35px_80px_-50px_rgba(15,23,42,0.55)]">
      <div
        class="relative px-6 py-8 text-center sm:px-10 sm:py-10"
        :style="{
          background: `linear-gradient(135deg, color-mix(in srgb, ${accent} 14%, white), white 65%)`,
        }"
      >
        <div class="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-20 blur-3xl" :style="{ backgroundColor: accent }" />

        <span
          class="inline-flex items-center gap-2 rounded-full border bg-white/80 px-3.5 py-1.5 text-xs font-extrabold"
          :style="{ color: accent, borderColor: `color-mix(in srgb, ${accent} 25%, white)` }"
        >
          <CategoryIcon :name="categoryIcon" :size="15" />
          {{ category?.name || "Quiz" }}
        </span>

        <h1 class="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {{ headline }}
        </h1>
        <p class="mt-2 text-sm text-slate-500">
          {{ store.totalQuestions }} sorunun tamamını tamamladın.
        </p>

        <div class="mx-auto mt-6 flex h-36 w-36 flex-col items-center justify-center rounded-full border-[6px] border-white bg-white shadow-[0_24px_50px_-25px_var(--accent)] sm:h-40 sm:w-40">
          <span class="text-4xl font-extrabold tabular-nums sm:text-5xl" :style="{ color: accent }">
            {{ summary.total_score }}
          </span>
          <span class="mt-1 text-xs font-bold uppercase tracking-wider text-slate-400">
            Toplam Puan
          </span>
        </div>

        <p class="mt-3 text-xs font-semibold text-slate-400">
          Maksimum {{ maxScore }} puan · Doğruluk %{{ accuracy }}
        </p>
      </div>

      <div class="grid grid-cols-3 gap-3 border-t border-slate-100 px-5 py-6 sm:px-8">
        <div class="rounded-2xl bg-emerald-50 px-3 py-4 text-center ring-1 ring-inset ring-emerald-100">
          <p class="text-2xl font-extrabold tabular-nums text-emerald-600 sm:text-3xl">
            {{ summary.correct_count }}
          </p>
          <p class="mt-1 text-xs font-bold text-emerald-700">Doğru</p>
        </div>
        <div class="rounded-2xl bg-red-50 px-3 py-4 text-center ring-1 ring-inset ring-red-100">
          <p class="text-2xl font-extrabold tabular-nums text-red-500 sm:text-3xl">
            {{ summary.wrong_count }}
          </p>
          <p class="mt-1 text-xs font-bold text-red-600">Yanlış</p>
        </div>
        <div class="rounded-2xl bg-amber-50 px-3 py-4 text-center ring-1 ring-inset ring-amber-100">
          <p class="text-2xl font-extrabold tabular-nums text-amber-500 sm:text-3xl">
            {{ summary.timeout_count }}
          </p>
          <p class="mt-1 text-xs font-bold text-amber-600">Boş (Süre doldu)</p>
        </div>
      </div>
    </section>

    <!-- Already saved -->
    <section
      v-if="store.scoreSubmission"
      class="mt-6 rounded-3xl border border-emerald-200 bg-white p-6 text-center shadow-[0_20px_50px_-35px_rgba(16,185,129,0.5)] sm:p-8"
    >
      <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>
      <h2 class="mt-3 text-xl font-extrabold text-slate-900">Skorun kaydedildi!</h2>
      <p class="mt-1.5 text-sm text-slate-500">
        <span class="font-bold text-slate-800">{{ store.scoreSubmission.player_name }}</span>,
        <span class="font-bold text-slate-800">{{ store.scoreSubmission.score }}</span> puanla
        <span class="font-extrabold text-emerald-600">#{{ store.scoreSubmission.rank }}</span>
        sıradasın.
      </p>
      <div class="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
        <button
          type="button"
          class="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
          @click="goScoreboard"
        >
          Skor Tablosunu Gör
        </button>
        <button
          type="button"
          class="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50"
          @click="replay"
        >
          Tekrar Oyna
        </button>
      </div>
    </section>

    <!-- Name form -->
    <section
      v-else
      class="mt-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_22px_55px_-40px_rgba(15,23,42,0.5)] sm:p-8"
    >
      <div class="flex items-start gap-3">
        <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </div>
        <div>
          <h2 class="text-lg font-extrabold text-slate-900">Skorunu tabloya kaydet</h2>
          <p class="mt-1 text-sm text-slate-500">
            Kayıt veya şifre yok. Sadece bir takma ad seç ve Top 10'da yerini al.
          </p>
        </div>
      </div>

      <form class="mt-5" novalidate @submit.prevent="handleSave">
        <label for="player-name" class="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Takma adın / İsmin
        </label>
        <div class="mt-2 flex flex-col gap-2.5 sm:flex-row">
          <input
            id="player-name"
            v-model="playerName"
            type="text"
            name="player_name"
            maxlength="30"
            autocomplete="off"
            placeholder="Örn. Akın"
            class="min-h-[52px] flex-1 rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-base font-semibold text-slate-900 outline-none transition-colors placeholder:font-medium placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            :class="localError || store.scoreError ? 'border-red-300' : ''"
          />
          <button
            type="submit"
            :disabled="store.scoreSaving"
            class="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            <svg
              v-if="store.scoreSaving"
              class="h-4 w-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z" />
            </svg>
            {{ store.scoreSaving ? "Kaydediliyor..." : "Skoru Kaydet" }}
          </button>
        </div>
        <p v-if="localError || store.scoreError" class="mt-2 text-sm font-semibold text-red-600" role="alert">
          {{ localError || store.scoreError }}
        </p>
        <p v-else class="mt-2 text-xs text-slate-400">
          2–30 karakter arasında bir isim yeterli. İsmin skor tablosunda herkese görünür.
        </p>
      </form>

      <div class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-sm font-bold">
        <button
          type="button"
          class="text-slate-500 underline-offset-4 transition-colors hover:text-slate-800 hover:underline"
          @click="goScoreboard"
        >
          Skor kaydetmeden tabloya bak
        </button>
        <button
          type="button"
          class="text-slate-500 underline-offset-4 transition-colors hover:text-slate-800 hover:underline"
          @click="replay"
        >
          Tekrar Oyna
        </button>
        <button
          type="button"
          class="text-slate-500 underline-offset-4 transition-colors hover:text-slate-800 hover:underline"
          @click="router.push({ name: 'home' })"
        >
          Kategori Değiştir
        </button>
      </div>
    </section>
  </div>
</template>
