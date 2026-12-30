import { getRank, includesAi } from "@/shared/access";
import { getApiClient } from "@/shared/api";

/** La voz de IA va por la API: hace falta una cuenta con un rango que la incluya. */
export function isAiVoiceAvailable(): boolean {
  return getApiClient() !== null && includesAi(getRank());
}

/** El texto en inglés leído por la voz de IA. Falla si no hay internet, cupo o si ya usaste los audios nuevos del día. */
export async function fetchAiSpeech(text: string): Promise<Blob> {
  const api = getApiClient();
  if (!api) throw new Error("No account");
  return api.download(`/dictionary/speech?${new URLSearchParams({ text }).toString()}`);
}
