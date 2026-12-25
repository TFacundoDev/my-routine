/** Texto para comparar: en minúsculas, sin tildes ni espacios de más. */
export function plain(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** ¿El texto contiene lo buscado? "volu" encuentra "Volúmenes". */
export function matches(text: string, query: string): boolean {
  return plain(text).includes(plain(query));
}
