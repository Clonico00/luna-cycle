# 🌙 Luna Cycle

**Tu ciclo, tu poder** — App de seguimiento menstrual con metáfora lunar.

Una aplicación intuitiva y hermosa que redefine cómo las mujeres experimentan su ciclo menstrual, usando las fases de la luna como metáfora visual.

## ✨ Features

- **Orbe Lunar Interactivo** — Visualización circular animada que muestra tu ciclo como fases de la luna
- **4 Fases del Ciclo** — Menstrual (🌑), Folicular (🌒), Ovulación (🌕), Lútea (🌘)
- **Predicción inteligente** — Periodo, ventana fértil y ovulación basados en tu historial
- **Diario de síntomas** — Registra flujo, ánimo, energía, síntomas con iconos expresivos
- **Insights personalizados** — Consejos de alimentación, ejercicio y autocuidado por fase
- **Calendario visual** — Vista mensual con fases coloreadas
- **Autenticación segura** — Magic link via Supabase (sin contraseñas)
- **Dark-first design** — Cielo nocturno como hábitat natural

## 🛠 Stack Tecnológico

| Tecnología | Uso |
|---|---|
| Next.js 16 + TypeScript | Framework SSR/SSG |
| Tailwind CSS 4 | Estilos utility-first |
| Framer Motion | Animaciones fluidas |
| Supabase | Auth + Base de datos + RLS |
| Vitest + React Testing Library | Tests |
| ESLint + Prettier | Código limpio |

## 🚀 Setup

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com)
2. Copia `env.example` a `.env.local` y rellena tus credenciales
3. Ejecuta el schema SQL en tu Supabase SQL Editor (`supabase/schema.sql`)

### 3. Ejecutar en desarrollo

```bash
npm run dev
```

> **Nota:** La app funciona con datos demo sin configurar Supabase.

## 📜 Scripts

| Script | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo (Turbopack) |
| `npm run build` | Build de producción |
| `npm test` | Tests con Vitest (watch) |
| `npm run test:run` | Tests una sola vez |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm run type-check` | TypeScript check |

## 🎨 Paleta de Colores

| Fase | Color | Metáfora |
|---|---|---|
| Menstrual | `#8B1A4A` | 🌑 Luna Nueva — Invierno Interior |
| Folicular | `#4A90D9` | 🌒 Luna Creciente — Primavera Interior |
| Ovulación | `#F5C842` | 🌕 Luna Llena — Verano Interior |
| Lútea | `#7B4B94` | 🌘 Luna Menguante — Otoño Interior |

## 📄 License

MIT
