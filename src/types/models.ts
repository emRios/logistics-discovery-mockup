export interface ClientAccount {
  code: string;
  nameKey: string;
  cityKey: string;
  segmentKey: string;
  executiveKey: string;
  channelKey: string;
  creditStatus: string;
}

export interface Order {
  code: string;
  clientCode: string;
  cityKey: string;
  deliveryZone: string;
  productKey: string;
  total: number;
  units: number;
  pallets: number;
  weightKg: number;
  salesStatus: string;
  paymentStatus: string;
  dispatchStatus: string;
  packingStatus: string;
  loadingMode: 'manual' | 'automatic';
  routeCode: string;
  truckCode: string;
  priority: string;
  windowKey: string;
  urgent: boolean;
  readinessScore: number;
  discrepancy: boolean;
  proofType: string;
  nextStepKey: string;
  manualCrew: number;
  progress: number;
  etaMinutes: number;
  autoLineKey: string;
  autoSequence: number;
  confirmationStatus: string;
  deliveryStatus: string;
  deliveryTime: string;
}

export interface Truck {
  code: string;
  driverKey: string;
  zoneKey: string;
  mode: 'manual' | 'automatic';
  status: string;
  capacityPallets: number;
  usedPallets: number;
  waveKey: string;
  shiftKey: string;
}

export interface RoutePlan {
  code: string;
  routeKey: string;
  regionKey: string;
  truckCode: string;
  driverKey: string;
  cityKeys: string[];
  stopCount: number;
  status: string;
  departureWindowKey: string;
  riskLevel: string;
  progress: number;
}
