# 0002. Datos locales (IndexedDB) detrás de repositorios

- Estado: aceptada
- Fecha: 2026-11-28

## Contexto

La primera versión no tiene backend: se prioriza usar la app y validar qué sirve antes de invertir en infraestructura. Pero más adelante se quiere sincronizar entre dispositivos y tener respaldos automáticos con una base remota (Supabase / Postgres), sin reescribir los módulos.

## Decisión

- Cada módulo define una **interfaz de repositorio** en `data/` (por ejemplo, `WorkoutRepository`) y una implementación local sobre **Dexie / IndexedDB**.
- La implementación se elige en un solo lugar por módulo (`data/index.ts`) según `NEXT_PUBLIC_STORAGE_DRIVER`. Hoy el único valor es `local`.
- La UI accede a los datos solo con hooks de **TanStack Query**, así que cuando los datos vengan de la red no cambia ningún componente.
- Los datos se validan con Zod al leerlos (pueden venir de un respaldo importado).
- Mientras no haya backend:
  - se pide almacenamiento persistente al navegador (`navigator.storage.persist()`);
  - hay exportación e importación de un respaldo JSON, con un aviso semanal.
- Las operaciones que leen y después guardan se ejecutan en transacción o en cola (`scope` de TanStack Query) para que dos cambios simultáneos no se pisen.

## Consecuencias

- Pasar a Supabase significa agregar `supabase.*.repository.ts` en cada módulo y un nuevo valor de entorno; dominio, hooks y UI no cambian.
- El respaldo JSON tiene la forma de las futuras tablas, así que sirve para migrar los datos ya cargados.
- Sin backend, los datos de un dispositivo no se ven en otro, y si el usuario no hace respaldos puede perderlos al cambiar de celular.
