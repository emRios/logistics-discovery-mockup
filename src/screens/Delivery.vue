<script setup lang="ts">
import { computed, ref } from 'vue';
import { mockClients } from '@/data/mockClients';
import { mockOrders } from '@/data/mockOrders';
import { mockRoutes } from '@/data/mockRoutes';
import { messages } from '@/i18n/es';

const screen = messages.screens.delivery;

const selectedRegion = ref('');
const selectedResult = ref('');
const selectedProof = ref('');

const clientsByCode = Object.fromEntries(mockClients.map((client) => [client.code, client]));
const routesByCode = Object.fromEntries(mockRoutes.map((route) => [route.code, route]));

const displayOrders = computed(() =>
  mockOrders.filter((order) => {
    const route = routesByCode[order.routeCode];
    if (!route) {
      return false;
    }

    if (selectedRegion.value && route.regionKey !== selectedRegion.value) {
      return false;
    }

    if (selectedResult.value && order.deliveryStatus !== selectedResult.value) {
      return false;
    }

    if (selectedProof.value && order.proofType !== selectedProof.value) {
      return false;
    }

    return ['scheduled', 'delivered', 'incident'].includes(order.deliveryStatus);
  }),
);

const completed = computed(
  () => displayOrders.value.filter((order) => order.deliveryStatus === 'delivered').length,
);

const withIncident = computed(
  () => displayOrders.value.filter((order) => order.deliveryStatus === 'incident').length,
);

const proofsPending = computed(
  () => displayOrders.value.filter((order) => order.deliveryStatus === 'scheduled').length,
);

function getClientLabel(clientCode: string) {
  const client = clientsByCode[clientCode];
  if (!client) {
    return messages.layout.noData;
  }

  return messages.catalogs.clients[client.nameKey as keyof typeof messages.catalogs.clients];
}

function getResultLabel(status: string) {
  return messages.statuses.delivery[status as keyof typeof messages.statuses.delivery] ?? status;
}

function getResultClass(status: string) {
  return {
    scheduled: 'bg-amber-50 text-amber-700',
    delivered: 'bg-emerald-50 text-emerald-700',
    incident: 'bg-rose-50 text-rose-700',
  }[status] ?? 'bg-slate-100 text-slate-700';
}

function getProofLabel(proofType: string) {
  return messages.catalogs.proofTypes[proofType as keyof typeof messages.catalogs.proofTypes] ?? proofType;
}

function getNextStepLabel(stepKey: string) {
  return messages.catalogs.nextSteps[stepKey as keyof typeof messages.catalogs.nextSteps] ?? stepKey;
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
        <p class="summary-label">{{ screen.cards.completed }}</p>
        <p class="summary-value">{{ completed }}</p>
      </div>
      <div class="summary-card">
        <p class="summary-label">{{ screen.cards.withIncident }}</p>
        <p class="summary-value">{{ withIncident }}</p>
      </div>
      <div class="summary-card">
        <p class="summary-label">{{ screen.cards.proofsPending }}</p>
        <p class="summary-value">{{ proofsPending }}</p>
      </div>
    </div>

    <div class="grid gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-3">
      <div>
        <label class="input-label">{{ screen.filters.region }}</label>
        <select v-model="selectedRegion" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option value="metropolitana">{{ messages.catalogs.regions.metropolitana }}</option>
          <option value="occidente">{{ messages.catalogs.regions.occidente }}</option>
          <option value="costa_sur">{{ messages.catalogs.regions.costa_sur }}</option>
        </select>
      </div>

      <div>
        <label class="input-label">{{ screen.filters.result }}</label>
        <select v-model="selectedResult" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option value="scheduled">{{ messages.statuses.delivery.scheduled }}</option>
          <option value="delivered">{{ messages.statuses.delivery.delivered }}</option>
          <option value="incident">{{ messages.statuses.delivery.incident }}</option>
        </select>
      </div>

      <div>
        <label class="input-label">{{ screen.filters.proof }}</label>
        <select v-model="selectedProof" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option value="bank_transfer">{{ messages.catalogs.proofTypes.bank_transfer }}</option>
          <option value="cash">{{ messages.catalogs.proofTypes.cash }}</option>
          <option value="credit">{{ messages.catalogs.proofTypes.credit }}</option>
        </select>
      </div>
    </div>

    <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <table class="data-table">
        <thead>
          <tr>
            <th>{{ screen.tableHeaders.order }}</th>
            <th>{{ screen.tableHeaders.client }}</th>
            <th>{{ screen.tableHeaders.time }}</th>
            <th>{{ screen.tableHeaders.result }}</th>
            <th>{{ screen.tableHeaders.proof }}</th>
            <th>{{ screen.tableHeaders.nextStep }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in displayOrders" :key="order.code">
            <td class="font-semibold text-slate-900">{{ order.code }}</td>
            <td>{{ getClientLabel(order.clientCode) }}</td>
            <td>{{ order.deliveryTime }}</td>
            <td>
              <span class="inline-flex rounded-full px-3 py-1 text-xs font-semibold" :class="getResultClass(order.deliveryStatus)">
                {{ getResultLabel(order.deliveryStatus) }}
              </span>
            </td>
            <td>{{ getProofLabel(order.proofType) }}</td>
            <td>{{ getNextStepLabel(order.nextStepKey) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
