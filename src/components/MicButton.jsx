import React from 'react';
import { Mic, MicOff } from 'lucide-react';

export default function MicButton({ listening, start, stop, srOK }) {
  return (
    <button
      onClick={() => (listening ? stop() : start())}
      title={srOK ? 'Dictar por voz' : 'El reconocimiento de voz no es compatible en este navegador'}
      className={`inline-flex items-center justify-center w-10 h-10 rounded-full border ${listening ? 'bg-pink-500 border-pink-400 text-black' : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100'}`}
      disabled={!srOK}
    >
      {listening ? <MicOff size={18} /> : <Mic size={18} />}
    </button>
  );
}
