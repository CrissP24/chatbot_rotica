import React from 'react';
import { Radio, Keyboard } from 'lucide-react';

export default function ModeToggle({ voiceOnly, setVoiceOnly, srOK }) {
  return (
    <button
      onClick={() => setVoiceOnly(!voiceOnly)}
      className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm"
      title="Cambiar modo voz/teclado"
    >
      {voiceOnly ? <Radio size={16} /> : <Keyboard size={16} />} {voiceOnly ? 'Modo Voz' : 'Voz + Teclado'}
      {!srOK && <span className="ml-2 text-red-300">(Voz no soportada)</span>}
    </button>
  );
}
