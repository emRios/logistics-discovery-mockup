<script setup lang="ts">
import { computed, ref } from 'vue';
import { mockClients } from '@/data/mockClients';
import { deliveryZoneLabels, mockOrders } from '@/data/mockOrders';
import { messages } from '@/i18n/es';

const screen = messages.screens.dispatchReady;

const selectedWindow = ref('');
const selectedRoute = ref('');
const selectedMode = ref('');

const clientsByCode = Object.fromEntries(mockClients.map((client) => [client.code, client]));

const displayOrders = computed(() =>
  mockOrders.filter((order) => {
    if (selectedWindow.value && order.windowKey !== selectedWindow.value) {
      return false;
    }

    if (selectedRoute.value && order.routeCode !== selectedRoute.value) {
      return false;
    }

    if (selectedMode.value && order.loadingMode !== selectedMode.value) {
      return false;
    }

    return ['packing', 'ready_dispatch', 'blocked'].includes(order.packingStatus);
  }),
);

const readyToday = computed(
  () => displayOrders.value.filter((order) => order.packingStatus === 'ready_dispatch').length,
);

const inPacking = computed(
  () => displayOrders.value.filter((order) => order.packingStatus === 'packing').length,
);

const blockedOrders = computed(
  () => displayOrders.value.filter((order) => order.packingStatus === 'blocked').length,
);

function getClientLabel(clientCode: string) {
  const client = clientsByCode[clientCode];
  if (!client) {
    return messages.layout.noData;
  }

  return messages.catalogs.clients[client.nameKey as keyof typeof messages.catalogs.clients];
}

function getRouteLabel(routeCode: string) {
  const routeKeyMap = {
    'R-01': 'metropolitana_norte',
    'R-02': 'metropolitana_sur',
    'R-03': 'interurbana_occidente',
    'R-04': 'puerto_express',
  } as const;

  const routeKey = routeKeyMap[routeCode as keyof typeof routeKeyMap];
  return routeKey ? messages.catalogs.routes[routeKey] : routeCode;
}

function getWindowLabel(windowKey: string) {
  return messages.catalogs.windows[windowKey as keyof typeof messages.catalogs.windows] ?? windowKey;
}

function getModeLabel(mode: 'manual' | 'automatic') {
  return messages.options.loadingMode[mode];
}

function getDeliveryZoneLabel(zoneCode: string) {
  return deliveryZoneLabels[zoneCode as keyof typeof deliveryZoneLabels] ?? zoneCode;
}

function getStatusLabel(status: string) {
  return messages.statuses.dispatch[status as keyof typeof messages.statuses.dispatch] ?? status;
}

function getStatusClass(status: string) {
  return {
    packing: 'bg-amber-50 text-amber-700',
    ready_dispatch: 'bg-emerald-50 text-emerald-700',
    blocked: 'bg-rose-50 text-rose-700',
  }[status] ?? 'bg-slate-100 text-slate-700';
}
</script>

<template>
  <section class="space-y-6">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p class="section-kicker">{{ screen.name }}</p>
        <h3 class="mt-2 font-display text-2xl font-semibold text-slate-900">
          {{ screen.headline }}
        </h3>
        <p class="mt-2 max-w-3xl text-sm text-slate-600">{{ screen.description }}</p>
      </div>

      <div class="flex gap-3">
        <button type="button" class="secondary-button">{{ screen.actions.secondary }}</button>
        <button type="button" class="primary-button">{{ screen.actions.primary }}</button>
      </div>
    </div>

    <div class="grid gap-4 md:grid-cols-3">
      <div class="summary-card">
        <p class="summary-label">{{ screen.cards.readyToday }}</p>
        <p class="summary-value">{{ readyToday }}</p>
      </div>
      <div class="summary-card">
        <p class="summary-label">{{ screen.cards.inPacking }}</p>
        <p class="summary-value">{{ inPacking }}</p>
      </div>
      <div class="summary-card">
        <p class="summary-label">{{ screen.cards.blocked }}</p>
        <p class="summary-value">{{ blockedOrders }}</p>
      </div>
    </div>

    <div class="grid gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-3">
      <div>
        <label class="input-label">{{ screen.filters.window }}</label>
        <select v-model="selectedWindow" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option value="morning">{{ messages.catalogs.windows.morning }}</option>
          <option value="midday">{{ messages.catalogs.windows.midday }}</option>
          <option value="afternoon">{{ messages.catalogs.windows.afternoon }}</option>
        </select>
      </div>

      <div>
        <label class="input-label">{{ screen.filters.route }}</label>
        <select v-model="selectedRoute" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option value="R-01">{{ messages.catalogs.routes.metropolitana_norte }}</option>
          <option value="R-02">{{ messages.catalogs.routes.metropolitana_sur }}</option>
          <option value="R-03">{{ messages.catalogs.routes.interurbana_occidente }}</option>
          <option value="R-04">{{ messages.catalogs.routes.puerto_express }}</option>
        </select>
      </div>

      <div>
        <label class="input-label">{{ screen.filters.loadingMode }}</label>
        <select v-model="selectedMode" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option value="manual">{{ messages.options.loadingMode.manual }}</option>
          <option value="automatic">{{ messages.options.loadingMode.automatic }}</option>
        </select>
      </div>
    </div>

    <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <table class="data-table">
        <thead>
          <tr>
            <th>{{ screen.tableHeaders.order }}</th>
            <th>{{ screen.tableHeaders.client }}</th>
            <th>Zona</th>
            <th>{{ screen.tableHeaders.pallets }}</th>
            <th>{{ screen.tableHeaders.weight }}</th>
            <th>{{ screen.tableHeaders.window }}</th>
            <th>Urgente</th>
            <th>{{ screen.tableHeaders.status }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in displayOrders" :key="order.code" :class="order.urgent ? 'bg-rose-50/60' : ''">
            <td>
              <div class="space-y-1">
                <p class="font-semibold text-slate-900">{{ order.code }}</p>
                <p class="text-xs text-slate-400">{{ getRouteLabel(order.routeCode) }}</p>
              </div>
            </td>
            <td>{{ getClientLabel(order.clientCode) }}</td>
            <td>{{ getDeliveryZoneLabel(order.deliveryZone) }}</td>
            <td>{{ order.pallets }}</td>
            <td>{{ order.weightKg }} {{ messages.common.kilograms }}</td>
            <td>
              <div class="space-y-1">
                <p>{{ getWindowLabel(order.windowKey) }}</p>
                <p class="text-xs text-slate-400">{{ getModeLabel(order.loadingMode) }}</p>
              </div>
            </td>
            <td>
              <span :class="order.urgent ? 'text-red-600 font-semibold' : 'text-slate-500'">
                {{ order.urgent ? 'Sí' : 'No' }}
              </span>
            </td>
            <td>
              <span class="inline-flex rounded-full px-3 py-1 text-xs font-semibold" :class="getStatusClass(order.packingStatus)">
                {{ getStatusLabel(order.packingStatus) }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
