"use client";

import { useState } from "react";
import { Button, Sheet, Switch, TextAreaField, TextField } from "@/shared/ui";
import { dictionaryUrl, type Word } from "../domain/english";

interface WordSheetProps {
  word: Word | null;
  onClose: () => void;
  onSave: (word: Word) => void;
  onDelete: (word: Word) => void;
}

/** Editar una palabra en un solo lugar: cómo se escribe, qué significa, tu oración y si ya la aprendiste. */
export function WordSheet({ word, onClose, onSave, onDelete }: WordSheetProps) {
  return (
    <Sheet open={word !== null} onClose={onClose} title={word?.word ?? ""}>
      {/* key: al abrir otra palabra, el formulario arranca con sus datos. */}
      {word && <WordForm key={word.id} word={word} onSave={onSave} onDelete={onDelete} />}
    </Sheet>
  );
}

function WordForm({ word, onSave, onDelete }: { word: Word; onSave: (word: Word) => void; onDelete: (word: Word) => void }) {
  const [text, setText] = useState(word.word);
  const [translation, setTranslation] = useState(word.translation);
  const [sentence, setSentence] = useState(word.sentence);
  const [learned, setLearned] = useState(word.learned);
  const valid = text.trim().length > 0;

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave({ ...word, word: text.trim(), translation: translation.trim(), sentence: sentence.trim(), learned });
      }}
    >
      <TextField label="Palabra" value={text} onChange={(e) => setText(e.target.value)} autoCapitalize="none" />
      <TextField label="Traducción" placeholder="¿Qué significa?" value={translation} onChange={(e) => setTranslation(e.target.value)} />
      <TextAreaField label="Tu oración en inglés" rows={2} placeholder="Armá una oración tuya con la palabra" value={sentence} onChange={(e) => setSentence(e.target.value)} />
      <Switch checked={learned} onChange={setLearned} label="Ya la aprendí" hint={learned ? "Si la apagás, vuelve a Practicando." : "Pasa a Aprendidas y sale del juego."} />
      <Button type="submit" variant="primary" size="lg" disabled={!valid}>
        Guardar
      </Button>
      <div className="flex items-center justify-between gap-2">
        <a href={dictionaryUrl(text || word.word)} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center text-sm font-semibold text-accent">
          Buscar en el diccionario
        </a>
        <button
          type="button"
          onClick={() => onDelete(word)}
          className="flex min-h-11 cursor-pointer items-center rounded-xl px-3 text-sm font-semibold text-danger hover:bg-danger-soft"
        >
          Borrar palabra
        </button>
      </div>
    </form>
  );
}
