/** Un WAV vacío. */
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";

let player: HTMLAudioElement | null = null;

/**
 * Hay que llamarla en el mismo toque, antes de esperar el audio: los navegadores (sobre todo el del iPhone)
 * solo dejan sonar algo que empezó con un toque, y después ese mismo reproductor queda habilitado.
 */
export function preparePlayer(): void {
  player ??= new Audio();
  player.src = SILENCE;
  player.play().catch(() => undefined);
}

export async function playAudio(audio: Blob, rate: number, onEnd: () => void): Promise<void> {
  if (!player) return;
  const url = URL.createObjectURL(audio);
  player.onended = onEnd;
  player.src = url;
  // Después de src, que la vuelve a 1. El navegador mantiene el tono: más lento no suena más grave.
  player.playbackRate = rate;
  try {
    await player.play();
  } finally {
    // Ya está cargado: soltar la dirección no lo corta.
    URL.revokeObjectURL(url);
  }
}

export function stopAudio(): void {
  if (!player) return;
  player.onended = null;
  player.pause();
}
