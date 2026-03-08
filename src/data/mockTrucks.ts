import type { Truck } from '@/types/models';

export const truckTypeProfiles = [
  {
    code: 'truck_3t',
    label: 'Camión 3 toneladas',
    capacityM3: 9,
  },
  {
    code: 'truck_5t',
    label: 'Camión 5 toneladas',
    capacityM3: 15,
  },
  {
    code: 'truck_10t',
    label: 'Camión 10 toneladas',
    capacityM3: 28,
  },
] as const;

export const mockTrucks: Truck[] = [
  {
    code: 'TRK-01',
    driverKey: 'ana_reyes',
    zoneKey: 'zona_a',
    mode: 'manual',
    status: 'manual_loading',
    capacityPallets: 20,
    usedPallets: 14,
    waveKey: 'wave_am',
    shiftKey: 'first',
  },
  {
    code: 'TRK-02',
    driverKey: 'diego_mora',
    zoneKey: 'zona_b',
    mode: 'manual',
    status: 'available',
    capacityPallets: 18,
    usedPallets: 8,
    waveKey: 'wave_am',
    shiftKey: 'first',
  },
  {
    code: 'TRK-03',
    driverKey: 'luisa_perez',
    zoneKey: 'zona_automatizada',
    mode: 'automatic',
    status: 'auto_loading',
    capacityPallets: 26,
    usedPallets: 22,
    waveKey: 'wave_pm',
    shiftKey: 'second',
  },
  {
    code: 'TRK-04',
    driverKey: 'diego_mora',
    zoneKey: 'zona_automatizada',
    mode: 'automatic',
    status: 'dispatched',
    capacityPallets: 24,
    usedPallets: 24,
    waveKey: 'wave_pm',
    shiftKey: 'second',
  },
];
