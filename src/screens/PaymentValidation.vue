<script setup lang="ts">
import { computed, ref } from 'vue';
import { mockClients } from '@/data/mockClients';
import { mockOrders } from '@/data/mockOrders';
import { messages } from '@/i18n/es';

const screen = messages.screens.paymentValidation;

const selectedProof = ref('');
const selectedRisk = ref('');
const selectedChannel = ref('');

const currencyFormatter = new Intl.NumberFormat('es-GT', {
  style: 'currency',
  currency: 'GTQ',
  maximumFractionDigits: 0,
});

const clientsByCode = Object.fromEntries(mockClients.map((client) => [client.code, client]));

function getRiskLevel(orderCode: string) {
  const order = mockOrders.find((item) => item.code === orderCode);
  if (!order) {
    return 'low';
  }

  if (order.paymentStatus === 'hold' || order.discrepancy) {
    return 'high';
  }

  if (order.paymentStatus === 'pending_review') {
    return 'medium';
  }

  return 'low';
}

const displayOrders = computed(() =>
  mockOrders.filter((order) => {
    const client = clientsByCode[order.clientCode];
    if (!client) {
      return false;
    }

    if (selectedProof.value && order.proofType !== selectedProof.value) {
      return false;
    }

    if (selectedRisk.value && getRiskLevel(order.code) !== selectedRisk.value) {
      return false;
    }

    if (selectedChannel.value && client.channelKey !== selectedChannel.value) {
      return false;
    }

    return ['pending_review', 'validated', 'hold'].includes(order.paymentStatus);
  }),
);

const pendingValidations = computed(
  () => displayOrders.value.filter((order) => order.paymentStatus === 'pending_review').length,
);

const validatedToday = computed(
  () => displayOrders.value.filter((order) => order.paymentStatus === 'validated').length,
);

const blockedOrders = computed(
  () => displayOrders.value.filter((order) => order.paymentStatus === 'hold').length,
);

function getClientLabel(clientCode: string) {
  const client = clientsByCode[clientCode];
  if (!client) {
    return messages.layout.noData;
  }

  return messages.catalogs.clients[client.nameKey as keyof typeof messages.catalogs.clients];
}

function getStatusLabel(status: string) {
  return messages.statuses.payment[status as keyof typeof messages.statuses.payment] ?? status;
}

function getStatusClass(status: string) {
  return {
    pending_review: 'bg-amber-50 text-amber-700',
    validated: 'bg-emerald-50 text-emerald-700',
    hold: 'bg-rose-50 text-rose-700',
  }[status] ?? 'bg-slate-100 text-slate-700';
}

function getRiskLabel(risk: string) {
  return messages.statuses.risk[risk as keyof typeof messages.statuses.risk] ?? risk;
}

function getProofLabel(proofType: string) {
  return messages.catalogs.proofTypes[proofType as keyof typeof messages.catalogs.proofTypes] ?? proofType;
}

function getActionLabel(nextStepKey: string) {
  return messages.catalogs.nextSteps[nextStepKey as keyof typeof messages.catalogs.nextSteps] ?? nextStepKey;
}

function formatCurrency(value: number) {
  return currencyFormatter.format(value);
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
        <p class="summary-label">{{ screen.cards.pending }}</p>
        <p class="summary-value">{{ pendingValidations }}</p>
      </div>
      <div class="summary-card">
        <p class="summary-label">{{ screen.cards.validated }}</p>
        <p class="summary-value">{{ validatedToday }}</p>
      </div>
      <div class="summary-card">
        <p class="summary-label">{{ screen.cards.blocked }}</p>
        <p class="summary-value">{{ blockedOrders }}</p>
      </div>
    </div>

    <div class="grid gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-3">
      <div>
        <label class="input-label">{{ screen.filters.proof }}</label>
        <select v-model="selectedProof" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option value="bank_transfer">{{ messages.catalogs.proofTypes.bank_transfer }}</option>
          <option value="cash">{{ messages.catalogs.proofTypes.cash }}</option>
          <option value="credit">{{ messages.catalogs.proofTypes.credit }}</option>
        </select>
      </div>

      <div>
        <label class="input-label">{{ screen.filters.risk }}</label>
        <select v-model="selectedRisk" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option value="high">{{ getRiskLabel('high') }}</option>
          <option value="medium">{{ getRiskLabel('medium') }}</option>
          <option value="low">{{ getRiskLabel('low') }}</option>
        </select>
      </div>

      <div>
        <label class="input-label">{{ screen.filters.channel }}</label>
        <select v-model="selectedChannel" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option value="campo">{{ messages.catalogs.channels.campo }}</option>
          <option value="mayorista">{{ messages.catalogs.channels.mayorista }}</option>
          <option value="mostrador">{{ messages.catalogs.channels.mostrador }}</option>
        </select>
      </div>
    </div>

    <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <table class="data-table">
        <thead>
          <tr>
            <th>{{ screen.tableHeaders.order }}</th>
            <th>{{ screen.tableHeaders.client }}</th>
            <th>{{ screen.tableHeaders.amount }}</th>
            <th>{{ screen.tableHeaders.proof }}</th>
            <th>{{ screen.tableHeaders.status }}</th>
            <th>{{ screen.tableHeaders.action }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in displayOrders" :key="order.code">
            <td class="font-semibold text-slate-900">{{ order.code }}</td>
            <td>{{ getClientLabel(order.clientCode) }}</td>
            <td>{{ formatCurrency(order.total) }}</td>
            <td>
              <div class="space-y-1">
                <p>{{ getProofLabel(order.proofType) }}</p>
                <p class="text-xs text-slate-400">{{ getRiskLabel(getRiskLevel(order.code)) }}</p>
              </div>
            </td>
            <td>
              <span class="inline-flex rounded-full px-3 py-1 text-xs font-semibold" :class="getStatusClass(order.paymentStatus)">
                {{ getStatusLabel(order.paymentStatus) }}
              </span>
            </td>
            <td>{{ getActionLabel(order.nextStepKey) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
