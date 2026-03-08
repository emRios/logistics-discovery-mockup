<script setup lang="ts">
import { computed } from 'vue';
import { mockClients } from '@/data/mockClients';
import { deliveryZoneLabels, mockOrders } from '@/data/mockOrders';
import { mockRoutes } from '@/data/mockRoutes';
import { messages } from '@/i18n/es';
import { useLoadPlannerStore } from '@/stores/loadPlannerStore';

const screen = {
  name: 'Ruta de entrega',
  headline: 'Ruta sincronizada con la carga del camión',
  description:
    'Cada cambio en los pedidos asignados actualiza la secuencia de entrega y permite ajustar el orden antes de salir a ruta.',
};

const loadPlannerStore = useLoadPlannerStore();
const clientsByCode = Object.fromEntries(mockClients.map((client) => [client.code, client]));
const orderByCode = Object.fromEntries(mockOrders.map((order) => [order.code, order]));
const routeByTruckCode = Object.fromEntries(mockRoutes.map((route) => [route.truckCode, route]));

const scheduledTrucks = computed(() =>
  mockRoutes.map((route) => ({
    truckCode: route.truckCode,
    routeKey: route.routeKey,
  })),
);

const selectedTruckCode = computed({
  get: () => loadPlannerStore.selectedRouteTruckCode,
  set: (truckCode: string) => loadPlannerStore.selectRouteTruck(truckCode),
});

const selectedRoute = computed(() => routeByTruckCode[selectedTruckCode.value]);
const assignedOrderCodes = computed(
  () => loadPlannerStore.plansByTruck[selectedTruckCode.value]?.assignedOrderCodes ?? [],
);
const routeOrders = computed(() =>
  assignedOrderCodes.value
    .map((orderCode) => orderByCode[orderCode])
    .filter((order): order is (typeof mockOrders)[number] => Boolean(order)),
);
const routeStops = computed(
  () => loadPlannerStore.plansByTruck[selectedTruckCode.value]?.routeStops ?? [],
);

function getClientLabel(clientCode: string) {
  const client = clientsByCode[clientCode];
  if (!client) {
    return messages.layout.noData;
  }

  return messages.catalogs.clients[client.nameKey as keyof typeof messages.catalogs.clients];
}

function getDeliveryZoneLabel(zoneCode: string) {
  return deliveryZoneLabels[zoneCode as keyof typeof deliveryZoneLabels] ?? zoneCode;
}

function getRouteLabel(routeKey: string) {
  return messages.catalogs.routes[routeKey as keyof typeof messages.catalogs.routes] ?? routeKey;
}

function moveStop(index: number, direction: 'up' | 'down') {
  loadPlannerStore.moveAssignedOrder(selectedTruckCode.value, index, direction);
}

function optimizeRoute() {
  loadPlannerStore.optimizeRouteByZone(selectedTruckCode.value);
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

      <button type="button" class="primary-button" @click="optimizeRoute">Optimizar ruta</button>
    </div>

    <div class="grid gap-4 md:grid-cols-3">
      <div class="summary-card">
        <p class="summary-label">Camión</p>
        <p class="summary-value">{{ selectedTruckCode }}</p>
      </div>
      <div class="summary-card">
        <p class="summary-label">Ruta</p>
        <p class="summary-value text-xl">
          {{ selectedRoute ? getRouteLabel(selectedRoute.routeKey) : messages.layout.noData }}
        </p>
      </div>
      <div class="summary-card">
        <p class="summary-label">Lista de entregas</p>
        <p class="summary-value">{{ routeOrders.length }}</p>
      </div>
    </div>

    <div class="panel-card space-y-4">
      <div>
        <label class="input-label">Camión</label>
        <select v-model="selectedTruckCode" class="select-input">
          <option v-for="truck in scheduledTrucks" :key="truck.truckCode" :value="truck.truckCode">
            {{ truck.truckCode }} · {{ getRouteLabel(truck.routeKey) }}
          </option>
        </select>
      </div>

      <div>
        <p class="input-label">Lista de entregas</p>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="(stop, index) in routeStops"
            :key="`${selectedTruckCode}-${index}-${stop}`"
            class="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
          >
            {{ index + 1 }}. {{ getDeliveryZoneLabel(stop) }}
          </span>
          <span v-if="!routeStops.length" class="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-500">
            Sin entregas programadas
          </span>
        </div>
      </div>
    </div>

    <div class="panel-card space-y-4">
      <div>
        <p class="section-kicker">Secuencia de entrega</p>
        <h4 class="panel-title mt-2">Paradas del camión</h4>
      </div>

      <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <table class="data-table">
          <thead>
            <tr>
              <th>Orden</th>
              <th>Pedido</th>
              <th>Cliente</th>
              <th>Zona</th>
              <th>Urgente</th>
              <th class="w-40">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(order, index) in routeOrders" :key="order.code" :class="order.urgent ? 'bg-rose-50/60' : ''">
              <td class="font-semibold text-slate-900">{{ index + 1 }}</td>
              <td class="font-semibold text-slate-900">{{ order.code }}</td>
              <td>{{ getClientLabel(order.clientCode) }}</td>
              <td>{{ getDeliveryZoneLabel(order.deliveryZone) }}</td>
              <td>
                <span v-if="order.urgent" class="text-red-600 font-semibold">🔴 URGENTE</span>
                <span v-else class="text-slate-500">No</span>
              </td>
              <td>
                <div class="flex flex-wrap gap-2">
                  <button
                    type="button"
                    class="secondary-button px-3 py-2"
                    :disabled="index === 0"
                    @click="moveStop(index, 'up')"
                  >
                    Subir
                  </button>
                  <button
                    type="button"
                    class="secondary-button px-3 py-2"
                    :disabled="index === routeOrders.length - 1"
                    @click="moveStop(index, 'down')"
                  >
                    Bajar
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!routeOrders.length">
              <td colspan="6" class="text-center text-slate-500">Este camión no tiene entregas asignadas.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
