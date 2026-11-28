# 0003. UUID, timestamps y borrado lógico en todas las entidades

- Estado: aceptada
- Fecha: 2026-11-28

## Contexto

En otros proyectos se usan claves enteras autoincrementales por simplicidad. Acá los registros se crean en el dispositivo, sin conexión, y en el futuro se van a sincronizar con una base remota.

## Decisión

Toda entidad persistida tiene:

- `id`: **UUID v4** generado en el cliente (`crypto.randomUUID()`).
- `createdAt` y `updatedAt`: fecha y hora ISO 8601.
- `deletedAt`: `null` o la fecha de borrado (**borrado lógico**).

## Consecuencias

- Dos dispositivos nunca generan el mismo id, así que la sincronización no tiene choques de claves.
- `updatedAt` permite resolver conflictos ("gana el cambio más reciente") y hacer sincronización incremental.
- El borrado lógico permite "Deshacer" y que una sincronización sepa qué se eliminó.
- Los ids ocupan más que un entero y no son legibles. Para este caso es un costo aceptable.
