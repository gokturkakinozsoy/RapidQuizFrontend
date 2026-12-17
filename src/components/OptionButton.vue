<script setup>
import { computed } from "vue";

const props = defineProps({
  optionKey: { type: String, required: true },
  text: { type: String, required: true },
  state: {
    type: String,
    default: "idle", // idle | selected | correct | wrong | muted
  },
  disabled: { type: Boolean, default: false },
  accent: { type: String, default: "#3B82F6" },
});

defineEmits(["select"]);

const stateClasses = computed(() => {
  switch (props.state) {
    case "correct":
      return "border-emerald-500 bg-emerald-50 text-emerald-900 shadow-[0_0_0_3px_rgba(34,197,94,0.16)]";
    case "wrong":
      return "border-red-500 bg-red-50 text-red-900 shadow-[0_0_0_3px_rgba(239,68,68,0.16)] animate-shake";
    case "selected":
      return "option-selected text-slate-900";
    case "muted":
      return "border-slate-200 bg-white/60 text-slate-400 opacity-60";
    default:
      return "option-idle border-slate-200 bg-white text-slate-700";
  }
});

const badgeClasses = computed(() => {
  switch (props.state) {
    case "correct":
      return "bg-emerald-500 text-white";
    case "wrong":
      return "bg-red-500 text-white";
    case "selected":
      return "bg-[var(--accent)] text-white";
    case "muted":
      return "bg-slate-100 text-slate-400";
    default:
      return "bg-slate-100 text-slate-500";
  }
});

const isCorrect = computed(() => props.state === "correct");
const isWrong = computed(() => props.state === "wrong");
</script>

<template>
  <button
    type="button"
    :disabled="disabled"
    :style="{ '--accent': accent }"
    class="group relative flex min-h-[56px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-[15px] font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-[color-mix(in_srgb,var(--accent)_30%,transparent)] sm:gap-4 sm:px-5 sm:text-base"
    :class="[
      stateClasses,
      disabled && state === 'idle' ? 'cursor-default' : 'cursor-pointer',
    ]"
    @click="$emit('select', optionKey)"
  >
    <span
      class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold transition-colors duration-200 sm:h-10 sm:w-10"
      :class="[badgeClasses, state === 'idle' ? 'group-hover:bg-[var(--accent)] group-hover:text-white' : '']"
    >
      {{ optionKey }}
    </span>

    <span class="flex-1 leading-snug">{{ text }}</span>

    <svg
      v-if="isCorrect"
      class="h-6 w-6 shrink-0 text-emerald-600"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5.5" />
    </svg>
    <svg
      v-else-if="isWrong"
      class="h-6 w-6 shrink-0 text-red-500"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 9 6 6M15 9l-6 6" />
    </svg>
  </button>
</template>
