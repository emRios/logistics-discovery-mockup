<script setup lang="ts">
import { computed, ref } from 'vue';
import { mockClients } from '@/data/mockClients';
import { deliveryZoneLabels, getOrderVolumeM3, mockOrders } from '@/data/mockOrders';
import { truckTypeProfiles } from '@/data/mockTrucks';
import { messages } from '@/i18n/es';
import { useLoadPlannerStore } from '@/stores/loadPlannerStore';

type TruckTypeCode = (typeof truckTypeProfiles)[number]['code'];

const screen = {
  name: 'Carga manual de camión',
  headline: 'Carga manual sincronizada con rutas',
  description:
    'El operador selecciona pedidos, controla la capacidad del camión y define el orden de entrega antes de despachar.',
};

const loadPlannerStore = useLoadPlannerStore();
const clientsByCode = Object.fromEntries(mockClients.map((client) => [client.code, client]));
const orderByCode = Object.fromEntries(mockOrders.map((order) => [order.code, order]));
const reorderMode = ref(false);

const manualTruckCode = computed(() => loadPlannerStore.manualTruckCode);
const selectedTruckType = computed<TruckTypeCode>({
  get: () => loadPlannerStore.plansByTruck[manualTruckCode.value].truckType,
  set: (truckType) => loadPlannerStore.setTruckType(manualTruckCode.value, truckType),
});

const selectedTruckProfile = computed(
  () => truckTypeProfiles.find((truck) => truck.code === selectedTruckType.value) ?? truckTypeProfiles[0],
);

const availableOrders = computed(() =>
  [...mockOrders]
    .filter((order) => order.loadingMode === 'manual')
    .sort((left, right) => {
      if (left.urgent !== right.urgent) {
        return left.urgent ? -1 : 1;
      }

      const zoneComparison = left.deliveryZone.localeCompare(right.deliveryZone);
      if (zoneComparison !== 0) {
        return zoneComparison;
      }

      return left.code.localeCompare(right.code);
    }),
);

const assignedOrderCodes = computed(
  () => loadPlannerStore.plansByTruck[manualTruckCode.value]?.assignedOrderCodes ?? [],
);
const assignedOrders = computed(() =>
  assignedOrderCodes.value
    .map((orderCode) => orderByCode[orderCode])
    .filter((order): order is (typeof mockOrders)[number] => Boolean(order)),
);

const currentLoad = computed(() =>
  assignedOrders.value.reduce((sum, order) => sum + getOrderVolumeM3(order), 0),
);
const remainingCapacity = computed(() =>
  Number((selectedTruckProfile.value.capacityM3 - currentLoad.value).toFixed(1)),
);
const occupancyRatio = computed(() => {
  if (!selectedTruckProfile.value.capacityM3) {
    return 0;
  }

  return currentLoad.value / selectedTruckProfile.value.capacityM3;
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

function toggleOrder(orderCode: string) {
  loadPlannerStore.toggleAssignedOrder(manualTruckCode.value, orderCode);
}

function removeOrder(orderCode: string) {
  loadPlannerStore.removeAssignedOrder(manualTruckCode.value, orderCode);
}

function moveAssignedOrder(index: number, direction: 'up' | 'down') {
  loadPlannerStore.moveAssignedOrder(manualTruckCode.value, index, direction);
}

function toggleReorderMode() {
  reorderMode.value = !reorderMode.value;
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
        <p class="font-semibold text-slate-900">Camión activo</p>
        <p class="mt-1 font-display text-2xl font-semibold text-slate-900">{{ manualTruckCode }}</p>
        <p class="mt-1 text-xs text-slate-500">La ruta se actualiza automáticamente con la carga asignada.</p>
      </div>
    </div>

    <div class="grid gap-6 xl:grid-cols-2">
      <div class="panel-card space-y-4">
        <div>
          <p class="section-kicker">Pedidos disponibles para carga</p>
          <h4 class="panel-title mt-2">Selección manual de pedidos</h4>
        </div>

        <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white">
          <table class="data-table">
            <thead>
              <tr>
                <th class="w-16">Sel.</th>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Zona</th>
                <th>Volumen</th>
                <th>Urgente</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in availableOrders" :key="order.code" :class="order.urgent ? 'bg-rose-50/60' : ''">
                <td>
                  <input
                    :checked="assignedOrderCodes.includes(order.code)"
                    type="checkbox"
                    class="h-4 w-4 rounded border-slate-300 text-lagoon focus:ring-lagoon"
                    @change="toggleOrder(order.code)"
                  />
                </td>
                <td class="font-semibold text-slate-900">{{ order.code }}</td>
                <td>{{ getClientLabel(order.clientCode) }}</td>
                <td>{{ getDeliveryZoneLabel(order.deliveryZone) }}</td>
                <td>{{ getOrderVolumeM3(order).toFixed(1) }} m³</td>
                <td>
                  <span v-if="order.urgent" class="text-red-600 font-semibold">🔴 URGENTE</span>
                  <span v-else class="text-slate-500">No</span>
                </td>
              </tr>
              <tr v-if="!availableOrders.length">
                <td colspan="6" class="text-center text-slate-500">No hay pedidos disponibles para esta carga.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel-card space-y-5">
        <div>
          <p class="section-kicker">Configuración del camión</p>
          <h4 class="panel-title mt-2">Tipo, capacidad y ocupación</h4>
        </div>

        <div>
          <label class="input-label">Tipo de camión</label>
          <select v-model="selectedTruckType" class="select-input">
            <option v-for="truck in truckTypeProfiles" :key="truck.code" :value="truck.code">
              {{ truck.label }}
            </option>
          </select>
        </div>

        <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div class="rounded-2xl bg-slate-50 p-4">
            <p class="text-sm text-slate-500">Capacidad del camión</p>
            <p class="mt-2 font-display text-2xl font-semibold text-slate-900">
              {{ selectedTruckProfile.capacityM3 }} m³
            </p>
          </div>

          <div class="rounded-2xl bg-slate-50 p-4">
            <p class="text-sm text-slate-500">Carga actual</p>
            <p class="mt-2 font-display text-2xl font-semibold text-slate-900">
              {{ currentLoad.toFixed(1) }} m³
            </p>
          </div>

          <div class="rounded-2xl bg-slate-50 p-4">
            <p class="text-sm text-slate-500">Espacio restante</p>
            <p class="mt-2 font-display text-2xl font-semibold" :class="capacityExceeded ? 'text-rose-600' : 'text-slate-900'">
              {{ remainingCapacity.toFixed(1) }} m³
            </p>
          </div>
        </div>

        <div class="space-y-2">
          <div class="h-3 rounded-full bg-slate-100">
            <div
              class="h-3 rounded-full transition"
              :class="capacityBarClass"
              :style="{ width: `${Math.min(occupancyRatio * 100, 100)}%` }"
            />
          </div>
          <p class="text-xs text-slate-500">
            Ocupación actual: {{ Math.min(occupancyRatio * 100, 999).toFixed(0) }}%
          </p>
          <p v-if="capacityExceeded" class="text-red-600 font-semibold">⚠ Capacidad del camión excedida</p>
        </div>
      </div>
    </div>

    <div class="panel-card space-y-4">
      <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p class="section-kicker">Pedidos asignados al camión</p>
          <h4 class="panel-title mt-2">Carga confirmada por el operador</h4>
        </div>

        <button type="button" class="secondary-button" @click="toggleReorderMode">Reordenar carga</button>
      </div>

      <p v-if="reorderMode" class="text-sm text-slate-500">
        Usa las flechas para cambiar el orden de entrega y sincronizar la ruta.
      </p>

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
              <th class="w-48">Acciones</th>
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
                <div class="flex flex-wrap gap-2">
                  <button
                    v-if="reorderMode"
                    type="button"
                    class="secondary-button px-3 py-2"
                    :disabled="index === 0"
                    @click="moveAssignedOrder(index, 'up')"
                  >
                    Subir
                  </button>
                  <button
                    v-if="reorderMode"
                    type="button"
                    class="secondary-button px-3 py-2"
                    :disabled="index === assignedOrders.length - 1"
                    @click="moveAssignedOrder(index, 'down')"
                  >
                    Bajar
                  </button>
                  <button type="button" class="secondary-button px-3 py-2" @click="removeOrder(order.code)">
                    Quitar
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!assignedOrders.length">
              <td colspan="7" class="text-center text-slate-500">Selecciona pedidos para asignarlos al camión.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
