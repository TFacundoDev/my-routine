# Mi Rutina

App personal para organizar el día: bloques de rutina, gym, comida, inglés, aprendizaje de programación y un resumen semanal. Se instala en el celular como app (PWA) y funciona sin conexión.

## Qué hace

| Pestaña | Para qué |
|---|---|
| **Hoy** | Bloques del día según la etapa (semestre, vacaciones, fin de semana). Inglés y gym se marcan solos al completarse. Modo "día liviano", eventos puntuales, chequeo de sueño y energía, y cierre del día sin culpa. |
| **Gym** | Rutina de lunes a viernes, registro de series (kilos y reps), descanso automático, reemplazo de ejercicios y sugerencia de peso por progresión doble. |
| **Comida** | Opciones para desayuno, merienda y postre con su proteína, y meta diaria. |
| **Aprender** | *Inglés:* actividades por tipo, minutos del día, palabras con traducción y oración propia, práctica con tarjetas. *Programación:* bandeja para anotar conceptos, temas con puntos (por aprender → aprendiendo → aprendido) y notas. |
| **Progreso** | Resumen semanal: días completos/livianos/libres, números de la semana, tendencia de fuerza y peso corporal. |
| **Ajustes** | Horarios por etapa, fechas importantes, alimentos que no comés, metas, tema claro/oscuro y respaldo de datos. |

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript** estricto
- **Tailwind CSS 4** con tokens de diseño y modo oscuro
- **Dexie** (IndexedDB) para guardar los datos en el dispositivo
- **TanStack Query** para acceder a los datos
- **Zod** para validar datos en los bordes
- **Vitest** para tests de dominio y de persistencia
- **ESLint** con reglas de arquitectura, **commitlint** con Conventional Commits y **GitHub Actions** para CI

## Arquitectura

Módulos por funcionalidad, con capas adentro de cada módulo:

```
src/
  app/                   Rutas y composición. Sin lógica de negocio.
  modules/
    today/ gym/ nutrition/ english/ learning/ progress/ settings/
      domain/            Tipos, esquemas y reglas puras (sin React ni almacenamiento).
      data/              Interfaz del repositorio + implementación local.
      application/       Hooks con TanStack Query.
      ui/                Componentes.
      index.ts           API pública: lo único que otros módulos pueden importar.
  shared/
    ui/  lib/  hooks/  domain/  infrastructure/  config/  query/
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
pnpm build          # build de producción
```

Variables de entorno: ver [`.env.example`](.env.example).

## Deploy en Vercel

1. En Vercel: **Add New → Project** e importar este repositorio.
2. Framework: Next.js (se detecta solo). Sin variables de entorno obligatorias.
3. Deploy. Cada push a una rama genera una preview.

Para instalarla en el celular: abrir la URL en Chrome → menú → **Agregar a la pantalla principal**.

## Tus datos

Se guardan en el navegador del dispositivo (IndexedDB). La app pide almacenamiento persistente para que el navegador no los borre, y recuerda una vez por semana hacer un **respaldo** (Ajustes → Mis datos → Exportar). El archivo tiene la misma forma que tendrán las tablas en Postgres, así que sirve también para migrar al backend.

## Convenciones

- Commits: [Conventional Commits](https://www.conventionalcommits.org/es/) (`feat(gym): …`, `fix(hoy): …`). Los valida commitlint.
- Ramas: trabajo en `develop`, PR hacia `main`.

## Próximos pasos

- Backend con Supabase (Postgres + Auth + RLS) detrás de los mismos repositorios.
- Sugerencias con IA desde un route handler (`app/api`) que guarde la clave de la API.
- Edición de la rutina de gym y de las actividades de inglés desde Ajustes.
- Tests end-to-end con Playwright en CI.
