<script setup>
import { computed } from "vue";

const props = defineProps({
  remainingMs: { type: Number, required: true },
  durationMs: { type: Number, default: 5000 },
});

const clampedRemaining = computed(() =>
  Math.max(0, Math.min(props.remainingMs, props.durationMs)),
);

const percent = computed(() =>
  props.durationMs > 0 ? (clampedRemaining.value / props.durationMs) * 100 : 0,
);

const secondsText = computed(() =>
  (clampedRemaining.value / 1000).toFixed(1).replace(".", ","),
);

const isCritical = computed(() => props.remainingMs <= 2000);
const isDanger = computed(() => props.remainingMs <= 1000);

const barColorClass = computed(() => {
  if (isDanger.value) return "bg-red-500";
  if (isCritical.value) return "bg-amber-500";
  return "bg-emerald-500";
});

const pulseClass = computed(() => {
  if (isDanger.value) return "animate-pulse-fast";
  if (isCritical.value) return "animate-pulse";
  return "";
});
</script>

<template>
  <div class="flex items-center gap-3" :class="pulseClass">
    <svg
      class="h-5 w-5 shrink-0 transition-colors"
      :class="
        isDanger
          ? 'text-red-500'
          : isCritical
            ? 'text-amber-500'
            : 'text-emerald-600'
      "
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>

    <div
      class="h-3 flex-1 overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200/70"
      role="progressbar"
      aria-label="Soru için kalan süre"
      :aria-valuemin="0"
      :aria-valuemax="durationMs"
      :aria-valuenow="clampedRemaining"
    >
      <div
        class="h-full rounded-full transition-[width,background-color] duration-75 ease-linear"
        :class="barColorClass"
        :style="{ width: `${percent}%` }"
      />
    </div>

    <span
      class="w-14 shrink-0 text-right text-sm font-extrabold tabular-nums transition-colors"
      :class="
        isDanger
          ? 'text-red-500'
          : isCritical
            ? 'text-amber-600'
            : 'text-slate-600'
      "
    >
      {{ secondsText }} sn
    </span>
  </div>
</template>
