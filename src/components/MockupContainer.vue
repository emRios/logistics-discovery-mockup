<script setup lang="ts">
import { computed, ref, type Component } from 'vue';
import DiscoveryPanel from '@/components/DiscoveryPanel.vue';
import Delivery from '@/screens/Delivery.vue';
import DispatchReady from '@/screens/DispatchReady.vue';
import LogisticsPlanning from '@/screens/LogisticsPlanning.vue';
import PaymentValidation from '@/screens/PaymentValidation.vue';
import Route from '@/screens/Route.vue';
import Sales from '@/screens/Sales.vue';
import TruckAuto from '@/screens/TruckAuto.vue';
import TruckManual from '@/screens/TruckManual.vue';
import { messages } from '@/i18n/es';
import { useFlowStore } from '@/stores/flowStore';
import ScreenNavigator from './ScreenNavigator.vue';

const flowStore = useFlowStore();

const screenComponents: Record<string, Component> = {
  sales: Sales,
  paymentValidation: PaymentValidation,
  dispatchReady: DispatchReady,
  logisticsPlanning: LogisticsPlanning,
  truckManual: TruckManual,
  truckAuto: TruckAuto,
  route: Route,
  delivery: Delivery,
};

const currentComponent = computed(() => screenComponents[flowStore.currentScreenKey]);
const currentScreen = computed(() => messages.screens[flowStore.currentScreenKey]);
const activeTab = ref<'operational' | 'discovery'>('operational');
const tabs = computed(() => [
  { key: 'operational' as const, label: currentScreen.value.name },
  { key: 'discovery' as const, label: messages.layout.discoveryTitle },
]);
</script>

<template>
  <div class="space-y-6">
    <div class="panel-card space-y-6">
      <div
        class="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-5 lg:flex-row lg:items-center lg:justify-between"
      >
        <div>
          <p class="section-kicker">{{ messages.layout.mockupTitle }}</p>
          <h2 class="mt-2 font-display text-2xl font-semibold text-slate-900">
            {{ currentScreen.name }}
          </h2>
          <p class="mt-2 max-w-3xl text-sm text-slate-600">{{ currentScreen.description }}</p>
        </div>

        <div class="rounded-2xl bg-white px-4 py-3 text-sm text-slate-600">
          <p class="font-semibold text-slate-800">{{ messages.layout.currentStage }}</p>
          <p class="mt-1">
            {{ flowStore.currentPosition }} {{ messages.layout.stageOf }} {{ flowStore.totalScreens }}
          </p>
        </div>
      </div>

      <div class="flex flex-wrap gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-2">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          class="rounded-2xl px-4 py-3 text-sm font-semibold transition"
          :class="
            activeTab === tab.key
              ? 'bg-lagoon text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-100'
          "
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div v-if="activeTab === 'operational'" class="space-y-6">
      <component :is="currentComponent" />
      <ScreenNavigator />
    </div>

    <div v-else class="panel-card">
      <DiscoveryPanel />
    </div>
  </div>
</template>
