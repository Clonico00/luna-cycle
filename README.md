# Lunara

**Tu ciclo, en sintonía con la luna** — App minimalista de seguimiento menstrual, con estética clara y tranquila, que muestra el ciclo con las fases de la luna.

**[Abrir la app](https://milunara.vercel.app)** · Funciona como app instalable (PWA) en iPhone y Android.

## Qué hace

La idea es hacer poco y hacerlo bien: saber en qué punto del ciclo estás y cuándo llega el próximo periodo, sin ruido.

- **Hoy** — La semana, el día del ciclo en grande, la fase, cuántos días faltan para el próximo periodo, una barra del ciclo y un botón "Ha empezado hoy" (o elegir otro día).
- **Fases** — Una luna grande que puedes recorrer día a día con un deslizador, con una frase sobre cada fase.
- **Anotar** — Cómo te sientes y si te duele algo, en segundos. Lo que ya tuvieras guardado ese día se conserva.
- **Calendario** — Periodo, días fértiles y un punto en los días con registro. Toca un día para corregirlo.
- **Avisos** — Notificaciones push antes del periodo y al empezar la ventana fértil.
- **Compartir con tu pareja** — Enlace de solo lectura con tu nombre de pila, la fase y consejos para acompañarte. Nunca síntomas, notas ni registros; se desactiva o se regenera al instante.
- **Bloqueo de la app** — PIN de 4 dígitos y, opcionalmente, Face ID o huella (WebAuthn). El PIN solo se guarda como hash en el dispositivo.
- **Tema claro por defecto**, con modo carbón y automático opcionales.
- **Funciona sin conexión** — Service worker con caché y registro del periodo en un toque.
- **Visita guiada** — Tutorial corto con foco sobre cada elemento, siempre omitible.
- **Tus datos son tuyos** — Descarga todo en JSON o borra la cuenta desde Ajustes. Hay una [página de privacidad](src/app/privacy/page.tsx) en lenguaje claro.
- **Acceso sin contraseña** — Enlace de acceso por email con Supabase.

## Stack

| Tecnología | Uso |
|---|---|
| Next.js 16 (App Router) + TypeScript | Framework y rutas |
| React 19 + React Compiler | UI |
| Tailwind CSS 4 | Estilos y temas con variables CSS |
| Framer Motion | Animaciones |
| Supabase | Auth, base de datos Postgres y RLS |
| web-push + Vercel Cron | Notificaciones diarias |
| Vitest + React Testing Library | Tests |
| ESLint + Prettier + GitHub Actions | Calidad y CI |
| Vercel | Despliegue |

## Puesta en marcha

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Copia `env.example` a `.env.local` y rellena las variables.
3. Ejecuta en el SQL Editor, en este orden:
   - `supabase/schema.sql` — perfiles, registros y ciclos
   - `supabase/push.sql` — suscripciones de notificaciones
   - `supabase/share.sql` — enlaces para compartir
   - `supabase/hardening.sql` — refuerzo de seguridad de las funciones (se puede repetir sin problema)

### 3. Variables de entorno

| Variable | Para qué | ¿Secreta? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Conexión con Supabase | No |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Clave pública de push | No |
| `VAPID_PRIVATE_KEY` | Clave privada de push (`npx web-push generate-vapid-keys`) | **Sí** |
| `SUPABASE_SERVICE_ROLE_KEY` | Avisos diarios y borrado de cuenta | **Sí** |
| `CRON_SECRET` | Protege `/api/cron/notify` | **Sí** |

Nunca subas las claves secretas al repositorio.

### 4. Ejecutar

```bash
npm run dev
```

## Scripts

| Script | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo (Turbopack) |
| `npm run build` | Build de producción |
| `npm test` | Tests con Vitest (watch) |
| `npm run test:run` | Tests una sola vez |
| `npm run test:e2e` | Flujo completo en Chrome, con un Supabase simulado |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm run type-check` | TypeScript check |

## Cómo está montada

```
Móvil (PWA)  ──►  Vercel (Next.js: páginas + /api)  ──►  Supabase (Auth + Postgres con RLS)
                        ▲
                  Vercel Cron (cada día) ──► avisos push
```

- El navegador habla directamente con Supabase para los datos de cada persona; las reglas de acceso (RLS) de la base de datos son la barrera real.
- Solo hay tres rutas de servidor, y las tres comprueban quién llama: `/api/push/subscribe` (guarda el aviso), `/api/account` (borra la cuenta) y `/api/cron/notify` (avisos diarios, protegida con `CRON_SECRET`).
- La lógica del ciclo (fases, predicciones) es código puro en `src/lib/cycle-engine.ts`, fácil de probar.
- Las claves secretas solo existen como variables de entorno en Vercel.

```
src/app/         páginas y rutas de API
src/components/  pantallas y piezas de interfaz
src/lib/         lógica pura (ciclo, bloqueo, compartir, avisos)
src/context/     sesión y perfil
supabase/        SQL: tablas, reglas de acceso, funciones
```

## Privacidad y seguridad

- Todas las tablas usan **Row Level Security**: cada persona solo ve y modifica sus filas. Sin sesión, las tablas devuelven vacío.
- El enlace para compartir usa un token aleatorio de 192 bits y pasa por una función SQL (`get_shared_cycle`) que devuelve únicamente nombre de pila y parámetros del ciclo.
- **Cabeceras de seguridad**: CSP (solo permite conectar con tu Supabase), protección contra iframes, `nosniff`, política de referrer y de permisos.
- Las suscripciones de notificaciones solo se aceptan de los servicios de push conocidos (Google, Mozilla, Apple, Microsoft).
- **Dependabot** vigila las dependencias y el CI ejecuta lint, tipos, formato, tests y build en cada subida.
- Sin anuncios, sin rastreadores y sin venta de datos.
- El bloqueo con PIN es una barrera de privacidad local, no un cifrado de los datos.

## Compatibilidad

Revisada en 16 tamaños de pantalla, de 280 px (móvil plegado) a tablet, en vertical y horizontal: sin desbordes ni elementos solapados, también con la barra inferior del iPhone, la pantalla de bloqueo y la visita guiada.

## Las fases

| Fase | Luna |
|---|---|
| Menstrual | Luna nueva |
| Folicular | Creciente |
| Ovulación | Luna llena |
| Lútea | Menguante |

Paleta: carbón `#282623`, harina `#FCFBF9`, salvia `#81876B` y arcilla `#9A564C`. Tipografía: Newsreader e Inter.

> Lunara es una herramienta de seguimiento y bienestar. Sus predicciones son orientativas: no es un producto sanitario ni un método anticonceptivo.

## Autor

Desarrollado por **Javier Martínez García** · [LinkedIn](https://www.linkedin.com/in/javier-martinez-garcia-dev)

## Licencia

MIT
