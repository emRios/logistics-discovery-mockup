<script setup lang="ts">
import { computed } from 'vue';
import { messages } from '@/i18n/es';
import { useFlowStore } from '@/stores/flowStore';

const flowStore = useFlowStore();

const currentScreenName = computed(() => messages.screens[flowStore.currentScreenKey].name);
</script>

<template>
  <div class="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <p class="text-xs font-semibold uppercase tracking-[0.22em] text-lagoon">
        {{ messages.layout.currentStage }}
      </p>
      <p class="mt-1 font-display text-lg font-semibold text-slate-900">
        {{ currentScreenName }}
      </p>
    </div>

    <div class="flex gap-3">
      <button
        type="button"
        class="secondary-button"
        :disabled="flowStore.isFirst"
        @click="flowStore.goPrevious()"
      >
        {{ messages.buttons.previous }}
      </button>
      <button
        type="button"
        class="primary-button"
        :disabled="flowStore.isLast"
        @click="flowStore.goNext()"
      >
        {{ messages.buttons.next }}
      </button>
    </div>
  </div>
</template>
