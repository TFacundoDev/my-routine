# Mi Rutina

App personal para organizar el día: bloques de rutina, gym, comida, inglés, aprendizaje de programación y un resumen semanal. Se instala en el celular como app (PWA) y funciona sin conexión.

La interfaz se puede usar entera en inglés o en español: se elige en la bienvenida o en Ajustes ([ADR 0005](docs/adr/0005-interfaz-en-dos-idiomas.md)). El código, los comentarios y los tests, en español.

## Qué hace

| Sección | Para qué |
|---|---|
| **Hoy** | Bloques del día según la etapa. Todo se completa desde acá: elegir la comida, marcar inglés, anotar las series del gym o marcar los conceptos e ideas de proyectos que hiciste. También se puede saltear, reemplazar o agregar algo solo por hoy. |
| **Gym** | Un ejercicio a la vez: se ajustan kilos y reps y se termina cada serie con un botón. Descanso automático, reemplazo de ejercicios y sugerencia de peso por progresión doble. |
| **Comida** | Opciones para cada comida con su proteína, comidas propias y meta diaria. |
| **Idiomas** | Actividades de inglés por tipo, minutos del día, palabras con traducción y oración propia, y práctica con tarjetas. |
| **Aprendizaje** | *Temas:* categorías, temas y conceptos (por aprender → en curso → aprendido). *Proyectos:* ideas y cambios pendientes de cada uno. |
| **Progreso** (botón en Hoy) | La semana (bloques hechos cada día y números por sección), el mes, los kilos de cada ejercicio y el peso corporal con cuánto comer. |
| **Ajustes** (botón en Hoy) | Horarios por etapa, fechas importantes, alimentos que no comés, metas, tema claro/oscuro y respaldo de datos. |

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript** estricto
- **Tailwind CSS 4** con tokens de diseño y modo oscuro
- **Dexie** (IndexedDB) para guardar los datos en el dispositivo
- **TanStack Query** para acceder a los datos
- **Zod** para validar datos en los bordes
- **Vitest** para tests de dominio y de persistencia, **Playwright** para tests de pantallas
- **ESLint** con reglas de arquitectura y **commitlint** con Conventional Commits

## Arquitectura

Módulos por funcionalidad, con capas adentro de cada módulo:

```
src/
  app/                   Rutas y composición. Sin lógica de negocio.
  modules/
    today/ gym/ nutrition/ english/ learning/ progress/ settings/ account/ admin/
      domain/            Tipos, esquemas y reglas puras (sin React ni almacenamiento).
      data/              Interfaz del repositorio + implementación local.
      application/       Hooks con TanStack Query.
      ui/                Componentes.
      index.ts           API pública: lo único que otros módulos pueden importar.
  shared/
    ui/  lib/  hooks/  domain/  infrastructure/  config/  query/  access/
```

Reglas (las verifica ESLint):

1. Un módulo usa otro solo por su `index.ts` (`@/modules/gym`), nunca por sus archivos internos.
2. `shared/` no depende de ningún módulo.
3. Las dependencias van en un sentido: `ui → application → domain ← data`.

Las decisiones están documentadas en [`docs/adr`](docs/adr).

## Cómo correrlo

Requiere Node 22 y pnpm.

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

Otros comandos:

```bash
pnpm lint           # ESLint (incluye reglas de arquitectura)
pnpm typecheck      # TypeScript
pnpm test           # Vitest
pnpm check          # los tres anteriores
pnpm test:e2e       # pantallas, en celular y compu (la primera vez: pnpm exec playwright install chromium)
pnpm build          # build de producción
```

Variables de entorno: ver [`.env.example`](.env.example).

## Deploy en Vercel

1. En Vercel: **Add New → Project** e importar este repositorio.
2. Framework: Next.js (se detecta solo). Sin variables de entorno obligatorias.
3. Deploy. Cada push a una rama genera una preview.

Para instalarla en el celular: abrir la URL en Chrome → menú → **Agregar a la pantalla principal**.

## Tus datos

Se guardan en el navegador del dispositivo (IndexedDB). La app pide almacenamiento persistente para que el navegador no los borre, y recuerda una vez por semana hacer un **respaldo** (Ajustes → Backup → Save a copy). El archivo tiene la misma forma que tendrán las tablas en Postgres, así que sirve también para migrar al backend.

## Convenciones

- Commits: [Conventional Commits](https://www.conventionalcommits.org/es/) (`feat(gym): …`, `fix(hoy): …`). Los valida commitlint.
- Ramas: trabajo en `develop`, PR hacia `main`.
- Novedades: lo que se nota al usar la app se cuenta en [`releases.ts`](src/app/_releases/releases.ts), con el mismo número en `package.json`. Ahí está la plantilla. Se ve en el aviso de versión nueva y en Ajustes → Novedades.

## Próximos pasos

- Backend con Supabase (Postgres + Auth + RLS) detrás de los mismos repositorios.
- Sugerencias con IA desde un route handler (`app/api`) que guarde la clave de la API.
- Edición de la rutina de gym y de las actividades de inglés desde Ajustes.
- Tests end-to-end con Playwright en CI.
