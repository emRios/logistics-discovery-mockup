# Prompt para Generar Mockup de Descubrimiento Logístico

You are a senior full-stack engineer and software architect.

Your task is to generate a complete interactive mockup application for a
logistics workflow discovery tool.

The system is NOT a production system. It is a mockup used to validate
workflows, explore logistics processes, and capture structured discovery
findings from a client.

The mockup must be deployable to Vercel and must use Supabase only for
storing discovery data.

The system must be simple, modular, easy to modify, and optimized for
rapid discovery sessions with a client.

Do not ask questions unless absolutely necessary. If something is
ambiguous, make reasonable engineering decisions that preserve
simplicity, clarity, and usability.

Build the project as a complete runnable scaffold.

------------------------------------------------------------------------

## IMPORTANTE

Este proyecto existe dentro de un workspace que utiliza BMAD para
gestión.

La aplicación generada **NO debe utilizar ningún concepto, archivo,
estructura o referencia a BMAD**.

No generar: - product briefs - PRD - carpetas BMAD - workflows BMAD -
plantillas BMAD - menciones a BMAD en README o código

Este proyecto es **solo una herramienta de discovery**.

------------------------------------------------------------------------

# PROPÓSITO DEL PROYECTO

La aplicación simula un sistema logístico para una empresa de
distribución ferretera con entregas por camión.

El cliente navegará las pantallas del mockup y registrará hallazgos del
proceso.

Cada pantalla contiene:

1.  UI simulada
2.  Panel de discovery
3.  Navegación entre pasos

Todos los hallazgos se almacenan en Supabase.

------------------------------------------------------------------------

# STACK TECNOLÓGICO

Frontend: Vue 3

Bundler: Vite

Lenguaje: TypeScript

Estilos: Tailwind CSS

State management: Pinia

Base de datos: Supabase PostgreSQL

Deployment: Vercel

No usar backend custom.

------------------------------------------------------------------------

# IDIOMA

La interfaz de usuario debe estar **completamente en español**.

Esto incluye:

-   labels
-   botones
-   validaciones
-   navegación
-   títulos

Sin embargo:

-   nombres de variables en inglés
-   nombres de columnas en inglés
-   código en inglés

------------------------------------------------------------------------

# TABLA DE SUPABASE EXISTENTE

No generar migraciones.

La tabla ya existe.

create table discovery_entries ( id uuid default gen_random_uuid()
primary key, session_id text not null, screen text not null, entry_type
text not null,

title text, actor text, action text, benefit text, acceptance_criteria
text,

current_problem text, current_process text, consequence text,
current_tool text,

rule_description text, condition text, expected_result text, owner_area
text,

exception_case text, current_resolution text,

improvement_idea text, expected_benefit text, affected_area text,

frequency text, impact text, priority text,

tags text, notes text,

created_at timestamp default now() );

La aplicación debe usar esta tabla exactamente.

------------------------------------------------------------------------

# LAYOUT

12 column grid

LEFT SIDEBAR 2 columnas

CENTER 7 columnas

RIGHT SIDEBAR 3 columnas

Panel izquierdo: Flujo del proceso

Centro: Pantalla simulada

Derecha: Discovery panel

------------------------------------------------------------------------

# PANTALLAS

Implementar 8 pantallas:

1 Ventas 2 Validación de pago 3 Pedidos listos para despacho 4
Planificación logística 5 Carga manual de camión 6 Carga automática de
camión 7 Ruta de entrega 8 Ejecución de entrega

Cada pantalla debe mostrar datos simulados.

------------------------------------------------------------------------

# DISCOVERY PANEL

Selector:

Tipo de hallazgo

Opciones:

Historia de usuario Dolor operativo Regla de negocio Excepción Mejora
Nota

El formulario debe cambiar dinámicamente según el tipo.

------------------------------------------------------------------------

# CAMPOS

Historia de usuario

Actor Acción Beneficio Criterios de aceptación Prioridad Notas

Dolor operativo

Título Problema actual Cómo se realiza hoy Frecuencia Impacto
Consecuencia Sistema actual Notas

Regla de negocio

Título Regla Condición Resultado esperado Área responsable Notas

Excepción

Título Caso excepcional Resolución actual Frecuencia Impacto Notas

Mejora

Título Idea de mejora Beneficio esperado Impacto Área afectada Notas

Nota

Título Nota Etiquetas

------------------------------------------------------------------------

# SESSION MANAGEMENT

Generar session_id UUID.

Guardar en localStorage.

Cada registro debe incluir:

session_id screen entry_type

------------------------------------------------------------------------

# PROJECT STRUCTURE

src/

components FlowSidebar.vue MockupContainer.vue DiscoveryPanel.vue
ScreenNavigator.vue

components/discovery

UserStoryForm.vue PainPointForm.vue BusinessRuleForm.vue
ExceptionForm.vue ImprovementForm.vue NoteForm.vue

screens

Sales.vue PaymentValidation.vue DispatchReady.vue LogisticsPlanning.vue
TruckManual.vue TruckAuto.vue Route.vue Delivery.vue

stores

flowStore.ts sessionStore.ts discoveryStore.ts

services

supabaseClient.ts discoveryService.ts

data

mockOrders.ts mockTrucks.ts mockRoutes.ts mockClients.ts

types

models.ts

------------------------------------------------------------------------

# SUPABASE CLIENT

Variables desde .env

VITE_SUPABASE_URL VITE_SUPABASE_ANON_KEY

------------------------------------------------------------------------

# ESTILOS

Usar Tailwind.

UI estilo sistema empresarial.

-   tablas
-   badges
-   cards
-   spacing consistente

------------------------------------------------------------------------

# README

Debe explicar:

instalación configuración env ejecución local deploy en Vercel

------------------------------------------------------------------------

# COMANDOS

npm install npm run dev

------------------------------------------------------------------------

# OUTPUT

Retornar:

Arquitectura Estructura repo Archivos clave Instrucciones setup
