
# Prompt para Codex – Ajuste del Mockup Logístico (Urgencia + Zona de Entrega)

You are working inside an existing Vue 3 + Vite + TypeScript logistics mockup project.

Your task is to extend the existing mockup with two new business attributes used in the real logistics system:

1. urgent (boolean)
2. delivery_zone (string)

These fields already exist conceptually in the real system and must now be reflected in the mockup UI and logic.

The project is a mockup only.
No backend changes are required.

Do NOT modify Supabase tables.
All UI text must remain in Spanish.
Do not change project structure.

Implement only the minimal modifications necessary.

---

BUSINESS REQUIREMENTS

1. Pedido urgente

Orders may be marked as urgent when created.

Urgent orders must:

- be visually highlighted
- appear first in automatic truck loading
- appear highlighted in delivery routes

Code field:

urgent: boolean

Default:

urgent: false

---

2. Zona de entrega

Orders must contain a delivery zone used for logistics grouping.

This value already exists in the real system.

It will be used to:

- group orders in planning
- assist automatic truck loading
- visually organize delivery routes

Code field:

delivery_zone: string

Example values:

Z1
Z2
Z3

The zone must appear in order tables and logistics screens.

---

STEP 1 — UPDATE SALES SCREEN

File likely:

src/screens/Sales.vue

Add two UI elements:

Delivery zone selector

Label:

Zona de entrega

Example UI:

Zona de entrega
[ Z1 ▼ ]

Example options:

Z1 Centro
Z2 Norte
Z3 Sur

Bind to order object:

delivery_zone

---

Urgent checkbox

Label:

Pedido urgente

Example:

[ ] Marcar como urgente

Bind to order object:

urgent

---

STEP 2 — UPDATE MOCK DATA

File:

src/data/mockOrders.ts

Add the fields:

urgent
delivery_zone

Example:

{
 id: "PED-101",
 client: "Ferretería Centro",
 delivery_zone: "Z1",
 volume: 2.1,
 deliveryType: "entrega_camion",
 urgent: true
}

Orders without urgency:

urgent: false

---

STEP 3 — UPDATE DISPATCH READY SCREEN

File likely:

src/screens/DispatchReady.vue

Add new columns:

Zona
Urgente

Example grid:

| Pedido | Cliente | Zona | Volumen | Urgente |
|-------|--------|------|--------|--------|
| PED-101 | Ferretería Centro | Z1 | 2.1 | 🔴 Sí |
| PED-102 | Electro Norte | Z2 | 1.8 | No |

Urgent orders must display:

🔴 Sí

---

STEP 4 — UPDATE AUTOMATIC TRUCK LOADING

File likely:

src/screens/TruckLoadingAutomatic.vue

The algorithm must now:

1. Group orders by delivery_zone
2. Sort urgent orders first
3. Then apply truck capacity logic

Example sorting:

orders.sort((a,b) => {

 if (a.delivery_zone !== b.delivery_zone)
   return a.delivery_zone.localeCompare(b.delivery_zone)

 if (a.urgent === b.urgent)
   return 0

 return a.urgent ? -1 : 1

})

Visually display:

🔴 PED-101 | Z1 | Ferretería Centro | 2.1 m³

---

STEP 5 — UPDATE DELIVERY ROUTE SCREEN

File likely:

src/screens/DeliveryRoute.vue

Show:

- delivery_zone
- urgent indicator

Example:

SECUENCIA DE ENTREGAS

1 🔴 Ferretería Centro (Z1)
2 Electro Norte (Z1)
3 Mega Constru (Z1)

---

STEP 6 — STYLING

Urgent indicator:

text-red-600 font-semibold

Example:

<span class="text-red-600 font-semibold">URGENTE</span>

Do not add new UI libraries.

Use Tailwind only.

---

STEP 7 — DO NOT MODIFY

Do NOT modify:

Supabase configuration
database schema
discovery entries
discovery panel logic
existing Pinia stores unrelated to orders

---

EXPECTED OUTPUT

Provide modifications for:

Sales.vue
mockOrders.ts
DispatchReady.vue
TruckLoadingAutomatic.vue
DeliveryRoute.vue

Changes must be minimal and consistent with the existing project architecture.
