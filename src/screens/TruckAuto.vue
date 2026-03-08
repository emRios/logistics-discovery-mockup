<script setup lang="ts">
import { computed, ref } from 'vue';
import { mockClients } from '@/data/mockClients';
import { deliveryZoneLabels, getOrderVolumeM3, mockOrders } from '@/data/mockOrders';
import { mockRoutes } from '@/data/mockRoutes';
import { truckTypeProfiles } from '@/data/mockTrucks';
import { messages } from '@/i18n/es';
import { useFlowStore } from '@/stores/flowStore';
import { useLoadPlannerStore } from '@/stores/loadPlannerStore';

type TruckTypeCode = (typeof truckTypeProfiles)[number]['code'];

const screen = {
  name: 'Carga automática de camión',
  headline: 'Sugerencia automática con ajuste operativo',
  description:
    'El sistema propone una carga por urgencia y zona, pero el operador puede recalcularla, aplicarla o convertirla en carga manual.',
};

const flowStore = useFlowStore();
const loadPlannerStore = useLoadPlannerStore();
const clientsByCode = Object.fromEntries(mockClients.map((client) => [client.code, client]));
const orderByCode = Object.fromEntries(mockOrders.map((order) => [order.code, order]));
const statusMessage = ref('Ajusta criterios y recalcula la sugerencia cuando lo necesites.');
const suggestionNonce = ref(0);

const automaticTruckCode = computed(() => loadPlannerStore.automaticTruckCode);
const selectedTruckType = computed<TruckTypeCode>({
  get: () => loadPlannerStore.plansByTruck[automaticTruckCode.value].truckType,
  set: (truckType) => loadPlannerStore.setTruckType(automaticTruckCode.value, truckType),
});
const selectedTruckProfile = computed(
  () => truckTypeProfiles.find((truck) => truck.code === selectedTruckType.value) ?? truckTypeProfiles[0],
);

function sortOrdersForDisplay(orders: (typeof mockOrders)[number][]) {
  return [...orders].sort((left, right) => {
    if (left.urgent !== right.urgent) {
      return left.urgent ? -1 : 1;
    }

    const zoneComparison = left.deliveryZone.localeCompare(right.deliveryZone);
    if (zoneComparison !== 0) {
      return zoneComparison;
    }

    const volumeComparison = getOrderVolumeM3(left) - getOrderVolumeM3(right);
    if (volumeComparison !== 0) {
      return volumeComparison;
    }

    return left.code.localeCompare(right.code);
  });
}

const availableOrders = computed(() =>
  sortOrdersForDisplay(mockOrders.filter((order) => order.loadingMode === 'automatic')),
);

const suggestedOrders = computed(() => {
  suggestionNonce.value;
  const { allowMixedZones, fillTruckToMax, avoidDuplicateClients } = loadPlannerStore.operatorOptions;

  let candidates = [...availableOrders.value];

  if (!allowMixedZones && candidates.length) {
    const primaryZone = candidates[0].deliveryZone;
    candidates = candidates.filter((order) => order.deliveryZone === primaryZone);
  }

  const selectedOrders: (typeof mockOrders)[number][] = [];
  const seenClients = new Set<string>();
  let usedCapacity = 0;

  for (const order of candidates) {
    const orderVolume = getOrderVolumeM3(order);
    if (avoidDuplicateClients && seenClients.has(order.clientCode)) {
      continue;
    }

    if (usedCapacity + orderVolume > selectedTruckProfile.value.capacityM3) {
      if (fillTruckToMax) {
        continue;
      }
      break;
    }

    selectedOrders.push(order);
    usedCapacity += orderVolume;
    seenClients.add(order.clientCode);
  }

  return selectedOrders;
});

const assignedOrderCodes = computed(
  () => loadPlannerStore.plansByTruck[automaticTruckCode.value]?.assignedOrderCodes ?? [],
);
const assignedOrders = computed(() =>
  assignedOrderCodes.value
    .map((orderCode) => orderByCode[orderCode])
    .filter((order): order is (typeof mockOrders)[number] => Boolean(order)),
);
const suggestedLoad = computed(() =>
  suggestedOrders.value.reduce((sum, order) => sum + getOrderVolumeM3(order), 0),
);
const assignedLoad = computed(() =>
  assignedOrders.value.reduce((sum, order) => sum + getOrderVolumeM3(order), 0),
);
const remainingCapacity = computed(() =>
  Number((selectedTruckProfile.value.capacityM3 - assignedLoad.value).toFixed(1)),
);
const occupancyRatio = computed(() => {
  if (!selectedTruckProfile.value.capacityM3) {
    return 0;
  }

  return assignedLoad.value / selectedTruckProfile.value.capacityM3;
});
const capacityExceeded = computed(() => occupancyRatio.value > 1);
const capacityBarClass = computed(() => {
  if (occupancyRatio.value < 0.7) {
    return 'bg-emerald-500';
  }

  if (occupancyRatio.value < 0.9) {
    return 'bg-amber-500';
  }

  return 'bg-rose-500';
});

const additionalAvailableOrders = computed(() =>
  availableOrders.value.filter((order) => !assignedOrderCodes.value.includes(order.code)),
);

const scheduledTrucks = computed(() =>
  mockRoutes.map((route) => {
    const plan = loadPlannerStore.plansByTruck[route.truckCode];
    const truckProfile =
      truckTypeProfiles.find((truck) => truck.code === plan?.truckType) ?? truckTypeProfiles[0];
    const orderCodes = plan?.assignedOrderCodes ?? [];
    const load = orderCodes.reduce((sum, orderCode) => {
      const order = orderByCode[orderCode];
      return order ? sum + getOrderVolumeM3(order) : sum;
    }, 0);

    return {
      truckCode: route.truckCode,
      routeLabel: getRouteLabel(route.routeKey),
      load,
      capacity: truckProfile.capacityM3,
    };
  }),
);

const selectedExplorerTruckCode = computed({
  get: () => loadPlannerStore.selectedExplorerTruckCode,
  set: (truckCode: string) => loadPlannerStore.selectExplorerTruck(truckCode),
});
const explorerOrders = computed(() => {
  const orderCodes = loadPlannerStore.plansByTruck[selectedExplorerTruckCode.value]?.assignedOrderCodes ?? [];

  return orderCodes
    .map((orderCode) => orderByCode[orderCode])
    .filter((order): order is (typeof mockOrders)[number] => Boolean(order));
});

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

function applySuggestion() {
  loadPlannerStore.setAssignedOrderCodes(
    automaticTruckCode.value,
    suggestedOrders.value.map((order) => order.code),
  );
  statusMessage.value = 'Sugerencia aplicada al camión automático.';
}

function recomputeSuggestion() {
  suggestionNonce.value += 1;
  loadPlannerStore.markSuggestionRecomputed();
  statusMessage.value = 'Sugerencia recalculada con los ajustes del operador.';
}

function updateOperatorOption(
  optionKey: 'allowMixedZones' | 'fillTruckToMax' | 'avoidDuplicateClients',
  value: boolean,
) {
  loadPlannerStore.setOperatorOption(optionKey, value);
  recomputeSuggestion();
}

function handleOperatorOptionChange(
  optionKey: 'allowMixedZones' | 'fillTruckToMax' | 'avoidDuplicateClients',
  event: Event,
) {
  updateOperatorOption(optionKey, (event.target as HTMLInputElement).checked);
}

function addAssignedOrder(orderCode: string) {
  loadPlannerStore.addAssignedOrder(automaticTruckCode.value, orderCode);
  statusMessage.value = 'Pedido agregado manualmente a la carga automática.';
}

function removeAssignedOrder(orderCode: string) {
  loadPlannerStore.removeAssignedOrder(automaticTruckCode.value, orderCode);
  statusMessage.value = 'Pedido removido de la carga automática.';
}

function convertToManual() {
  loadPlannerStore.preloadManualFromAutomatic();
  flowStore.jumpTo('truckManual');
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

      <div class="rounded-3xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600">
        <p class="font-semibold text-slate-900">Camión automático</p>
        <p class="mt-1 font-display text-2xl font-semibold text-slate-900">{{ automaticTruckCode }}</p>
        <p class="mt-2 text-xs text-slate-500">{{ statusMessage }}</p>
      </div>
    </div>

    <div class="panel-card space-y-5">
      <div class="grid gap-4 lg:grid-cols-[1.2fr_1fr_1fr_1fr]">
        <div>
          <label class="input-label">Tipo de camión</label>
          <select v-model="selectedTruckType" class="select-input">
            <option v-for="truck in truckTypeProfiles" :key="truck.code" :value="truck.code">
              {{ truck.label }}
            </option>
          </select>
        </div>

        <div class="rounded-2xl bg-slate-50 p-4">
          <p class="text-sm text-slate-500">Capacidad del camión</p>
          <p class="mt-2 font-display text-2xl font-semibold text-slate-900">
            {{ selectedTruckProfile.capacityM3 }} m³
          </p>
        </div>

        <div class="rounded-2xl bg-slate-50 p-4">
          <p class="text-sm text-slate-500">Carga sugerida</p>
          <p class="mt-2 font-display text-2xl font-semibold text-slate-900">
            {{ suggestedLoad.toFixed(1) }} m³
          </p>
        </div>

        <div class="rounded-2xl bg-slate-50 p-4">
          <p class="text-sm text-slate-500">Espacio restante</p>
          <p class="mt-2 font-display text-2xl font-semibold" :class="capacityExceeded ? 'text-rose-600' : 'text-slate-900'">
            {{ remainingCapacity.toFixed(1) }} m³
          </p>
        </div>
      </div>

      <div class="flex flex-wrap gap-3">
        <button type="button" class="primary-button" @click="applySuggestion">Aplicar sugerencia</button>
        <button type="button" class="secondary-button" @click="recomputeSuggestion">Recalcular sugerencia</button>
        <button type="button" class="secondary-button" @click="convertToManual">Convertir a carga manual</button>
      </div>

      <div class="space-y-2">
        <div class="h-3 rounded-full bg-slate-100">
          <div
            class="h-3 rounded-full transition"
            :class="capacityBarClass"
            :style="{ width: `${Math.min(occupancyRatio * 100, 100)}%` }"
          />
        </div>
        <p v-if="capacityExceeded" class="text-red-600 font-semibold">⚠ Capacidad del camión excedida</p>
      </div>
    </div>

    <div class="panel-card space-y-4">
      <div>
        <p class="section-kicker">Ajustes del operador</p>
        <h4 class="panel-title mt-2">Reglas de agrupación</h4>
      </div>

      <div class="grid gap-3 md:grid-cols-2">
        <label class="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
          <input
            :checked="loadPlannerStore.operatorOptions.allowMixedZones"
            type="checkbox"
            class="h-4 w-4 rounded border-slate-300 text-lagoon focus:ring-lagoon"
            @change="handleOperatorOptionChange('allowMixedZones', $event)"
          />
          <span>Permitir mezclar zonas</span>
        </label>
        <label class="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
          <input
            :checked="loadPlannerStore.operatorOptions.fillTruckToMax"
            type="checkbox"
            class="h-4 w-4 rounded border-slate-300 text-lagoon focus:ring-lagoon"
            @change="handleOperatorOptionChange('fillTruckToMax', $event)"
          />
          <span>Llenar camión al máximo</span>
        </label>
        <label class="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
          <input
            :checked="loadPlannerStore.operatorOptions.avoidDuplicateClients"
            type="checkbox"
            class="h-4 w-4 rounded border-slate-300 text-lagoon focus:ring-lagoon"
            @change="handleOperatorOptionChange('avoidDuplicateClients', $event)"
          />
          <span>Evitar clientes duplicados</span>
        </label>
      </div>
    </div>

    <div class="grid gap-6 xl:grid-cols-2">
      <div class="panel-card space-y-4">
        <div>
          <p class="section-kicker">Pedidos sugeridos por el sistema</p>
          <h4 class="panel-title mt-2">Sugerencia activa</h4>
        </div>

        <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white">
          <table class="data-table">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Zona</th>
                <th>Volumen</th>
                <th>Urgente</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in suggestedOrders" :key="order.code" :class="order.urgent ? 'bg-rose-50/60' : ''">
                <td class="font-semibold text-slate-900">{{ order.code }}</td>
                <td>{{ getClientLabel(order.clientCode) }}</td>
                <td>{{ getDeliveryZoneLabel(order.deliveryZone) }}</td>
                <td>{{ getOrderVolumeM3(order).toFixed(1) }} m³</td>
                <td>
                  <span v-if="order.urgent" class="text-red-600 font-semibold">🔴 URGENTE</span>
                  <span v-else class="text-slate-500">No</span>
                </td>
              </tr>
              <tr v-if="!suggestedOrders.length">
                <td colspan="5" class="text-center text-slate-500">No hay pedidos sugeridos con la configuración actual.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel-card space-y-4">
        <div>
          <p class="section-kicker">Pedidos disponibles</p>
          <h4 class="panel-title mt-2">Agregar al camión</h4>
        </div>

        <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white">
          <table class="data-table">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Zona</th>
                <th>Volumen</th>
                <th>Urgente</th>
                <th class="w-36">Acción</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="order in additionalAvailableOrders"
                :key="order.code"
                :class="order.urgent ? 'bg-rose-50/60' : ''"
              >
                <td class="font-semibold text-slate-900">{{ order.code }}</td>
                <td>{{ getClientLabel(order.clientCode) }}</td>
                <td>{{ getDeliveryZoneLabel(order.deliveryZone) }}</td>
                <td>{{ getOrderVolumeM3(order).toFixed(1) }} m³</td>
                <td>
                  <span v-if="order.urgent" class="text-red-600 font-semibold">🔴 URGENTE</span>
                  <span v-else class="text-slate-500">No</span>
                </td>
                <td>
                  <button type="button" class="secondary-button px-3 py-2" @click="addAssignedOrder(order.code)">
                    Agregar al camión
                  </button>
                </td>
              </tr>
              <tr v-if="!additionalAvailableOrders.length">
                <td colspan="6" class="text-center text-slate-500">No hay más pedidos disponibles para agregar.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="panel-card space-y-4">
      <div>
        <p class="section-kicker">Pedidos asignados al camión</p>
        <h4 class="panel-title mt-2">Carga aplicada</h4>
      </div>

      <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <table class="data-table">
          <thead>
            <tr>
              <th>Orden</th>
              <th>Pedido</th>
              <th>Cliente</th>
              <th>Zona</th>
              <th>Volumen</th>
              <th>Urgente</th>
              <th class="w-24">Acción</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(order, index) in assignedOrders" :key="order.code" :class="order.urgent ? 'bg-rose-50/60' : ''">
              <td class="font-semibold text-slate-900">{{ index + 1 }}</td>
              <td class="font-semibold text-slate-900">{{ order.code }}</td>
              <td>{{ getClientLabel(order.clientCode) }}</td>
              <td>{{ getDeliveryZoneLabel(order.deliveryZone) }}</td>
              <td>{{ getOrderVolumeM3(order).toFixed(1) }} m³</td>
              <td>
                <span v-if="order.urgent" class="text-red-600 font-semibold">🔴 URGENTE</span>
                <span v-else class="text-slate-500">No</span>
              </td>
              <td>
                <button type="button" class="secondary-button px-3 py-2" @click="removeAssignedOrder(order.code)">
                  Quitar
                </button>
              </td>
            </tr>
            <tr v-if="!assignedOrders.length">
              <td colspan="7" class="text-center text-slate-500">Aplica la sugerencia para cargar pedidos al camión.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="panel-card space-y-4">
      <div>
        <p class="section-kicker">Camiones programados</p>
        <h4 class="panel-title mt-2">Explorador de cargas</h4>
      </div>

      <div class="space-y-2">
        <button
          v-for="truck in scheduledTrucks"
          :key="truck.truckCode"
          type="button"
          class="flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition"
          :class="
            selectedExplorerTruckCode === truck.truckCode
              ? 'border-lagoon bg-lagoon/10 text-lagoon'
              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
          "
          @click="selectedExplorerTruckCode = truck.truckCode"
        >
          <span class="font-semibold">{{ truck.truckCode }} | {{ truck.routeLabel }}</span>
          <span class="text-sm">{{ truck.load.toFixed(1) }}m³ / {{ truck.capacity }}m³</span>
        </button>
      </div>

      <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <table class="data-table">
          <thead>
            <tr>
              <th>Pedido</th>
              <th>Cliente</th>
              <th>Zona</th>
              <th>Volumen</th>
              <th>Urgente</th>
              <th>Orden de entrega</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(order, index) in explorerOrders" :key="order.code" :class="order.urgent ? 'bg-rose-50/60' : ''">
              <td class="font-semibold text-slate-900">{{ order.code }}</td>
              <td>{{ getClientLabel(order.clientCode) }}</td>
              <td>{{ getDeliveryZoneLabel(order.deliveryZone) }}</td>
              <td>{{ getOrderVolumeM3(order).toFixed(1) }} m³</td>
              <td>
                <span v-if="order.urgent" class="text-red-600 font-semibold">🔴 URGENTE</span>
                <span v-else class="text-slate-500">No</span>
              </td>
              <td>{{ index + 1 }}</td>
            </tr>
            <tr v-if="!explorerOrders.length">
              <td colspan="6" class="text-center text-slate-500">El camión seleccionado todavía no tiene pedidos asignados.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
