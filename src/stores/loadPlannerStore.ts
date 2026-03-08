import { defineStore } from 'pinia';
import { mockOrders } from '@/data/mockOrders';
import { mockRoutes } from '@/data/mockRoutes';
import { truckTypeProfiles } from '@/data/mockTrucks';

type TruckTypeCode = (typeof truckTypeProfiles)[number]['code'];
type OperatorOptionKey =
  | 'allowMixedZones'
  | 'prioritizeUrgent'
  | 'fillTruckToMax'
  | 'avoidDuplicateClients';

interface TruckPlan {
  truckType: TruckTypeCode;
  assignedOrderCodes: string[];
  routeStops: string[];
}

const orderByCode = Object.fromEntries(mockOrders.map((order) => [order.code, order]));

function getDefaultTruckType(truckCode: string): TruckTypeCode {
  return truckCode === 'TRK-03' || truckCode === 'TRK-04' ? 'truck_10t' : 'truck_5t';
}

function sortOrderCodes(orderCodes: string[]) {
  return [...orderCodes].sort((leftCode, rightCode) => {
    const left = orderByCode[leftCode];
    const right = orderByCode[rightCode];

    if (!left || !right) {
      return leftCode.localeCompare(rightCode);
    }

    if (left.urgent !== right.urgent) {
      return left.urgent ? -1 : 1;
    }

    const zoneComparison = left.deliveryZone.localeCompare(right.deliveryZone);
    if (zoneComparison !== 0) {
      return zoneComparison;
    }

    return left.code.localeCompare(right.code);
  });
}

function toRouteStops(orderCodes: string[]) {
  return orderCodes
    .map((orderCode) => orderByCode[orderCode]?.deliveryZone)
    .filter((zone): zone is string => Boolean(zone));
}

function dedupeOrderCodes(orderCodes: string[]) {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const orderCode of orderCodes) {
    if (!orderByCode[orderCode] || seen.has(orderCode)) {
      continue;
    }

    seen.add(orderCode);
    result.push(orderCode);
  }

  return result;
}

const initialTruckCodes = Array.from(new Set(mockRoutes.map((route) => route.truckCode)));

function createInitialPlans() {
  return Object.fromEntries(
    initialTruckCodes.map((truckCode) => {
      const assignedOrderCodes = sortOrderCodes(
        mockOrders.filter((order) => order.truckCode === truckCode).map((order) => order.code),
      );

      return [
        truckCode,
        {
          truckType: getDefaultTruckType(truckCode),
          assignedOrderCodes,
          routeStops: toRouteStops(assignedOrderCodes),
        } satisfies TruckPlan,
      ];
    }),
  ) as Record<string, TruckPlan>;
}

export const useLoadPlannerStore = defineStore('loadPlanner', {
  state: () => ({
    plansByTruck: createInitialPlans(),
    manualTruckCode: 'TRK-01',
    automaticTruckCode: 'TRK-03',
    selectedExplorerTruckCode: 'TRK-01',
    selectedRouteTruckCode: 'TRK-01',
    operatorOptions: {
      allowMixedZones: false,
      prioritizeUrgent: true,
      fillTruckToMax: true,
      avoidDuplicateClients: false,
    },
    lastSuggestionTimestamp: Date.now(),
  }),
  actions: {
    ensureTruckPlan(truckCode: string) {
      if (this.plansByTruck[truckCode]) {
        return;
      }

      this.plansByTruck[truckCode] = {
        truckType: getDefaultTruckType(truckCode),
        assignedOrderCodes: [],
        routeStops: [],
      };
    },
    syncRouteStops(truckCode: string) {
      this.ensureTruckPlan(truckCode);
      this.plansByTruck[truckCode].routeStops = toRouteStops(this.plansByTruck[truckCode].assignedOrderCodes);
    },
    setTruckType(truckCode: string, truckType: TruckTypeCode) {
      this.ensureTruckPlan(truckCode);
      this.plansByTruck[truckCode].truckType = truckType;
    },
    setAssignedOrderCodes(truckCode: string, orderCodes: string[]) {
      this.ensureTruckPlan(truckCode);
      const nextOrderCodes = dedupeOrderCodes(orderCodes);

      for (const currentTruckCode of Object.keys(this.plansByTruck)) {
        if (currentTruckCode === truckCode) {
          continue;
        }

        const filteredCodes = this.plansByTruck[currentTruckCode].assignedOrderCodes.filter(
          (currentCode) => !nextOrderCodes.includes(currentCode),
        );

        if (filteredCodes.length !== this.plansByTruck[currentTruckCode].assignedOrderCodes.length) {
          this.plansByTruck[currentTruckCode].assignedOrderCodes = filteredCodes;
          this.syncRouteStops(currentTruckCode);
        }
      }

      this.plansByTruck[truckCode].assignedOrderCodes = nextOrderCodes;
      this.syncRouteStops(truckCode);
      this.selectedRouteTruckCode = truckCode;
      this.selectedExplorerTruckCode = truckCode;
    },
    toggleAssignedOrder(truckCode: string, orderCode: string) {
      this.ensureTruckPlan(truckCode);
      const currentCodes = this.plansByTruck[truckCode].assignedOrderCodes;

      if (currentCodes.includes(orderCode)) {
        this.setAssignedOrderCodes(
          truckCode,
          currentCodes.filter((currentCode) => currentCode !== orderCode),
        );
        return;
      }

      this.setAssignedOrderCodes(truckCode, [...currentCodes, orderCode]);
    },
    addAssignedOrder(truckCode: string, orderCode: string) {
      this.ensureTruckPlan(truckCode);
      if (this.plansByTruck[truckCode].assignedOrderCodes.includes(orderCode)) {
        return;
      }

      this.setAssignedOrderCodes(truckCode, [...this.plansByTruck[truckCode].assignedOrderCodes, orderCode]);
    },
    removeAssignedOrder(truckCode: string, orderCode: string) {
      this.ensureTruckPlan(truckCode);
      this.setAssignedOrderCodes(
        truckCode,
        this.plansByTruck[truckCode].assignedOrderCodes.filter((currentCode) => currentCode !== orderCode),
      );
    },
    moveAssignedOrder(truckCode: string, index: number, direction: 'up' | 'down') {
      this.ensureTruckPlan(truckCode);
      const nextIndex = direction === 'up' ? index - 1 : index + 1;
      const currentCodes = [...this.plansByTruck[truckCode].assignedOrderCodes];

      if (index < 0 || nextIndex < 0 || index >= currentCodes.length || nextIndex >= currentCodes.length) {
        return;
      }

      const [movedCode] = currentCodes.splice(index, 1);
      currentCodes.splice(nextIndex, 0, movedCode);
      this.setAssignedOrderCodes(truckCode, currentCodes);
    },
    reorderTruckByZone(truckCode: string) {
      this.ensureTruckPlan(truckCode);
      this.setAssignedOrderCodes(truckCode, sortOrderCodes(this.plansByTruck[truckCode].assignedOrderCodes));
    },
    optimizeRouteByZone(truckCode: string) {
      this.ensureTruckPlan(truckCode);
      const optimizedCodes = [...this.plansByTruck[truckCode].assignedOrderCodes].sort((leftCode, rightCode) => {
        const left = orderByCode[leftCode];
        const right = orderByCode[rightCode];

        if (!left || !right) {
          return leftCode.localeCompare(rightCode);
        }

        return left.deliveryZone.localeCompare(right.deliveryZone);
      });

      this.setAssignedOrderCodes(truckCode, optimizedCodes);
    },
    setOperatorOption(optionKey: OperatorOptionKey, value: boolean) {
      this.operatorOptions[optionKey] = value;
      this.lastSuggestionTimestamp = Date.now();
    },
    markSuggestionRecomputed() {
      this.lastSuggestionTimestamp = Date.now();
    },
    selectExplorerTruck(truckCode: string) {
      this.selectedExplorerTruckCode = truckCode;
    },
    selectRouteTruck(truckCode: string) {
      this.selectedRouteTruckCode = truckCode;
    },
    preloadManualFromAutomatic() {
      this.ensureTruckPlan(this.manualTruckCode);
      this.ensureTruckPlan(this.automaticTruckCode);

      this.plansByTruck[this.manualTruckCode].truckType = this.plansByTruck[this.automaticTruckCode].truckType;
      this.setAssignedOrderCodes(
        this.manualTruckCode,
        [...this.plansByTruck[this.automaticTruckCode].assignedOrderCodes],
      );
    },
  },
});
