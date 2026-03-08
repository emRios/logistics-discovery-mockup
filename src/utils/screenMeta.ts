export const screenSequence = [
  'sales',
  'paymentValidation',
  'dispatchReady',
  'logisticsPlanning',
  'truckManual',
  'truckAuto',
  'route',
  'delivery',
] as const;

export type ScreenKey = (typeof screenSequence)[number];

export const sessionStorageKey = 'logistics-discovery-session-id';

export const screenDbKeyMap: Record<ScreenKey, ScreenKey> = {
  sales: 'sales',
  paymentValidation: 'paymentValidation',
  dispatchReady: 'dispatchReady',
  logisticsPlanning: 'logisticsPlanning',
  truckManual: 'truckManual',
  truckAuto: 'truckAuto',
  route: 'route',
  delivery: 'delivery',
};
