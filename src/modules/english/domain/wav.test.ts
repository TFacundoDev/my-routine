import { describe, expect, it } from "vitest";
import { withLeadIn } from "./wav";

/** WAV de 16 bits a 1000 muestras por segundo, con algo después del audio (como los de Gemini). */
function wav(samples: number[]): ArrayBuffer {
  const data = samples.length * 2;
  const buffer = new ArrayBuffer(44 + data + 10);
  const view = new DataView(buffer);
  const write = (at: number, text: string) => [...text].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  write(0, "RIFF");
  view.setUint32(4, buffer.byteLength - 8, true);
  write(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint32(28, 2000, true);
  view.setUint16(32, 2, true);
  write(36, "data");
  view.setUint32(40, data, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, s, true));
  write(44 + data, "C2PA");
  view.setUint32(48 + data, 2, true);
  return buffer;
}

describe("silencio antes de la voz", () => {
  it("suma silencio al comienzo sin perder nada de lo que venía", () => {
    const view = new DataView(withLeadIn(wav([7, 8, 9])));
    const silence = 700;
    expect(view.byteLength).toBe(60 + silence);
    expect(view.getUint32(4, true)).toBe(view.byteLength - 8);
    expect(view.getUint32(40, true)).toBe(6 + silence);
    expect([0, 698, 700, 702, 704].map((at) => view.getInt16(44 + at, true))).toEqual([0, 0, 7, 8, 9]);
    expect(String.fromCharCode(view.getUint8(50 + silence), view.getUint8(51 + silence))).toBe("C2");
  });

  it("lo que no es un WAV queda igual", () => {
    const other = new Uint8Array(60).buffer;
    expect(withLeadIn(other)).toBe(other);
  });
});
