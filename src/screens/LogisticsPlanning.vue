<script setup lang="ts">
import { computed, ref } from 'vue';
import { mockRoutes } from '@/data/mockRoutes';
import { mockTrucks } from '@/data/mockTrucks';
import { messages } from '@/i18n/es';

const screen = messages.screens.logisticsPlanning;

const selectedRegion = ref('');
const selectedTruck = ref('');
const selectedOccupancy = ref('');

const trucksByCode = Object.fromEntries(mockTrucks.map((truck) => [truck.code, truck]));

const displayRoutes = computed(() =>
  mockRoutes.filter((route) => {
    const truck = trucksByCode[route.truckCode];
    if (!truck) {
      return false;
    }

    if (selectedRegion.value && route.regionKey !== selectedRegion.value) {
      return false;
    }

    if (selectedTruck.value && route.truckCode !== selectedTruck.value) {
      return false;
    }

    const occupancy = Math.round((truck.usedPallets / truck.capacityPallets) * 100);
    if (selectedOccupancy.value === 'high' && occupancy < 80) {
      return false;
    }

    if (selectedOccupancy.value === 'medium' && (occupancy < 50 || occupancy >= 80)) {
      return false;
    }

    if (selectedOccupancy.value === 'low' && occupancy >= 50) {
      return false;
    }

    return true;
  }),
);

const plannedRoutes = computed(() => displayRoutes.value.length);
const availableTrucks = computed(
  () => mockTrucks.filter((truck) => truck.status === 'available').length,
);
const criticalLoads = computed(
  () => displayRoutes.value.filter((route) => route.riskLevel === 'high').length,
);

function getRouteLabel(routeKey: string) {
  return messages.catalogs.routes[routeKey as keyof typeof messages.catalogs.routes] ?? routeKey;
}

function getTruckOccupancy(truckCode: string) {
  const truck = trucksByCode[truckCode];
  if (!truck) {
    return '0%';
  }

  return `${Math.round((truck.usedPallets / truck.capacityPallets) * 100)}%`;
}

function getDriverLabel(driverKey: string) {
  return messages.catalogs.executives[driverKey as keyof typeof messages.catalogs.executives] ?? driverKey;
}

function getStatusLabel(status: string) {
  return messages.statuses.route[status as keyof typeof messages.statuses.route] ?? status;
}

function getStatusClass(status: string) {
  return {
    planned: 'bg-sky-50 text-sky-700',
    boarding: 'bg-amber-50 text-amber-700',
    in_route: 'bg-emerald-50 text-emerald-700',
    alert: 'bg-rose-50 text-rose-700',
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
        <p class="summary-label">{{ screen.cards.plannedRoutes }}</p>
        <p class="summary-value">{{ plannedRoutes }}</p>
      </div>
      <div class="summary-card">
        <p class="summary-label">{{ screen.cards.availableTrucks }}</p>
        <p class="summary-value">{{ availableTrucks }}</p>
      </div>
      <div class="summary-card">
        <p class="summary-label">{{ screen.cards.criticalLoads }}</p>
        <p class="summary-value">{{ criticalLoads }}</p>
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
        <label class="input-label">{{ screen.filters.truck }}</label>
        <select v-model="selectedTruck" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option v-for="truck in mockTrucks" :key="truck.code" :value="truck.code">
            {{ truck.code }}
          </option>
        </select>
      </div>

      <div>
        <label class="input-label">{{ screen.filters.occupancy }}</label>
        <select v-model="selectedOccupancy" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option value="high">{{ messages.options.priority.high }}</option>
          <option value="medium">{{ messages.options.priority.medium }}</option>
          <option value="low">{{ messages.options.priority.low }}</option>
        </select>
      </div>
    </div>

    <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <table class="data-table">
        <thead>
          <tr>
            <th>{{ screen.tableHeaders.route }}</th>
            <th>{{ screen.tableHeaders.truck }}</th>
            <th>{{ screen.tableHeaders.driver }}</th>
            <th>{{ screen.tableHeaders.stops }}</th>
            <th>{{ screen.tableHeaders.capacity }}</th>
            <th>{{ screen.tableHeaders.status }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="route in displayRoutes" :key="route.code">
            <td class="font-semibold text-slate-900">{{ getRouteLabel(route.routeKey) }}</td>
            <td>{{ route.truckCode }}</td>
            <td>{{ getDriverLabel(route.driverKey) }}</td>
            <td>{{ route.stopCount }}</td>
            <td>{{ getTruckOccupancy(route.truckCode) }}</td>
            <td>
              <span class="inline-flex rounded-full px-3 py-1 text-xs font-semibold" :class="getStatusClass(route.status)">
                {{ getStatusLabel(route.status) }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
