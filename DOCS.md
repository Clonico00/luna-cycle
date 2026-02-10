# Luna Cycle — Documentación Técnica

> Documentación auto-generada con **TypeDoc** + **TSDoc**. Ejecuta `pnpm docs` para regenerar.

---

## Índice

- [Visión general](#visión-general)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Justificación de arquitectura](#justificación-de-arquitectura)
- [Módulos y ficheros](#módulos-y-ficheros)
- [Componentes](#componentes)
- [Hooks y Context](#hooks-y-context)
- [Lógica de negocio](#lógica-de-negocio)
- [Tipos](#tipos)
- [Base de datos (Supabase)](#base-de-datos-supabase)
- [Testing](#testing)
- [Scripts disponibles](#scripts-disponibles)
- [Documentación API generada](#documentación-api-generada)

---

## Visión general

**Luna Cycle** es una PWA de seguimiento del ciclo menstrual que usa la metáfora
de las fases lunares. Stack: **Next.js 16** (App Router + React Compiler) +
**Supabase** (auth + PostgreSQL) + **Tailwind CSS v4** + **Framer Motion**.

Idioma de la UI: **Español**.

---

## Estructura del proyecto

```
src/
├── __tests__/           # Tests unitarios (Vitest + Testing Library)
│   ├── setup.ts         # Setup global (jest-dom matchers)
│   ├── constants.test.ts
│   ├── cycle-engine.test.ts
│   └── PhaseCard.test.tsx
├── app/                 # Next.js App Router pages
│   ├── layout.tsx       # Root layout (HTML, UserProvider, BottomNav)
│   ├── page.tsx         # Home — orbe lunar + predicciones
│   ├── globals.css      # Design system (Tailwind @theme + animaciones)
│   ├── auth/
│   │   ├── callback/route.ts  # OAuth callback (magic link)
│   │   └── login/page.tsx     # Login con magic link
│   ├── calendar/page.tsx      # Calendario mensual
│   ├── insights/page.tsx      # Tips de comida/ejercicio por fase
│   ├── log/page.tsx           # Registro diario de síntomas
│   ├── onboarding/page.tsx    # Wizard de onboarding (4 pasos)
│   └── settings/page.tsx      # Configuración de perfil
├── components/          # Componentes React reutilizables
│   ├── BottomNav.tsx    # Navegación fija inferior
│   ├── CycleCalendar.tsx# Calendario con overlay de fases
│   ├── MoonOrb.tsx      # Orbe lunar animado (hero visual)
│   ├── PhaseCard.tsx    # Tarjeta de fase (full y compact)
│   ├── PhaseRing.tsx    # Anillo SVG donut de fases
│   └── SymptomLogger.tsx# Formulario multi-sección de registro
├── context/
│   └── UserContext.tsx   # Auth + perfil global (React Context)
├── hooks/
│   └── useDayLog.ts     # CRUD de día logs con Supabase
├── lib/
│   ├── constants.ts     # Configuración estática de fases
│   ├── cycle-engine.ts  # Motor de cálculo de ciclos (funciones puras)
│   └── supabase/
│       ├── client.ts    # Cliente Supabase para browser
│       └── server.ts    # Cliente Supabase para server
└── types/
    └── index.ts         # Todas las interfaces y types
```

---

## Justificación de arquitectura

### ¿Por qué esta estructura?

| Decisión | Razón |
|----------|-------|
| **`src/lib/` para lógica pura** | Las funciones en `cycle-engine.ts` son puras (sin side-effects), lo que las hace trivialmente testeables y reutilizables. Separarlas de los componentes permite importarlas desde cualquier capa. |
| **`src/types/index.ts` centralizado** | Un único barrel file evita imports circulares y da una vista completa del dominio. Los union types estrictos (`'menstrual' \| 'follicular' \| ...`) garantizan seguridad en compile-time. |
| **`src/components/` planos (sin subcarpetas)** | Con solo 6 componentes, subcarpetas añadirían complejidad sin beneficio. Si el proyecto crece a >15 componentes, se debería agrupar por feature (`components/calendar/`, `components/log/`). |
| **`src/context/` separado de `hooks/`** | El context es un singleton global (auth), mientras que los hooks son composables locales. Separarlos deja claro el scope de cada uno. |
| **App Router (`app/`) con páginas `'use client'`** | Todas las páginas usan estado cliente (animaciones, Supabase real-time). Un futuro refactor podría mover la carga de datos a Server Components y pasar datos vía props. |
| **`supabase/schema.sql` en raíz** | Mantiene el schema versionado junto al código. Es el source of truth para la DB. |
| **Vitest en `__tests__/`** | Convenio estándar. El setup file registra `@testing-library/jest-dom`. |

### ¿Por qué estos nombres?

| Fichero | Nombre elegido porque... |
|---------|------------------------|
| `cycle-engine.ts` | "Engine" indica que es el motor de cálculo, no un componente ni un helper genérico. |
| `constants.ts` | Contiene la **configuración estática** de fases (colores, tips, nombres). No cambia en runtime. |
| `useDayLog.ts` | Convenio React: `use` + recurso. Encapsula fetch + save de logs diarios. |
| `UserContext.tsx` | Convenio React Context: `<Recurso>Context`. Expone `useUser()` como API pública. |
| `MoonOrb.tsx` | Orbe = esfera. Es el componente hero visual (luna animada). |
| `PhaseCard.tsx` | Tarjeta con info de una fase. Tiene modo `compact` para listas. |
| `PhaseRing.tsx` | Ring = anillo SVG donut. Muestra las 4 fases proporcionalmente. |
| `SymptomLogger.tsx` | Logger = registrador. Formulario multi-sección para logging diario. |
| `BottomNav.tsx` | Bottom Navigation. Patrón de navegación mobile estándar. |
| `CycleCalendar.tsx` | Calendario + Cycle. Renderiza un mes con overlay de fases. |

---

## Módulos y ficheros

### `lib/cycle-engine.ts` — Motor de cálculo

Funciones puras, zero side-effects, 100% testeables:

| Función | Input | Output | Descripción |
|---------|-------|--------|-------------|
| `getPhaseForDay(day, cycleLength?)` | Día del ciclo (1-based) | `CyclePhase` | Determina la fase. Boundaries proporcionales al `cycleLength`. |
| `getPhaseInfoForDay(day, cycleLength?)` | Día del ciclo | `PhaseInfo` | Wrapper que devuelve el objeto completo de fase. |
| `getCurrentCycleDay(lastPeriodStart)` | ISO date | `number` | Calcula qué día del ciclo es hoy. |
| `calculatePrediction(start, cycle, period)` | Params del usuario | `CyclePrediction` | Genera predicción completa: próximo periodo, ovulación, ventana fértil. |
| `isDateInPeriod(date, start, period, cycle)` | ISO dates | `boolean` | ¿Cae esta fecha en periodo de sangrado? (3 ciclos de lookahead) |
| `isDateFertile(date, start, cycle)` | ISO dates | `boolean` | ¿Cae en ventana fértil? |
| `formatDateEs(dateStr, format?)` | ISO date | `string` | Formateo en español con `date-fns`. |
| `todayISO()` | — | `string` | Fecha de hoy como `YYYY-MM-DD`. |

### `lib/constants.ts` — Configuración de fases

- `PHASES` — Record con las 4 fases (`PhaseInfo`): colores, gradientes, emoji, nombre en español, tips de bienestar.
- `PHASE_ORDER` — Array ordenado para iteración secuencial.
- `DEFAULT_CYCLE_LENGTH` (28) y `DEFAULT_PERIOD_LENGTH` (5).

### `types/index.ts` — Sistema de tipos

Tipos de dominio con union literals estrictos:

- `CyclePhase`, `MoonPhase` — Enums como union types (más seguro que `enum`).
- `Mood`, `FlowIntensity`, `Symptom`, `EnergyLevel` — Opciones de logging.
- `DayLog`, `CycleRecord`, `UserProfile` — Entidades de DB.
- `PhaseInfo`, `CyclePrediction`, `CalendarDay` — DTOs de UI.
- `OnboardingData` — Input del wizard.

---

## Componentes

### `MoonOrb` — Hero visual
Orbe lunar animado con:
- Glow radial pulsante (Framer Motion).
- Anillo SVG de progreso con markers individuales por día.
- Overlay de sombra lunar según la fase (simula la apariencia real de la luna).
- Centro: emoji + "Día N".

**Props**: `phase`, `progress` (0–1), `currentDay`, `cycleLength`, `size?`.

### `PhaseCard` — Tarjeta de fase
Dos modos:
- **Full**: fondo gradiente, descripción, tips (se renderiza en la home).
- **Compact** (`compact={true}`): fila simple para listas.

`isActive` activa un `layoutId` de Framer Motion para animación spring.

**Props**: `phase`, `isActive?`, `compact?`, `onClick?`.

### `CycleCalendar` — Calendario mensual
Grilla 7×6 con:
- Fondo rosa para días de periodo.
- Ring dorado en el día actual.
- Dot de color de fase bajo cada número.
- Transición animada entre meses (swipe horizontal).
- Leyenda inferior.

**Props**: `lastPeriodStart`, `cycleLength`, `periodLength`, `onDayClick?`.

### `SymptomLogger` — Formulario de registro
5 secciones: flujo, ánimo, síntomas, energía, notas. Estado local; el padre maneja la persistencia via `onSave`.

**Props**: `onSave`, `initialData?`.

### `PhaseRing` — Donut de fases
SVG con 4 arcos proporcionales (18%–25%–14%–43%). La fase activa se anima a stroke más grueso.

**Props**: `currentPhase`, `className?`.

### `BottomNav` — Navegación inferior
5 items: Luna, Registro, Calendario, Insights, Perfil. Se oculta en rutas de auth/onboarding. Indicador activo con `layoutId`.

---

## Hooks y Context

### `useUser()` (de `UserContext`)
Context global que expone:
- `user: UserProfile | null` — perfil actual.
- `loading: boolean` — resolución de sesión.
- `signInWithEmail(email)` — magic link OTP.
- `signOut()` — cierra sesión.
- `updateProfile(data)` — actualización parcial.
- `completeOnboarding(data)` — guarda onboarding y flag.

### `useDayLog(userId)`
Hook para CRUD de logs diarios:
- `fetchLog(date?)` — carga un log.
- `saveLog(data)` — upsert idempotente.
- `fetchLogsForRange(start, end)` — batch para calendario.

---

## Base de datos (Supabase)

### Tablas
- **`profiles`** — Perfil de usuario (FK a `auth.users`).
- **`day_logs`** — Registros diarios. Unique: `(user_id, date)`.
- **`cycle_records`** — Historial de ciclos.

### Seguridad
- RLS habilitado en todas las tablas.
- Policies: cada usuario solo lee/escribe sus propios datos.
- Trigger `handle_new_user` crea el perfil automáticamente al registrarse.
- Trigger `handle_updated_at` actualiza el timestamp en cada UPDATE.

---

## Testing

- **Framework**: Vitest + React Testing Library + jsdom.
- **Setup**: `@testing-library/jest-dom/vitest` para matchers.
- **Mock**: Framer Motion se mockea para evitar errores de animación en tests.
- **Coverage**: `vitest run --coverage` (V8 provider).

Tests actuales:
| Fichero | Qué testea |
|---------|-----------|
| `constants.test.ts` | Estructura y completitud de `PHASES`, `PHASE_ORDER`, defaults. |
| `cycle-engine.test.ts` | Todas las funciones del motor: fases, predicciones, fechas. |
| `PhaseCard.test.tsx` | Renderizado de las 4 fases en modo full y compact. |

---

## Scripts disponibles

```bash
pnpm dev           # Desarrollo con Turbopack
pnpm build         # Build de producción
pnpm start         # Servidor de producción
pnpm lint          # ESLint
pnpm lint:fix      # ESLint con auto-fix
pnpm format        # Prettier (write)
pnpm format:check  # Prettier (check)
pnpm test          # Vitest en modo watch
pnpm test:run      # Vitest single run
pnpm test:coverage # Coverage con V8
pnpm type-check    # TypeScript sin emit
pnpm docs          # Genera documentación en /docs
pnpm docs:watch    # Regenera docs on-change
```

---

## Documentación API generada

La documentación detallada de cada función, tipo, componente e interfaz está
disponible en la carpeta [`docs/`](docs/README.md), generada automáticamente
por TypeDoc con TSDoc annotations.

Módulos documentados:
- [`types`](docs/types/README.md) — Todos los tipos e interfaces
- [`constants`](docs/constants/README.md) — Configuración de fases
- [`cycle-engine`](docs/cycle-engine/README.md) — Motor de cálculo
- [`supabase/client`](docs/supabase/client/README.md) — Cliente browser
- [`supabase/server`](docs/supabase/server/README.md) — Cliente server
- [`UserContext`](docs/UserContext/README.md) — Context de auth/perfil
- [`useDayLog`](docs/useDayLog/README.md) — Hook de logs diarios
- [`MoonOrb`](docs/MoonOrb/README.md) — Orbe lunar animado
- [`PhaseCard`](docs/PhaseCard/README.md) — Tarjeta de fase
- [`PhaseRing`](docs/PhaseRing/README.md) — Anillo SVG de fases
- [`CycleCalendar`](docs/CycleCalendar/README.md) — Calendario mensual
- [`SymptomLogger`](docs/SymptomLogger/README.md) — Logger de síntomas
- [`BottomNav`](docs/BottomNav/README.md) — Navegación inferior
