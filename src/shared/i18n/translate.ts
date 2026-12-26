import { language, type Language } from "./language";
import { es } from "./es";

/**
 * Los textos se escriben en inglés en el código y esa misma frase es la clave de su traducción:
 * `t("Add a word")`. Si falta en el diccionario, no compila.
 * Con `|` se aclara el sentido cuando el inglés usa una palabra para dos cosas: `t("Done|status")`.
 */
export type Message = keyof typeof es;

type VarName<Text extends string> = Text extends `${string}{${infer Name}}${infer Rest}` ? Name | VarName<Rest> : never;
/** Los que no llevan datos: sirven para tipar una lista de textos fijos. */
export type PlainMessage = { [Text in Message]: [VarName<Text>] extends [never] ? Text : never }[Message];

type Vars<Text extends string> = Record<VarName<Text>, string | number>;
type VarsArg<Text extends string> = [VarName<Text>] extends [never] ? [] : [vars: Vars<Text>];

/** El texto en un idioma dado, con los datos (`{name}`) en su lugar. */
export function translate(to: Language, message: Message, vars: Record<string, string | number> = {}): string {
  const text = to === "es" ? es[message] : message.replace(/\|\w+$/, "");
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => String(vars[name] ?? whole));
}

/** Un texto de la app en el idioma elegido. */
export function t<Text extends Message>(message: Text, ...[vars]: VarsArg<Text>): string {
  return translate(language, message, vars);
}

/** Singular o plural según la cantidad, que está disponible como `{count}`. */
export function plural<One extends Message, Many extends Message>(
  count: number,
  one: One,
  many: Many,
  ...[vars]: [Exclude<VarName<One> | VarName<Many>, "count">] extends [never] ? [] : [vars: Record<Exclude<VarName<One> | VarName<Many>, "count">, string | number>]
): string {
  return translate(language, count === 1 ? one : many, { count, ...(vars as Record<string, string | number> | undefined) });
}

/** Un nombre propio en medio de una frase: en español los días y las categorías van en minúscula. */
export const midSentence = (name: string, to: Language = language): string => (to === "es" ? name.toLowerCase() : name);

/**
 * Para los nombres que pone la app y quedan guardados con los datos (ejercicios, actividades sugeridas):
 * al leerlos se pasan al idioma elegido, estén guardados en el que estén. Lo que escribió la persona no
 * coincide con ninguno y queda como está. `older` son versiones anteriores en español de esos nombres.
 */
export function bilingual(names: Readonly<Record<string, string>>, older: Readonly<Record<string, string>> = {}, to: Language = language): (text: string) => string {
  const toEnglish = new Map([...Object.entries(names).map(([en, es]) => [es, en] as const), ...Object.entries(older)]);
  return (text) => {
    const english = toEnglish.get(text) ?? text;
    return to === "es" ? (names[english] ?? text) : english;
  };
}
