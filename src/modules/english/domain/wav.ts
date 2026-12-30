const LEAD_IN_SECONDS = 0.35;

/**
 * Agrega un silencio corto antes de la voz. Los parlantes (sobre todo los Bluetooth) tardan un instante en despertarse
 * y se comen el comienzo: en una oración casi no se nota, pero en una palabra suelta falta media palabra.
 * Si no reconoce el archivo, lo devuelve igual.
 */
export function withLeadIn(wav: ArrayBuffer): ArrayBuffer {
  const view = new DataView(wav);
  const id = (at: number) => String.fromCharCode(...new Uint8Array(wav, at, 4));
  if (wav.byteLength < 44 || id(0) !== "RIFF" || id(8) !== "WAVE") return wav;

  let bytesPerSecond = 0;
  let frame = 1;
  for (let at = 12; at + 8 <= wav.byteLength; ) {
    const size = view.getUint32(at + 4, true);
    if (id(at) === "fmt ") {
      bytesPerSecond = view.getUint32(at + 16, true);
      frame = view.getUint16(at + 20, true) || 1;
    }
    if (id(at) === "data") {
      const silence = Math.round((bytesPerSecond * LEAD_IN_SECONDS) / frame) * frame;
      const start = at + 8;
      const result = new Uint8Array(wav.byteLength + silence);
      result.set(new Uint8Array(wav, 0, start));
      result.set(new Uint8Array(wav, start), start + silence);
      const header = new DataView(result.buffer);
      header.setUint32(4, view.getUint32(4, true) + silence, true);
      header.setUint32(at + 4, size + silence, true);
      return result.buffer;
    }
    at += 8 + size + (size % 2);
  }
  return wav;
}
