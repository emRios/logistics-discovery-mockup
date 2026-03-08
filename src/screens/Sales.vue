<script setup lang="ts">
import { computed, ref } from 'vue';
import { mockClients } from '@/data/mockClients';
import { deliveryZoneOptions } from '@/data/mockOrders';
import { messages } from '@/i18n/es';
import { generateUuid } from '@/utils/uuid';

type ProductKey = keyof typeof messages.catalogs.products;
type DeliveryType = 'retiro_tienda' | 'entrega_camion';

interface OrderLine {
  id: string;
  productKey: ProductKey;
  quantity: number;
  price: number;
}

const screen = {
  name: 'Ventas',
  headline: 'Creación de pedido logístico',
  description:
    'Simulación de captura de cliente, zona, tipo de entrega y productos antes de liberar el pedido a logística.',
};

const productCatalog = [
  { key: 'taladro_industrial', price: 780 },
  { key: 'caja_tornillos', price: 125 },
  { key: 'cable_cobre', price: 620 },
  { key: 'kit_iluminacion', price: 340 },
  { key: 'tuberia_pvc', price: 285 },
  { key: 'tablero_control', price: 1450 },
] as const satisfies ReadonlyArray<{ key: ProductKey; price: number }>;

const currencyFormatter = new Intl.NumberFormat('es-GT', {
  style: 'currency',
  currency: 'GTQ',
  maximumFractionDigits: 2,
});

const clientsByCode = Object.fromEntries(mockClients.map((client) => [client.code, client]));

const selectedClientCode = ref(mockClients[0]?.code ?? '');
const selectedDeliveryZone = ref(deliveryZoneOptions[0]?.code ?? 'Z1');
const deliveryType = ref<DeliveryType>('entrega_camion');
const urgent = ref(false);
const orderLines = ref<OrderLine[]>([
  createOrderLine('taladro_industrial'),
  createOrderLine('caja_tornillos'),
]);
const orderStatus = ref<'draft' | 'confirmed'>('draft');
const lastActionMessage = ref('Pedido en edición.');

const orderTotal = computed(() =>
  orderLines.value.reduce((sum, line) => sum + line.quantity * line.price, 0),
);
const productCount = computed(() => orderLines.value.reduce((sum, line) => sum + line.quantity, 0));
const deliveryTypeLabel = computed(() =>
  deliveryType.value === 'entrega_camion' ? 'Entrega por camión' : 'Retiro en tienda',
);
const selectedClientLabel = computed(() => getClientLabel(selectedClientCode.value));

function createOrderLine(productKey: ProductKey): OrderLine {
  return {
    id: generateUuid(),
    productKey,
    quantity: 1,
    price: getDefaultPrice(productKey),
  };
}

function getDefaultPrice(productKey: ProductKey) {
  return productCatalog.find((product) => product.key === productKey)?.price ?? 0;
}

function getClientLabel(clientCode: string) {
  const client = clientsByCode[clientCode];
  if (!client) {
    return messages.layout.noData;
  }

  return messages.catalogs.clients[client.nameKey as keyof typeof messages.catalogs.clients];
}

function getProductLabel(productKey: ProductKey) {
  return messages.catalogs.products[productKey];
}

function addProduct() {
  orderLines.value.push(createOrderLine(productCatalog[0].key));
}

function removeProduct(lineId: string) {
  if (orderLines.value.length === 1) {
    return;
  }

  orderLines.value = orderLines.value.filter((line) => line.id !== lineId);
}

function updateProduct(lineId: string, productKey: string) {
  const line = orderLines.value.find((currentLine) => currentLine.id === lineId);
  if (!line) {
    return;
  }

  line.productKey = productKey as ProductKey;
  line.price = getDefaultPrice(line.productKey);
}

function handleProductChange(lineId: string, event: Event) {
  updateProduct(lineId, (event.target as HTMLSelectElement).value);
}

function updateQuantity(lineId: string, quantity: number) {
  const line = orderLines.value.find((currentLine) => currentLine.id === lineId);
  if (!line) {
    return;
  }

  line.quantity = Math.max(1, Math.round(quantity || 1));
}

function handleQuantityInput(lineId: string, event: Event) {
  updateQuantity(lineId, Number((event.target as HTMLInputElement).value));
}

function updatePrice(lineId: string, price: number) {
  const line = orderLines.value.find((currentLine) => currentLine.id === lineId);
  if (!line) {
    return;
  }

  line.price = Math.max(0, Number(price || 0));
}

function handlePriceInput(lineId: string, event: Event) {
  updatePrice(lineId, Number((event.target as HTMLInputElement).value));
}

function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

function getLineSubtotal(line: OrderLine) {
  return line.quantity * line.price;
}

function saveOrder() {
  orderStatus.value = 'draft';
  lastActionMessage.value = 'Pedido guardado como borrador logístico.';
}

function confirmOrder() {
  orderStatus.value = 'confirmed';
  lastActionMessage.value = 'Pedido confirmado y listo para pasar a preparación logística.';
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
        <p class="font-semibold text-slate-900">Estado del pedido</p>
        <p class="mt-1" :class="orderStatus === 'confirmed' ? 'text-emerald-600 font-semibold' : 'text-amber-600 font-semibold'">
          {{ orderStatus === 'confirmed' ? 'Confirmado' : 'Borrador' }}
        </p>
        <p class="mt-2 text-xs text-slate-500">{{ lastActionMessage }}</p>
      </div>
    </div>

    <div class="grid gap-4 md:grid-cols-3">
      <div class="summary-card">
        <p class="summary-label">Cliente seleccionado</p>
        <p class="summary-value text-xl">{{ selectedClientLabel }}</p>
      </div>
      <div class="summary-card">
        <p class="summary-label">Productos en el pedido</p>
        <p class="summary-value">{{ productCount }}</p>
      </div>
      <div class="summary-card">
        <p class="summary-label">Total del pedido</p>
        <p class="summary-value text-xl">{{ formatCurrency(orderTotal) }}</p>
      </div>
    </div>

    <div class="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      <div class="panel-card space-y-5">
        <div class="grid gap-4 md:grid-cols-2">
          <div>
            <label class="input-label">Cliente</label>
            <select v-model="selectedClientCode" class="select-input">
              <option v-for="client in mockClients" :key="client.code" :value="client.code">
                {{ getClientLabel(client.code) }}
              </option>
            </select>
          </div>

          <div>
            <label class="input-label">Zona de entrega</label>
            <select v-model="selectedDeliveryZone" class="select-input">
              <option v-for="zone in deliveryZoneOptions" :key="zone.code" :value="zone.code">
                {{ zone.label }}
              </option>
            </select>
          </div>
        </div>

        <div class="grid gap-4 md:grid-cols-[1.3fr_1fr]">
          <div>
            <label class="input-label">Tipo de entrega</label>
            <div class="grid gap-3 md:grid-cols-2">
              <button
                type="button"
                class="rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition"
                :class="
                  deliveryType === 'retiro_tienda'
                    ? 'border-lagoon bg-lagoon/10 text-lagoon'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                "
                @click="deliveryType = 'retiro_tienda'"
              >
                Retiro en tienda
              </button>
              <button
                type="button"
                class="rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition"
                :class="
                  deliveryType === 'entrega_camion'
                    ? 'border-lagoon bg-lagoon/10 text-lagoon'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                "
                @click="deliveryType = 'entrega_camion'"
              >
                Entrega por camión
              </button>
            </div>
          </div>

          <label class="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
            <input v-model="urgent" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-red-600 focus:ring-red-500" />
            <span>
              <span class="block font-semibold text-slate-900">Pedido urgente</span>
              <span class="text-slate-500">Marcar para priorización logística</span>
            </span>
          </label>
        </div>
      </div>

      <div class="panel-card space-y-4">
        <h4 class="panel-title">Resumen logístico</h4>
        <div class="rounded-2xl bg-slate-50 p-4">
          <p class="text-sm text-slate-500">Tipo de entrega</p>
          <p class="mt-1 font-semibold text-slate-900">{{ deliveryTypeLabel }}</p>
        </div>
        <div class="rounded-2xl bg-slate-50 p-4">
          <p class="text-sm text-slate-500">Zona de entrega</p>
          <p class="mt-1 font-semibold text-slate-900">
            {{ deliveryZoneOptions.find((zone) => zone.code === selectedDeliveryZone)?.label }}
          </p>
        </div>
        <div v-if="urgent" class="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3">
          <span class="text-red-600 font-semibold">🔴 URGENTE</span>
        </div>
      </div>
    </div>

    <div class="panel-card space-y-4">
      <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p class="section-kicker">Productos del pedido</p>
          <h4 class="panel-title mt-2">Detalle de productos</h4>
        </div>

        <button type="button" class="secondary-button" @click="addProduct">Agregar producto</button>
      </div>

      <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <table class="data-table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Cantidad</th>
              <th>Precio</th>
              <th>Subtotal</th>
              <th class="w-24">Acción</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="line in orderLines" :key="line.id">
              <td>
                <select :value="line.productKey" class="select-input py-2" @change="handleProductChange(line.id, $event)">
                  <option v-for="product in productCatalog" :key="product.key" :value="product.key">
                    {{ getProductLabel(product.key) }}
                  </option>
                </select>
              </td>
              <td class="w-32">
                <input
                  :value="line.quantity"
                  type="number"
                  min="1"
                  class="text-input py-2"
                  @input="handleQuantityInput(line.id, $event)"
                />
              </td>
              <td class="w-40">
                <input
                  :value="line.price"
                  type="number"
                  min="0"
                  step="0.01"
                  class="text-input py-2"
                  @input="handlePriceInput(line.id, $event)"
                />
              </td>
              <td class="font-semibold text-slate-900">{{ formatCurrency(getLineSubtotal(line)) }}</td>
              <td>
                <button
                  type="button"
                  class="text-sm font-semibold text-slate-500 transition hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                  :disabled="orderLines.length === 1"
                  @click="removeProduct(line.id)"
                >
                  Eliminar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="panel-card">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p class="section-kicker">Total del pedido</p>
          <p class="mt-2 font-display text-3xl font-semibold text-slate-900">{{ formatCurrency(orderTotal) }}</p>
        </div>

        <div class="flex flex-col gap-3 sm:flex-row">
          <button type="button" class="secondary-button" @click="saveOrder">Guardar pedido</button>
          <button type="button" class="primary-button" @click="confirmOrder">Confirmar pedido</button>
        </div>
      </div>
    </div>
  </section>
</template>
