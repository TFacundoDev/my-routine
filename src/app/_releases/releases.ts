import type { Release } from "./release";

/**
 * Las novedades de cada versión: se ven en el aviso de "Hay una versión nueva" y en Ajustes → Novedades.
 *
 * Antes de publicar algo que se nota al usar la app:
 *   1. Copiá la plantilla arriba de todo en la lista (la más nueva va primera).
 *   2. Poné ese mismo número en "version" de package.json.
 *
 * Qué número cambiar:
 *   1.3.0 → 1.4.0  hay algo nuevo o que mejoró
 *   1.3.0 → 1.3.1  solo arreglos
 *   1.3.0 → 2.0.0  un cambio enorme: la app se usa distinto
 *
 * Cómo escribirlo: una frase corta por cambio, contada para quien usa la app y no para quien la programa.
 *   Sí: "Copiá y pegá listas enteras de ideas."     No: "Refactor de ListTools."
 *
 * PLANTILLA
 *   {
 *     version: "1.5.0",
 *     date: "2027-01-15",
 *     changes: [
 *       { kind: "new", en: "", es: "" },
 *       { kind: "better", en: "", es: "" },
 *       { kind: "fix", en: "", es: "" },
 *     ],
 *   },
 */
export const RELEASES: readonly [Release, ...Release[]] = [
  {
    version: "1.9.0",
    date: "2026-12-31",
    changes: [
      { kind: "new", en: "Stews, barbecue, gnocchi, lasagna, soups and many more meals.", es: "Guisos, asado, ñoquis, lasaña, sopas y muchas comidas más." },
      { kind: "new", en: "Say how much you eat, or see how much you need for your protein.", es: "Anotá cuánto comés, o mirá cuánto necesitás para tu proteína." },
      { kind: "better", en: "Search meals, and have any lunch for dinner or the other way round.", es: "Buscá comidas, y elegí las mismas para el almuerzo y la cena." },
    ],
  },
  {
    version: "1.8.0",
    date: "2026-12-31",
    changes: [
      {
        kind: "new",
        en: "Every meal has a drawing, its ingredients in grams and other ways to make it.",
        es: "Cada comida tiene su dibujo, los gramos y otras formas de hacerla.",
      },
      { kind: "new", en: "Move a whole day of your routine to another day.", es: "Pasá todo un día de tu rutina a otro día." },
      { kind: "new", en: "Games and sites to practice each part of English.", es: "Juegos y páginas para practicar cada parte del inglés." },
      { kind: "better", en: "The + button is faster: pick what, write, and keep adding.", es: "El botón + es más rápido: elegís qué, escribís y seguís sumando." },
    ],
  },
  {
    version: "1.7.1",
    date: "2026-12-31",
    changes: [{ kind: "better", en: "Categories, topics and projects are added with the + button.", es: "Las categorías, los temas y los proyectos se agregan con el botón +." }],
  },
  {
    version: "1.7.0",
    date: "2026-12-31",
    changes: [
      { kind: "new", en: "In Today, pick up your last projects and topics with one tap.", es: "En Hoy, seguí con tus últimos proyectos y temas de un toque." },
      { kind: "new", en: "Rename and delete right where you are, with no edit mode.", es: "Renombrá y borrá ahí mismo, sin modo edición." },
      { kind: "better", en: "Each project keeps its completed ideas apart.", es: "Cada proyecto guarda aparte sus ideas completadas." },
      { kind: "better", en: "Copying a list only takes what's left to do.", es: "Copiar una lista solo lleva lo que falta." },
      { kind: "better", en: "What you were writing in Learning is still there when you come back.", es: "Lo que estabas escribiendo en Aprender sigue ahí al volver." },
      { kind: "better", en: "Learning opens where you left it: Topics or Projects.", es: "Aprender se abre donde lo dejaste: Temas o Proyectos." },
      { kind: "better", en: "Plus includes 6 words, 6 sentences and 3 AI audios a day.", es: "Plus incluye 6 palabras, 6 oraciones y 3 audios de IA por día." },
      { kind: "better", en: "On a computer, the date categories fit on one line.", es: "En la compu, las categorías de las fechas entran en una sola fila." },
    ],
  },
  {
    version: "1.6.0",
    date: "2026-12-30",
    changes: [
      { kind: "new", en: "Each account has a rank: Basic, Plus or Admin.", es: "Cada cuenta tiene un rango: Básico, Plus o Admin." },
      { kind: "better", en: "Add words one after another, without opening the window again.", es: "Agregá palabras una atrás de otra, sin volver a abrir la ventana." },
      { kind: "better", en: "In Today, Progress and Settings are under the three dots.", es: "En Hoy, Progreso y Ajustes están en los tres puntitos." },
    ],
  },
  {
    version: "1.5.1",
    date: "2026-12-30",
    changes: [{ kind: "better", en: "Today just says Gym. Open it to see what you train.", es: "En Hoy dice solo Gym. Al abrirlo ves qué entrenás." }],
  },
  {
    version: "1.5.0",
    date: "2026-12-30",
    changes: [
      { kind: "new", en: "Dates have a category, and exams and projects come first.", es: "Las fechas tienen categoría, y los exámenes y proyectos van primero." },
      { kind: "new", en: "Edit your exercises right where you train.", es: "Editá tus ejercicios ahí mismo, donde entrenás." },
      { kind: "new", en: "See other options for an exercise without changing it.", es: "Mirá otras opciones de un ejercicio sin cambiarlo." },
      { kind: "new", en: "Press and hold a topic to move it to another category.", es: "Mantené apretado un tema para llevarlo a otra categoría." },
      { kind: "new", en: "Press and hold to sort your categories and projects.", es: "Mantené apretado para ordenar tus categorías y proyectos." },
      { kind: "new", en: "The app has a new logo.", es: "La app tiene un logo nuevo." },
      { kind: "better", en: "Choose the category when you add a topic.", es: "Elegí la categoría al agregar un tema." },
      { kind: "better", en: "Today tells you what you train: back & biceps, legs…", es: "Hoy te dice qué entrenás: espalda y bíceps, piernas…" },
      { kind: "better", en: "Completed ideas are tucked away, grouped by project.", es: "Las ideas completadas están más escondidas, por proyecto." },
      { kind: "fix", en: "The AI voice no longer skips the start of a word.", es: "La voz de IA ya no se come el comienzo de las palabras." },
    ],
  },
  {
    version: "1.4.0",
    date: "2026-12-27",
    changes: [
      { kind: "new", en: "Listen to your English words and sentences, also slowly.", es: "Escuchá tus palabras y oraciones en inglés, también despacio." },
      { kind: "new", en: "In the word game, an AI voice reads them more naturally.", es: "En el juego de palabras, una voz de IA las lee más natural." },
      { kind: "fix", en: "Phrases and sentences are translated whole, not just one word.", es: "Las frases y oraciones se traducen enteras, no solo una palabra." },
    ],
  },
  {
    version: "1.3.0",
    date: "2026-12-26",
    changes: [
      { kind: "new", en: "Copy or paste a whole list of ideas or concepts.", es: "Copiá o pegá una lista entera de ideas o conceptos." },
      { kind: "new", en: "A guide to every section, in Settings.", es: "Una guía de cada sección, en Ajustes." },
      { kind: "new", en: "See what's new in each update.", es: "Mirá qué trae cada actualización." },
      { kind: "better", en: "A new window for adding something just for today.", es: "Una ventana nueva para agregar algo solo por hoy." },
      { kind: "fix", en: "You can now tap Undo with a window open.", es: "Ya se puede tocar Deshacer con una ventana abierta." },
    ],
  },
  {
    version: "1.2.0",
    date: "2026-12-26",
    changes: [
      { kind: "new", en: "Use the whole app in English or Spanish.", es: "Usá toda la app en inglés o en español." },
      { kind: "better", en: "A shorter welcome that builds your first day.", es: "Una bienvenida más corta, que arma tu primer día." },
    ],
  },
  {
    version: "1.1.0",
    date: "2026-12-26",
    changes: [
      { kind: "new", en: "Press and drag to reorder ideas, concepts and words.", es: "Mantené apretado y arrastrá para ordenar ideas, conceptos y palabras." },
      { kind: "new", en: "Finished ideas are kept in Completed.", es: "Las ideas terminadas quedan en Completadas." },
      { kind: "better", en: "New look for Food and Learning.", es: "Nuevo diseño de Comida y Aprender." },
    ],
  },
];
