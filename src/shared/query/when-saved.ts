/**
 * Sigue solo si el guardado (`mutateAsync`) salió bien, aunque la ventana ya se haya cerrado.
 * Si falló no hace nada más: el aviso en pantalla ya lo da `createQueryClient`.
 */
export function whenSaved<T>(saving: Promise<T>, then: (saved: T) => void): void {
  saving.then(then, () => undefined);
}
