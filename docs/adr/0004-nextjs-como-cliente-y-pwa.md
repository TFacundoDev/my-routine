# 0004. Next.js con pantallas solo en el cliente, instalable como PWA

- Estado: aceptada
- Fecha: 2026-11-28

## Contexto

Los datos viven en el dispositivo y la pantalla depende del reloj local (qué bloque es "ahora", qué etapa corresponde). El servidor no puede renderizar esa información. A futuro hacen falta endpoints propios, por ejemplo para usar una API de IA sin exponer la clave.

## Decisión

- **Next.js (App Router)** desplegado en Vercel en modo normal (no exportación estática), para poder sumar route handlers en `app/api` más adelante.
- Las pantallas se renderizan solo en el cliente (`ClientOnly`). Así se evitan errores de hidratación entre servidor y navegador.
- El tema se aplica con un script en el `<head>` antes del primer pintado, para que el modo oscuro no parpadee.
- **PWA:** manifest generado por `app/manifest.ts`, íconos propios y un service worker mínimo (`public/sw.js`) que guarda las pantallas y los archivos estáticos para abrir sin conexión.

## Consecuencias

- Casi no se aprovecha el renderizado del lado del servidor. Es aceptable: la ganancia de Next está en las rutas, el despliegue y los futuros endpoints.
- El service worker es propio y simple. Si crece, conviene pasar a una librería como Serwist.
