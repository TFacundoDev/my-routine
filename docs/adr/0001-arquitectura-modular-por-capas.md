# 0001. Arquitectura por módulos con capas internas

- Estado: aceptada
- Fecha: 2026-11-28

## Contexto

La app tiene áreas independientes (Hoy, Gym, Comida, Inglés, Programación, Progreso, Ajustes) que van a crecer por separado, y en el futuro va a cambiar el lugar donde se guardan los datos.

Opciones evaluadas:

- **Carpetas por tipo** (`components/`, `hooks/`, `services/` globales): simple al principio, pero el código de una funcionalidad termina repartido en todo el proyecto.
- **Feature-Sliced Design:** muy completo, pero con reglas y capas fijas que agregan ceremonia para un proyecto de una persona.
- **Módulos por funcionalidad con capas internas:** cada módulo es autocontenido y adentro separa dominio, datos, aplicación e interfaz.

## Decisión

Módulos por funcionalidad en `src/modules/<nombre>`, cada uno con `domain/`, `data/`, `application/`, `ui/` y un `index.ts` como API pública.

- Las dependencias van en un solo sentido: `ui → application → domain ← data`.
- Un módulo usa otro solo a través de su `index.ts`. ESLint prohíbe importar `@/modules/<x>/<interno>`.
- `shared/` contiene lo genérico y no depende de ningún módulo.
- `app/` solo define rutas y compone módulos (por ejemplo, Ajustes muestra la sección de Comida).

## Consecuencias

- Cambiar un módulo no obliga a tocar otros mientras su API pública no cambie.
- La lógica de negocio queda en `domain/` como funciones puras y se testea sin React ni base de datos.
- Hay algo más de archivos por módulo, a cambio de saber siempre dónde va cada cosa.
