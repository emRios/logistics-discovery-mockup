<script setup lang="ts">
import { computed } from 'vue';
import { messages } from '@/i18n/es';
import { useDiscoveryStore } from '@/stores/discoveryStore';
import type { DiscoveryEntryType } from '@/types/discovery';

const discoveryStore = useDiscoveryStore();

const formatter = new Intl.DateTimeFormat('es-GT', {
  dateStyle: 'short',
  timeStyle: 'short',
});

const entryTypeLabels: Record<DiscoveryEntryType, string> = {
  note: 'Observación',
  business_rule: 'Regla de negocio',
  exception: 'Excepción',
  improvement: 'Mejora',
  pain_point: 'Riesgo',
  user_story: 'Duda',
};

const entries = computed(() => discoveryStore.recentEntries);

function formatTimestamp(value: string) {
  return formatter.format(new Date(value));
}

function getEntryTitle(title: string | null, notes: string | null) {
  return title ?? notes ?? messages.layout.noData;
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between">
      <h3 class="panel-title">{{ messages.layout.recentEntries }}</h3>
      <span class="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
        {{ entries.length }} {{ messages.common.rows }}
      </span>
    </div>

    <div v-if="discoveryStore.isLoadingRecent" class="rounded-2xl bg-slate-50 px-4 py-5 text-sm text-slate-500">
      {{ messages.discovery.loadingRecent }}
    </div>

    <div
      v-else-if="!entries.length"
      class="rounded-2xl bg-slate-50 px-4 py-5 text-sm text-slate-500"
    >
      {{ messages.discovery.recentEmpty }}
    </div>

    <div v-else class="space-y-3">
      <article
        v-for="entry in entries"
        :key="entry.id ?? entry.created_at"
        class="rounded-2xl border border-slate-200 bg-slate-50/80 p-4"
      >
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="font-semibold text-slate-800">
              {{ getEntryTitle(entry.title ?? null, entry.notes ?? null) }}
            </p>
            <p class="mt-1 text-sm text-slate-500">
              {{ entryTypeLabels[entry.entry_type] }} |
              {{ messages.screens[entry.screen].name }}
            </p>
          </div>
          <p class="text-xs font-medium text-slate-400">
            {{ formatTimestamp(entry.created_at) }}
          </p>
        </div>
      </article>
    </div>
  </div>
</template>
