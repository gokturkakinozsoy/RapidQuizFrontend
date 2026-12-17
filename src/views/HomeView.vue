<script setup>
import { onMounted } from "vue";
import { useRouter } from "vue-router";

import CategoryCard from "../components/CategoryCard.vue";
import { useQuizStore } from "../stores/quizStore";

const router = useRouter();
const store = useQuizStore();

onMounted(() => {
  store.loadCategories();
});

function goQuiz(slug) {
  router.push({ name: "quiz", params: { slug } });
}

function goScoreboard(slug) {
  router.push({ path: "/scoreboard", query: { category: slug } });
}
</script>

<template>
  <div>
    <section class="relative mb-12 overflow-hidden rounded-[2rem] border border-white/70 bg-white/70 px-6 py-10 shadow-[0_30px_80px_-50px_rgba(79,70,229,0.45)] backdrop-blur sm:px-10 sm:py-14">
      <div class="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-indigo-300/30 blur-3xl" />
      <div class="pointer-events-none absolute -bottom-24 -left-10 h-64 w-64 rounded-full bg-emerald-300/25 blur-3xl" />

      <div class="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <span class="inline-flex items-center gap-2 rounded-full border border-indigo-200/70 bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-indigo-700">
            <span class="flex h-2 w-2 rounded-full bg-indigo-500" />
            Hızlı · Enerjik · Zamana Karşı
          </span>

          <h1 class="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem]">
            Bilgini
            <span class="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
              5 saniyede
            </span>
            kanıtla.
          </h1>

          <p class="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            5 farklı kategoride 20 soru seni bekliyor. Her soru için yalnızca
            5 saniyen var: Hızlı cevapla, hız bonusu kap ve adını Top 10
            tablosuna yazdır.
          </p>

          <div class="mt-7 flex flex-wrap gap-3">
            <a
              href="#kategoriler"
              class="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700"
            >
              Kategori Seç
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 5v14M19 12l-7 7-7-7" />
              </svg>
            </a>
            <RouterLink
              to="/scoreboard"
              class="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                <path d="M4 22h16" />
                <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
              </svg>
              Top 10'u Gör
            </RouterLink>
          </div>
        </div>

        <div class="relative mx-auto mt-6 w-full max-w-sm">
          <div class="animate-float-soft rounded-3xl border border-white bg-white/90 p-6 shadow-[0_30px_60px_-35px_rgba(79,70,229,0.55)]">
            <div class="flex items-center justify-between">
              <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                Soru 7 / 20
              </span>
              <span class="text-sm font-extrabold text-indigo-600">Puan: 845</span>
            </div>

            <div class="mt-4">
              <div class="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Kalan süre</span>
                <span class="text-amber-600">2,4 sn</span>
              </div>
              <div class="h-3 overflow-hidden rounded-full bg-slate-100">
                <div class="h-full w-[48%] rounded-full bg-gradient-to-r from-amber-400 to-orange-500" />
              </div>
            </div>

            <p class="mt-5 text-base font-extrabold leading-snug text-slate-900">
              HTTP 404 durum kodu neyi ifade eder?
            </p>

            <div class="mt-4 space-y-2 text-sm font-semibold">
              <div class="flex min-h-[44px] items-center gap-3 rounded-xl border-2 border-slate-100 px-3 py-2 text-slate-600">
                <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-xs font-extrabold">A</span>
                Sunucu hatası
              </div>
              <div class="flex min-h-[44px] items-center gap-3 rounded-xl border-2 border-emerald-500 bg-emerald-50 px-3 py-2 text-emerald-900">
                <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-xs font-extrabold text-white">B</span>
                Kaynak bulunamadı
              </div>
              <div class="flex min-h-[44px] items-center gap-3 rounded-xl border-2 border-slate-100 px-3 py-2 text-slate-400">
                <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-xs font-extrabold">C</span>
                Yetkisiz erişim
              </div>
            </div>
          </div>

          <div class="absolute -right-3 -top-9 rotate-6 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 px-4 py-2.5 text-center text-white shadow-lg shadow-orange-400/30">
            <p class="text-lg font-extrabold leading-none">+135</p>
            <p class="mt-1 text-[10px] font-bold uppercase tracking-wide">Hız bonusu</p>
          </div>
        </div>
      </div>

      <div class="relative mt-10 grid grid-cols-2 gap-3 border-t border-slate-200/70 pt-7 sm:grid-cols-4">
        <div class="rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-slate-200/60">
          <p class="text-2xl font-extrabold text-indigo-600">5</p>
          <p class="mt-0.5 text-xs font-bold text-slate-500">Farklı kategori</p>
        </div>
        <div class="rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-slate-200/60">
          <p class="text-2xl font-extrabold text-violet-600">100</p>
          <p class="mt-0.5 text-xs font-bold text-slate-500">Özenle seçilmiş soru</p>
        </div>
        <div class="rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-slate-200/60">
          <p class="text-2xl font-extrabold text-amber-500">5 sn</p>
          <p class="mt-0.5 text-xs font-bold text-slate-500">Soru başına süre</p>
        </div>
        <div class="rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-slate-200/60">
          <p class="text-2xl font-extrabold text-emerald-600">Top 10</p>
          <p class="mt-0.5 text-xs font-bold text-slate-500">Liderlik tablosu</p>
        </div>
      </div>
    </section>

    <section id="kategoriler" class="scroll-mt-24">
      <div class="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-xs font-extrabold uppercase tracking-[0.18em] text-indigo-500">
            Bir alan seç
          </p>
          <h2 class="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Hangi kategoride yarışıyoruz?
          </h2>
        </div>
        <p class="max-w-md text-sm text-slate-500">
          Her kategoride 20 soru ve her soru için 5 saniye. Doğru cevap +100
          puan, hızlı cevaplarsan +50 puana kadar bonus!
        </p>
      </div>

      <div v-if="store.categoriesLoading" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="n in 5"
          :key="n"
          class="h-[320px] animate-pulse rounded-3xl border border-slate-200/70 bg-white p-6"
        >
          <div class="h-14 w-14 rounded-2xl bg-slate-200" />
          <div class="mt-5 h-5 w-1/2 rounded bg-slate-200" />
          <div class="mt-3 h-3.5 w-full rounded bg-slate-100" />
          <div class="mt-2 h-3.5 w-4/5 rounded bg-slate-100" />
          <div class="mt-6 h-11 w-full rounded-xl bg-slate-100" />
        </div>
      </div>

      <div
        v-else-if="store.categoriesError"
        class="flex flex-col items-center rounded-3xl border border-red-200 bg-red-50/70 px-6 py-12 text-center"
      >
        <p class="text-base font-extrabold text-red-700">Kategoriler yüklenemedi</p>
        <p class="mt-1 max-w-md text-sm text-red-600">{{ store.categoriesError }}</p>
        <button
          type="button"
          class="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-700"
          @click="store.loadCategories(true)"
        >
          Tekrar Dene
        </button>
      </div>

      <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <CategoryCard
          v-for="category in store.categories"
          :key="category.slug"
          :category="category"
          @play="goQuiz"
          @show-scoreboard="goScoreboard"
        />
      </div>
    </section>
  </div>
</template>
