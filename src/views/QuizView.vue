<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

import CategoryIcon from "../components/CategoryIcon.vue";
import OptionButton from "../components/OptionButton.vue";
import TimerBar from "../components/TimerBar.vue";
import { useQuizStore } from "../stores/quizStore";

const route = useRoute();
const router = useRouter();
const store = useQuizStore();

const slug = computed(() => String(route.params.slug || ""));
const categoryMeta = computed(() =>
  store.categories.find((category) => category.slug === slug.value),
);
const accent = computed(() => categoryMeta.value?.color_hex || "#3B82F6");
const categoryIcon = computed(() => categoryMeta.value?.icon || "code");
const categoryName = computed(
  () => store.activeCategory?.name || categoryMeta.value?.name || "Quiz",
);

// --- Countdown before starting the server-side session ---
const countdownActive = ref(true);
const countdownText = ref("3");
const countdownKey = ref(0);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let disposed = false;

async function runCountdown() {
  store.loadCategories();
  for (const step of ["3", "2", "1"]) {
    if (disposed) return;
    countdownText.value = step;
    countdownKey.value += 1;
    await sleep(750);
  }
  if (disposed) return;
  countdownText.value = "Başla!";
  countdownKey.value += 1;
  await sleep(550);
  if (disposed) return;
  countdownActive.value = false;
  await store.startQuiz(slug.value);
}

// --- Per-question timer (synced with server via question display time) ---
const remainingMs = ref(5000);
const selectedOption = ref(null);
const locked = ref(false);
let rafId = null;
let deadline = 0;

function stopTimer() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function tick() {
  const left = deadline - performance.now();
  if (left <= 0) {
    remainingMs.value = 0;
    stopTimer();
    handleAnswer(null, true);
    return;
  }
  remainingMs.value = left;
  rafId = requestAnimationFrame(tick);
}

function startTimer() {
  stopTimer();
  if (store.phase !== "playing") return;
  const duration = store.timeLimitSeconds * 1000;
  remainingMs.value = duration;
  deadline = performance.now() + duration;
  rafId = requestAnimationFrame(tick);
}

watch(
  () => [store.phase, store.currentQuestion?.id],
  ([phase, questionId], oldValues) => {
    const [prevPhase, prevQuestionId] = oldValues || [];
    if (
      phase === "playing" &&
      questionId &&
      (questionId !== prevQuestionId || prevPhase !== "playing")
    ) {
      startTimer();
    }
    if (phase !== "playing") {
      stopTimer();
    }
  },
  { immediate: true },
);

async function handleAnswer(optionKey, fromTimeout = false) {
  if (locked.value || store.phase !== "playing") return;
  locked.value = true;
  stopTimer();
  selectedOption.value = optionKey;
  if (fromTimeout) remainingMs.value = 0;

  const result = await store.answer(optionKey);
  if (!result) {
    locked.value = false;
    return;
  }

  if (result.is_completed) {
    setTimeout(() => {
      if (!disposed) router.push({ name: "result" });
    }, 650);
  } else {
    setTimeout(() => {
      if (disposed) return;
      selectedOption.value = null;
      locked.value = false;
      store.applyNextQuestion();
    }, 600);
  }
}

const optionEntries = computed(() => {
  const options = store.currentQuestion?.options || {};
  return ["A", "B", "C", "D"]
    .filter((key) => key in options)
    .map((key) => [key, options[key]]);
});

function optionState(key) {
  if (store.phase === "submitting") {
    return selectedOption.value === key ? "selected" : "idle";
  }
  if (store.phase === "feedback" || store.phase === "completed") {
    const answer = store.lastAnswer;
    if (!answer) return "idle";
    if (key === answer.correct_option) return "correct";
    if (selectedOption.value && key === selectedOption.value) return "wrong";
    return "muted";
  }
  return "idle";
}

const feedback = computed(() => {
  if (!["feedback", "completed"].includes(store.phase)) return null;
  const answer = store.lastAnswer;
  if (!answer) return null;
  if (answer.timed_out) {
    return {
      tone: "timeout",
      text: `Süre doldu! Doğru cevap: ${answer.correct_option}`,
    };
  }
  if (answer.is_correct) {
    return { tone: "correct", text: `Doğru! +${answer.earned_points} puan` };
  }
  return {
    tone: "wrong",
    text: `Yanlış! Doğru cevap: ${answer.correct_option}`,
  };
});

function retryStart() {
  countdownActive.value = false;
  store.startQuiz(slug.value);
}

// --- Keyboard shortcuts: A/B/C/D or 1/2/3/4 ---
const keyMap = {
  a: "A",
  b: "B",
  c: "C",
  d: "D",
  1: "A",
  2: "B",
  3: "C",
  4: "D",
};

function onKeydown(event) {
  if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
  if (countdownActive.value || store.phase !== "playing" || locked.value) return;
  const key = keyMap[event.key.toLowerCase()];
  if (key) {
    event.preventDefault();
    handleAnswer(key);
  }
}

onMounted(() => {
  window.addEventListener("keydown", onKeydown);
  runCountdown();
});

onBeforeUnmount(() => {
  disposed = true;
  stopTimer();
  window.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <div>
    <!-- Pre-quiz countdown -->
    <section
      v-if="countdownActive"
      class="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center"
    >
      <span
        class="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-extrabold"
        :style="{
          color: accent,
          backgroundColor: `color-mix(in srgb, ${accent} 12%, white)`,
        }"
      >
        <CategoryIcon :name="categoryIcon" :size="15" />
        {{ categoryName }}
      </span>

      <div
        :key="countdownKey"
        class="animate-pop-in mt-7 flex h-36 w-36 items-center justify-center rounded-full border-4 bg-white text-6xl font-extrabold shadow-[0_25px_60px_-25px_rgba(79,70,229,0.5)] sm:h-44 sm:w-44 sm:text-7xl"
        :style="{
          color: accent,
          borderColor: `color-mix(in srgb, ${accent} 35%, white)`,
        }"
      >
        {{ countdownText }}
      </div>

      <h1 class="mt-7 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        Hazır mısın?
      </h1>
      <p class="mt-2 max-w-sm text-sm text-slate-500">
        20 soru, her soru için 5 saniye. Hızlı ol, hız bonusunu kaçırma!
      </p>
    </section>

    <!-- Error state -->
    <section
      v-else-if="store.phase === 'error'"
      class="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center"
    >
      <div class="w-full max-w-md rounded-3xl border border-red-200 bg-white p-8 shadow-xl shadow-red-500/5">
        <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v5M12 16.5h.01" />
          </svg>
        </div>
        <h1 class="mt-4 text-xl font-extrabold text-slate-900">Bir sorun oluştu</h1>
        <p class="mt-2 text-sm text-slate-500">{{ store.error }}</p>
        <div class="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            class="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-700"
            @click="retryStart"
          >
            Tekrar Dene
          </button>
          <button
            type="button"
            class="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50"
            @click="router.push({ name: 'home' })"
          >
            Kategori Değiştir
          </button>
        </div>
      </div>
    </section>

    <!-- Loading -->
    <section
      v-else-if="store.phase === 'loading'"
      class="flex min-h-[60vh] flex-col items-center justify-center text-center"
    >
      <div class="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />
      <p class="mt-5 text-base font-bold text-slate-700">Quiz hazırlanıyor...</p>
      <p class="mt-1 text-sm text-slate-400">Soruların seçilmesi bir saniye sürer.</p>
    </section>

    <!-- Active question -->
    <section
      v-else-if="store.currentQuestion && ['playing', 'submitting', 'feedback', 'completed'].includes(store.phase)"
      :style="{ '--accent': accent }"
      class="mx-auto max-w-3xl"
    >
      <div class="rounded-[1.75rem] border border-slate-200/80 bg-white p-5 shadow-[0_30px_70px_-45px_rgba(15,23,42,0.55)] sm:p-7">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <span
            class="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold"
            :style="{
              color: accent,
              backgroundColor: `color-mix(in srgb, ${accent} 12%, white)`,
            }"
          >
            <CategoryIcon :name="categoryIcon" :size="15" />
            {{ categoryName }}
          </span>

          <div class="flex items-center gap-2">
            <span class="rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-extrabold tabular-nums text-slate-600">
              Soru {{ store.currentIndex }} / {{ store.totalQuestions }}
            </span>
            <span class="rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-extrabold tabular-nums text-indigo-700">
              {{ store.totalScore }} puan
            </span>
          </div>
        </div>

        <div class="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            class="h-full rounded-full transition-[width] duration-500 ease-out"
            :style="{
              width: `${store.progressPercent}%`,
              backgroundColor: accent,
            }"
          />
        </div>

        <div class="mt-5">
          <TimerBar
            :remaining-ms="remainingMs"
            :duration-ms="store.timeLimitSeconds * 1000"
          />
        </div>

        <div class="mt-7">
          <h1 class="text-xl font-extrabold leading-snug tracking-tight text-slate-900 sm:text-2xl lg:text-[1.75rem]">
            {{ store.currentQuestion.text }}
          </h1>
        </div>

        <div class="mt-6 grid gap-3 sm:grid-cols-2">
          <OptionButton
            v-for="[key, text] in optionEntries"
            :key="key"
            :option-key="key"
            :text="text"
            :state="optionState(key)"
            :disabled="store.phase !== 'playing'"
            :accent="accent"
            @select="handleAnswer"
          />
        </div>

        <div
          v-if="feedback"
          class="animate-pop-in mt-5 flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold sm:text-base"
          :class="{
            'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200':
              feedback.tone === 'correct',
            'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200':
              feedback.tone === 'wrong',
            'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200':
              feedback.tone === 'timeout',
          }"
          role="status"
        >
          <svg v-if="feedback.tone === 'correct'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <svg v-else-if="feedback.tone === 'wrong'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
          <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          {{ feedback.text }}
        </div>

        <p class="mt-5 hidden text-center text-xs font-semibold text-slate-400 sm:block">
          İpucu: Klavyeden A, B, C, D veya 1, 2, 3, 4 tuşlarıyla da cevaplayabilirsin.
        </p>
      </div>

      <p
        v-if="store.phase === 'submitting'"
        class="mt-4 text-center text-sm font-bold text-slate-500"
      >
        Cevabın kontrol ediliyor...
      </p>
    </section>
  </div>
</template>
