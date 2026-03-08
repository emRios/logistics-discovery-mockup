# Logistics Workflow Discovery Mockup --- Codex Generation Prompt

Generate the full runnable project directly **inside the existing
`mockup` folder**, using the **existing `.env` file** and the **existing
Supabase table** without changing its schema.

All text visible to the user must be centralized in a **single constants
file or localization file**.

------------------------------------------------------------------------

## ROLE

You are a **senior full‑stack engineer and software architect**.

Your task is to generate a **complete interactive mockup application for
a logistics workflow discovery tool**.

The system is **NOT a production system**.

It is a **mockup used to validate workflows, explore logistics
processes, and capture structured discovery findings from a client**.

The mockup must be:

-   deployable to **Vercel**
-   use **Supabase only for storing discovery data**
-   simple and modular
-   easy to modify

Do not ask questions unless absolutely necessary.

If something is ambiguous, make reasonable engineering decisions that
preserve:

-   simplicity
-   clarity
-   usability

Build the project as a **complete runnable scaffold**.

Do not introduce extra frameworks, UI libraries, or backend services
unless explicitly required.

------------------------------------------------------------------------

# IMPORTANT PROJECT CONSTRAINT

This project belongs to a workspace that already uses **BMAD** as a
management methodology.

This mockup **must NOT use BMAD concepts** in any way.

Do not generate:

-   product briefs
-   PRDs
-   BMAD templates
-   BMAD folders
-   BMAD documents
-   BMAD workflows
-   BMAD references in code or README
-   automation that converts discovery data into BMAD artifacts

This application must remain **strictly a standalone logistics discovery
mockup**.

------------------------------------------------------------------------

# PROJECT PURPOSE

The application simulates a **logistics system for a hardware
distribution company** with truck deliveries.

The client will navigate **mockup workflow screens** and record
**structured discovery findings**.

The goal is to capture operational knowledge through a **visual workflow
interface**.

Each screen must contain:

1.  A simulated UI representing the workflow stage
2.  A Discovery Panel to capture structured findings
3.  Navigation controls to move through the workflow

All discovery findings must be stored in **Supabase**.

------------------------------------------------------------------------

# CORE DISCOVERY OBJECTIVE

The mockup must capture structured discovery findings, not just user
stories.

Supported discovery entry types:

1.  User Story
2.  Pain Point
3.  Business Rule
4.  Exception
5.  Improvement
6.  Note

Each discovery entry must include:

-   current screen
-   discovery session
-   entry type
-   creation timestamp

------------------------------------------------------------------------

# TECH STACK

Frontend Framework\
Vue 3

Bundler\
Vite

Language\
TypeScript

Styling\
Tailwind CSS

State Management\
Pinia

Database\
Supabase PostgreSQL

Deployment\
Vercel

No backend server.

Supabase must be accessed **directly from the frontend**.

------------------------------------------------------------------------

# LANGUAGE REQUIREMENT

All user interface text must be **written in Spanish**.

Includes:

-   labels
-   buttons
-   navigation
-   validation messages
-   panel titles
-   table headers

However:

-   database column names must remain **English**
-   TypeScript variable names must remain **English**
-   code identifiers must remain **English**

Example:

Database column: `actor`\
UI label: **Actor**

Database column: `current_problem`\
UI label: **Problema actual**

------------------------------------------------------------------------

# DISCOVERY PANEL LABELS

Selector label:

**Tipo de hallazgo**

Options:

-   Historia de usuario
-   Dolor operativo
-   Regla de negocio
-   Excepción
-   Mejora
-   Nota

------------------------------------------------------------------------

# FORM FIELD LABELS

### Historia de usuario

Actor\
Acción\
Beneficio\
Criterios de aceptación\
Prioridad\
Notas

### Dolor operativo

Título\
Problema actual\
Cómo se realiza hoy\
Frecuencia\
Impacto\
Consecuencia\
Sistema actual\
Notas

### Regla de negocio

Título\
Regla de negocio\
Condición\
Resultado esperado\
Área responsable\
Notas

### Excepción

Título\
Caso excepcional\
Resolución actual\
Frecuencia\
Impacto\
Notas

### Mejora

Título\
Idea de mejora\
Beneficio esperado\
Impacto\
Área afectada\
Notas

### Nota

Título\
Nota\
Etiquetas

------------------------------------------------------------------------

# ENVIRONMENT SETUP

The project will be created inside:

    mockup/
       .env

Use this folder as the project root.

Environment variables must be read from:

    mockup/.env

Use Vite variables:

    VITE_SUPABASE_URL
    VITE_SUPABASE_ANON_KEY

Do not hardcode secrets.

Supabase URL:

    https://zmcdphrwvdwotxgfvtag.supabase.co

------------------------------------------------------------------------

# EXISTING SUPABASE TABLE

The table already exists and **must be used exactly as defined**.

Do not create migrations.

    discovery_entries

Schema already deployed:

    id uuid
    session_id text
    screen text
    entry_type text

    title text
    actor text
    action text
    benefit text
    acceptance_criteria text

    current_problem text
    current_process text
    consequence text
    current_tool text

    rule_description text
    condition text
    expected_result text
    owner_area text

    exception_case text
    current_resolution text

    improvement_idea text
    expected_benefit text
    affected_area text

    frequency text
    impact text
    priority text

    tags text
    notes text
    created_at timestamp

Forms must map **exactly to these columns**.

------------------------------------------------------------------------

# APPLICATION LAYOUT

Use a **12 column grid**.

LEFT SIDEBAR (2 columns)\
Process navigation

CENTER (7 columns)\
Mockup screen

RIGHT SIDEBAR (3 columns)\
Discovery Panel

------------------------------------------------------------------------

# WORKFLOW SCREENS

Implement 8 screens:

1.  Sales
2.  Payment Validation
3.  Orders Ready for Dispatch
4.  Logistics Planning
5.  Manual Truck Loading
6.  Automatic Truck Loading
7.  Delivery Route
8.  Delivery Execution

Screens should simulate realistic UI with mock data:

-   tables
-   filters
-   status badges
-   action buttons
-   summary cards

No real backend logic required.

------------------------------------------------------------------------

# SCREEN NAVIGATION

Users must be able to:

-   go to next screen
-   go to previous screen
-   jump to any screen

Navigation handled with **Pinia**.

------------------------------------------------------------------------

# DISCOVERY PANEL BEHAVIOR

The Discovery Panel must include:

-   entry type selector
-   dynamic form switching
-   validation
-   save button

After saving:

-   entry stored in Supabase
-   form reset
-   success message shown
-   entry added to recent list

------------------------------------------------------------------------

# SESSION MANAGEMENT

Generate a **session_id UUID**.

Behavior:

-   create on first load
-   store in localStorage
-   reuse until cleared

Each entry must store:

    session_id
    screen
    entry_type

------------------------------------------------------------------------

# PROJECT STRUCTURE

    mockup/

    package.json
    vite.config.ts
    tailwind.config.js
    tsconfig.json
    README.md

    src/

    main.ts
    App.vue

    components/
    FlowSidebar.vue
    MockupContainer.vue
    DiscoveryPanel.vue
    ScreenNavigator.vue
    RecentEntriesList.vue

    components/discovery/
    UserStoryForm.vue
    PainPointForm.vue
    BusinessRuleForm.vue
    ExceptionForm.vue
    ImprovementForm.vue
    NoteForm.vue

    screens/
    Sales.vue
    PaymentValidation.vue
    DispatchReady.vue
    LogisticsPlanning.vue
    TruckManual.vue
    TruckAuto.vue
    Route.vue
    Delivery.vue

    stores/
    flowStore.ts
    sessionStore.ts
    discoveryStore.ts

    services/
    supabaseClient.ts
    discoveryService.ts

    data/
    mockOrders.ts
    mockTrucks.ts
    mockRoutes.ts
    mockClients.ts

    types/
    models.ts
    discovery.ts

    utils/
    uuid.ts
    screenMeta.ts

    i18n/
    es.ts

------------------------------------------------------------------------

# STATE MANAGEMENT

Use Pinia stores:

flowStore\
sessionStore\
discoveryStore

------------------------------------------------------------------------

# VALIDATION

Implement minimal validation:

-   required fields
-   prevent empty saves
-   show friendly errors

------------------------------------------------------------------------

# README REQUIREMENTS

README must explain:

-   project purpose
-   installation
-   env configuration
-   running locally
-   deployment to Vercel
-   discovery panel behavior

Do not mention BMAD.

------------------------------------------------------------------------

# COMMANDS

    npm install
    npm run dev

------------------------------------------------------------------------

# DELIVERABLE

Generate:

-   full project scaffold
-   Vue components
-   Pinia stores
-   Supabase integration
-   mock data
-   dynamic discovery panel
-   README

Do not generate:

-   SQL migrations
-   BMAD artifacts
-   backend code

------------------------------------------------------------------------

# OUTPUT FORMAT

Return:

1.  architecture explanation
2.  repository structure
3.  key code files
4.  setup instructions
5.  discovery panel behavior
6.  Supabase integration notes
