/** Lo que hace falta saber de una voz del dispositivo. */
export interface VoiceInfo {
  name: string;
  /** "en-US", o "en_US" en algunos Android. */
  lang: string;
}

const isEnglish = (voice: VoiceInfo) => /^en([-_]|$)/i.test(voice.lang);

/** Cuánto conviene una voz: primero las que suenan naturales, después las de Estados Unidos. */
function score({ name, lang }: VoiceInfo): number {
  const natural = /natural|neural|premium|enhanced|google|siri/i.test(name) ? 2 : 0;
  return natural + (/^en[-_]us/i.test(lang) ? 1 : 0);
}

/** La mejor voz en inglés de las que trae el dispositivo, o null si no tiene ninguna. */
export function bestEnglishVoice<Voice extends VoiceInfo>(voices: readonly Voice[]): Voice | null {
  return voices.filter(isEnglish).reduce<Voice | null>((best, voice) => (best === null || score(voice) > score(best) ? voice : best), null);
}
