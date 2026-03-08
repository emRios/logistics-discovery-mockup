# Mockup de descubrimiento logístico

Aplicación mockup en `Vue 3 + Vite + TypeScript + Tailwind + Pinia` para recorrer un flujo logístico de una distribuidora de hardware y capturar hallazgos estructurados en Supabase.

## Propósito

El proyecto simula ocho etapas operativas:

1. Ventas
2. Validación de pago
3. Pedidos listos para despacho
4. Planeación logística
5. Carga manual de camión
6. Carga automática de camión
7. Ruta de entrega
8. Ejecución de entrega

Cada pantalla combina:

- UI simulada con datos mock
- navegación del proceso
- panel de descubrimiento con formularios dinámicos

## Instalación

```bash
npm install
```

## Configuración de entorno

El proyecto lee las credenciales desde `.env` en la raíz del mockup.

Variables requeridas:

```env
VITE_SUPABASE_URL=https://zmcdphrwvdwotxgfvtag.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_anon
```

## Ejecución local

```bash
npm run dev
```

Vite levantará la aplicación en modo desarrollo y el frontend se conectará directamente a Supabase para leer y guardar hallazgos.

## Comportamiento del panel de descubrimiento

- Genera y reutiliza un `session_id` guardado en `localStorage`
- Asocia cada hallazgo con `session_id`, `screen`, `entry_type` y `created_at`
- Cambia de formulario según el tipo de hallazgo seleccionado
- Aplica validación mínima de campos obligatorios
- Guarda cada registro en la tabla `discovery_entries`
- Limpia el formulario después de un guardado exitoso
- Muestra una lista reciente con los últimos hallazgos de la sesión

## Supabase

- Cliente directo en frontend con `@supabase/supabase-js`
- Tabla utilizada: `discovery_entries`
- No se generan migraciones ni backend adicional
- Los formularios respetan las columnas ya existentes en Supabase

## Despliegue en Vercel

1. Importa este repositorio en Vercel.
2. Configura las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
3. Usa el comando de build por defecto:

```bash
npm run build
```

4. Publica como sitio estático de Vite.

## Estructura principal

```text
mockup/
├─ package.json
├─ vite.config.ts
├─ tailwind.config.js
├─ postcss.config.js
├─ tsconfig.json
├─ README.md
├─ .env
└─ src/
   ├─ App.vue
   ├─ main.ts
   ├─ style.css
   ├─ components/
   ├─ data/
   ├─ i18n/
   ├─ screens/
   ├─ services/
   ├─ stores/
   ├─ types/
   └─ utils/
```
