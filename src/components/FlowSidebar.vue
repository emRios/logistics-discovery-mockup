<script setup lang="ts">
import { computed } from 'vue';
import { messages } from '@/i18n/es';
import { useFlowStore } from '@/stores/flowStore';
import { useSessionStore } from '@/stores/sessionStore';
import { screenSequence } from '@/utils/screenMeta';

const flowStore = useFlowStore();
const sessionStore = useSessionStore();

const shortSession = computed(() => sessionStore.sessionId.slice(0, 8));
</script>

<template>
  <div class="panel-card h-full space-y-6">
    <div class="space-y-2">
      <p class="section-kicker">{{ messages.layout.processTitle }}</p>
      <h2 class="panel-title">{{ messages.layout.processSubtitle }}</h2>
    </div>

    <div class="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
      <p class="font-semibold text-slate-800">{{ messages.layout.currentStage }}</p>
      <p class="mt-1">
        {{ flowStore.currentPosition }} {{ messages.layout.stageOf }} {{ flowStore.totalScreens }}
      </p>
      <p class="mt-3 font-semibold text-slate-800">{{ messages.layout.currentSession }}</p>
      <p class="mt-1 font-mono text-xs uppercase tracking-[0.2em] text-lagoon">
        {{ shortSession || messages.layout.noData }}
      </p>
    </div>

    <nav class="space-y-2">
      <button
        v-for="(screenKey, index) in screenSequence"
        :key="screenKey"
        type="button"
        class="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition"
        :class="
          flowStore.currentScreenKey === screenKey
            ? 'bg-lagoon text-white shadow-lg shadow-lagoon/20'
            : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
        "
        @click="flowStore.jumpTo(screenKey)"
      >
        <span
          class="flex h-9 w-9 items-center justify-center rounded-2xl text-sm font-semibold"
          :class="
            flowStore.currentScreenKey === screenKey
              ? 'bg-white/15 text-white'
              : 'bg-white text-slate-600'
          "
        >
          {{ index + 1 }}
        </span>
        <span class="font-semibold">{{ messages.screens[screenKey].name }}</span>
      </button>
    </nav>
  </div>
</template>
