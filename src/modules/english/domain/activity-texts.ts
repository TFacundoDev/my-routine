import { bilingual } from "@/shared/i18n";

/** Los textos que pone la app en las actividades sugeridas, en los dos idiomas. */
const TEXTS: Record<string, string> = {
  "A programming video or podcast": "Video o podcast de programación",
  "A video or podcast you like": "Video o podcast de un tema que te guste",
  "Watch a video or listen to a podcast in English, with English subtitles. Save the words you didn't know with the + button.":
    "Mirá un video o escuchá un podcast en inglés, con subtítulos en inglés. Anotá con el + las palabras que no conocías.",
  "Watch a technical video in English, with English subtitles. Save the words you didn't know with the + button.":
    "Mirá un video técnico en inglés con subtítulos en inglés. Anotá con el + las palabras que no conocías.",
  "understand real English about things you care about": "entender el inglés real, sobre cosas que te interesan",
  "understand meetings and tutorials at work": "entender reuniones y tutoriales del trabajo",
  "A series with English subtitles": "Serie con subtítulos en inglés",
  "One episode of something you enjoy, without Spanish subtitles.": "Un capítulo de algo que te guste, sin subtítulos en español.",
  "get used to real speed": "acostumbrar el oído a la velocidad real",
  Dictation: "Dictado",
  "Listen to a short sentence, pause, and write down exactly what you heard. Then compare.": "Escuchá una frase corta, pausá y escribila tal cual. Después compará.",
  "tell apart words that run together": "distinguir palabras que se pegan al hablar",
  "Read documentation aloud": "Documentación en voz alta",
  "Read aloud": "Leer en voz alta",
  "Read an article or a page aloud, in English, about something you're interested in.": "Leé en voz alta un artículo o una página en inglés de algo que te interese.",
  "Read a page of the Docker or AWS documentation aloud.": "Leé en voz alta una página de la documentación de Docker o AWS.",
  "technical vocabulary and pronunciation": "vocabulario técnico y pronunciación",
  "vocabulary and pronunciation": "vocabulario y pronunciación",
  "Choose a 1-minute audio and repeat it aloud just behind the speaker, copying the rhythm.": "Elegí un audio de 1 minuto y repetilo en voz alta justo detrás, imitando el ritmo.",
  "loosen up and sound more natural": "soltar la boca y sonar más natural",
  "Talk about yourself": "Contá algo tuyo",
  "Talk about one of your projects": "Contá un proyecto tuyo",
  "Explain Juntada or AcáNomas in 2 minutes. Record yourself and listen once.": "Explicá Juntada o AcáNomas en 2 minutos. Grabate y escuchate una vez.",
  "In 2 minutes, explain what you do, a project, or how your day went. Record yourself and listen once.":
    "Explicá en 2 minutos a qué te dedicás, un proyecto o cómo fue tu día. Grabate y escuchate una vez.",
  "speak fluently about yourself": "hablar con fluidez de vos mismo",
  "practice for your next interview": "practicar la entrevista que se viene",
  "Voice chat with Claude": "Charla por voz con Claude",
  "Voice chat with an AI": "Charla por voz con una IA",
  "Choose a topic or ask for a practice interview, and speak only English.": "Elegí un tema o pedí una entrevista de práctica y hablen solo en inglés.",
  "talk without being afraid of mistakes": "conversar sin miedo a equivocarte",
  "Language exchange": "Intercambio con una persona",
  "A call on Tandem or HelloTalk. Once or twice a week is enough.": "Una llamada por Tandem o HelloTalk. Una o dos veces por semana alcanza.",
  "talk to a real person, which helps the most": "hablar con alguien real, que es lo que más mejora",
  "Think aloud": "Pensar en voz alta",
  "While you walk or cook, describe in English what you're doing.": "Mientras caminás o cocinás, narrá en inglés lo que hacés.",
  "build sentences fast, without translating": "formar frases rápido, sin traducir",
  "Write about your day": "Contá tu día por escrito",
  "Write 5 sentences about what you did today. Then ask an AI to correct them and explain each mistake.":
    "Escribí 5 oraciones sobre lo que hiciste hoy. Después pedile a una IA que te las corrija y explique cada error.",
  "build sentences at your own pace and see your mistakes": "armar oraciones sin apuro y ver tus errores",
  "Sentences with my words": "Oraciones con mis palabras",
  "Choose 6 of your words and write a new sentence with each one.": "Elegí 6 de tus palabras y escribí una oración nueva con cada una.",
  "use the words, not just recognize them": "usar las palabras, no solo reconocerlas",
  "Text chat with an AI": "Chat escrito con una IA",
  "Choose a topic and chat in writing, only in English. Ask it to point out your mistakes at the end.":
    "Elegí un tema y conversá por escrito solo en inglés. Pedí que marque tus errores al final.",
  "write fast, like at work": "escribir rápido, como en un trabajo",
  "Complete my words": "Completar mis palabras",
  "In the English tab → Incomplete: translate each word and write your own sentence.": "En Inglés → Incompletas: traducí cada palabra y escribí una oración tuya.",
  "make the words stick": "que las palabras se queden",
  "Practice my words": "Practicar mis palabras",
  "In the English tab, tap Play on the deck.": "En Inglés, tocá Jugar en el mazo.",
  "remember what you've saved": "no olvidar lo que ya anotaste",
  "Interview phrases": "Frases para entrevistas",
  "Useful phrases": "Frases útiles",
  "Learn 3 phrases to talk about your experience and your projects.": "Aprendé 3 frases para contar tu experiencia y tus proyectos.",
  "Learn 3 phrases you can use: to introduce yourself, at work or when traveling.": "Aprendé 3 frases que te sirvan: para presentarte, para el trabajo o para viajar.",
  "have answers ready": "tener respuestas listas",
};

/** Versiones anteriores de esos textos, que pueden estar guardadas. */
const OLDER: Record<string, string> = {
  "Pedí un tema o una entrevista de práctica y hablen solo en inglés.": "Choose a topic or ask for a practice interview, and speak only English.",
  "Elegí 6 palabras de Mis palabras y escribí una oración nueva con cada una.": "Choose 6 of your words and write a new sentence with each one.",
  "En Mis palabras → Incompletas: traducí cada palabra y escribí una oración tuya.": "In the English tab → Incomplete: translate each word and write your own sentence.",
  "En Pendientes: traducí cada palabra y escribí una oración tuya.": "In the English tab → Incomplete: translate each word and write your own sentence.",
  "En Idiomas, tocá Jugar en el mazo.": "In the English tab, tap Play on the deck.",
  "Jugá al juego de palabras, arriba en Practicar.": "In the English tab, tap Play on the deck.",
  "Tocá Practicar y repasá las tarjetas.": "In the English tab, tap Play on the deck.",
  "Tocá el botón de abajo a la derecha y elegí Flashcards.": "In the English tab, tap Play on the deck.",
  "In Languages → Incomplete: translate each word and write your own sentence.": "In the English tab → Incomplete: translate each word and write your own sentence.",
  "In Languages, tap Play on the deck.": "In the English tab, tap Play on the deck.",
};

/** Un texto de una actividad en el idioma elegido, esté guardado en el que esté. Lo que escribiste vos queda como está. */
export const activityText = bilingual(TEXTS, OLDER);
