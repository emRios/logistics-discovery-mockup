<script setup lang="ts">
import { computed, onMounted } from 'vue';
import FlowSidebar from '@/components/FlowSidebar.vue';
import MockupContainer from '@/components/MockupContainer.vue';
import { messages } from '@/i18n/es';
import { useDiscoveryStore } from '@/stores/discoveryStore';
import { useFlowStore } from '@/stores/flowStore';
import { useSessionStore } from '@/stores/sessionStore';

const flowStore = useFlowStore();
const sessionStore = useSessionStore();
const discoveryStore = useDiscoveryStore();

const currentScreenName = computed(() => messages.screens[flowStore.currentScreenKey].name);

onMounted(async () => {
  document.title = messages.app.browserTitle;
  const sessionId = sessionStore.ensureSession();
  await discoveryStore.initialize(sessionId);
});
</script>

<template>
  <div class="min-h-screen px-4 py-6 lg:px-8">
    <header
      class="mx-auto mb-6 max-w-[1600px] rounded-[32px] border border-white/60 bg-white/70 px-6 py-6 shadow-panel backdrop-blur"
    >
      <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p class="section-kicker">{{ messages.app.kicker }}</p>
          <h1 class="mt-2 font-display text-3xl font-semibold text-slate-900 lg:text-4xl">
            {{ messages.app.title }}
          </h1>
          <p class="mt-3 max-w-3xl text-sm text-slate-600 lg:text-base">
            {{ messages.app.subtitle }}
          </p>
        </div>

        <div class="rounded-3xl bg-slate-50 px-5 py-4 text-sm text-slate-600">
          <p class="font-semibold text-slate-800">{{ messages.layout.currentStage }}</p>
          <p class="mt-1 font-display text-lg font-semibold text-lagoon">{{ currentScreenName }}</p>
        </div>
      </div>
    </header>

    <main class="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
      <aside class="min-w-0">
        <FlowSidebar />
      </aside>

      <section class="min-w-0">
        <MockupContainer />
      </section>
    </main>
  </div>
</template>
