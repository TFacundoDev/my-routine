const COLORS = ["var(--gym)", "var(--food)", "var(--accent)", "var(--learn)", "var(--ok)"];

/** Papelitos con los colores de las secciones. Se tiran una vez al montarse (al terminar el día o el entrenamiento). */
export function Confetti() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 motion-reduce:hidden">
      {Array.from({ length: 28 }, (_, i) => {
        // En abanico hacia arriba, con distancias parejas pero no iguales.
        const angle = Math.PI * (1.1 + (0.8 * i) / 27);
        const distance = 90 + ((i * 47) % 80);
        return (
          <span
            key={i}
            className="absolute top-1/2 left-1/2 h-3 w-2 animate-[confetti_1100ms_cubic-bezier(0.15,0.7,0.4,1)_forwards] rounded-[2px]"
            style={
              {
                background: COLORS[i % COLORS.length],
                animationDelay: `${(i % 5) * 30}ms`,
                "--x": `${Math.round(Math.cos(angle) * distance * 1.5)}px`,
                "--y": `${Math.round(Math.sin(angle) * distance)}px`,
                "--r": `${(i * 97) % 540}deg`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </span>
  );
}
