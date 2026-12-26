# 0005. La interfaz en inglés y en español, sin librería

- Estado: aceptada
- Fecha: 2026-12-26

## Contexto

La app tenía la interfaz en inglés y Gym en español. Hacía falta poder usarla entera en uno u otro idioma, elegirlo en la bienvenida y cambiarlo en Ajustes. Son dos idiomas y unos 800 textos, que se muestran solo en el cliente (ADR 0004).

## Decisión

- **`shared/i18n` propio, sin librería.** El texto en inglés es la clave: `t("Add a word")`. El español está en `shared/i18n/es`, un archivo por sección. Una clave que no existe no compila, y un test revisa que cada traducción use los mismos datos.
- **Un `|` aclara el sentido** cuando el inglés usa una palabra para dos cosas: `t("Done|status")`.
- **El idioma se decide una vez, al cargar la página.** Cambiarlo guarda la preferencia y recarga. Así también se traducen los textos que se arman al importar un módulo, sin un contexto de React en toda la app.
- **La preferencia es de la cuenta** (`settings.language`) y se copia en `localStorage` para abrir ya en ese idioma. `LanguageSync` recarga si no coinciden, después de que termine de guardarse.
- **Los nombres que pone la app y quedan guardados** (ejercicios, actividades sugeridas, bloques de la bienvenida) se traducen al leerlos con `bilingual`. Lo que escribió la persona no se toca.
- **Lo que enseña inglés no sigue al idioma:** los significados y las traducciones de las oraciones van siempre en español.

## Consecuencias

- Cambiar de idioma recarga la app. Es algo que se hace una vez.
- Los dos idiomas viajan en el mismo paquete. Con un tercero convendría cargar solo el elegido.
- Un texto nuevo se escribe con `t` y se agrega a `es`: si falta, TypeScript avisa.
