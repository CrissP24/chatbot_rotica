import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Link2 } from 'lucide-react';

export default function SettingsModal({ open, onClose, apiKey, setApiKey, model, setModel, openaiKey, setOpenaiKey, openaiModel, setOpenaiModel, ollamaUrl, setOllamaUrl, ollamaModel, setOllamaModel, tts, setTts, wsUrl, setWsUrl }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/60" onClick={onClose} />
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative w-full max-w-xl mx-auto rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6">
            <h2 className="text-xl font-semibold flex items-center gap-2"><Settings size={18} /> Ajustes</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="text-sm text-slate-300">Gemini API Key</label>
                <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="AIza..." className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-500 outline-none px-3 py-2" />
                <p className="text-xs text-slate-500 mt-1">Se guarda localmente en tu navegador (localStorage).</p>
              </div>
              <div>
                <label className="text-sm text-slate-300">Modelo</label>
                <input type="text" value={model} onChange={(e) => setModel(e.target.value)} className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-500 outline-none px-3 py-2" placeholder="gemini-1.5-flash" />
                <p className="text-xs text-slate-500 mt-1">Ejemplos: gemini-1.5-flash, gemini-1.5-pro, gemini-2.0-flash-exp</p>
              </div>
              <div className="pt-2 border-t border-slate-800" />
              <div>
                <label className="text-sm text-slate-300">OpenAI API Key</label>
                <input type="password" value={openaiKey} onChange={(e) => setOpenaiKey(e.target.value)} placeholder="sk-... o sk-proj-..." className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-500 outline-none px-3 py-2" />
                <p className="text-xs text-slate-500 mt-1">Opcional. Usado como respaldo si falla Gemini o si no configuras la clave de Gemini.</p>
              </div>
              <div>
                <label className="text-sm text-slate-300">OpenAI Modelo</label>
                <input type="text" value={openaiModel} onChange={(e) => setOpenaiModel(e.target.value)} className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-500 outline-none px-3 py-2" placeholder="gpt-4o-mini" />
                <p className="text-xs text-slate-500 mt-1">Ejemplos: gpt-4o-mini, gpt-4o, o3-mini (para razonamiento).</p>
              </div>
              <div className="pt-2 border-t border-slate-800" />
              <div>
                <label className="text-sm text-slate-300">Ollama URL (local)</label>
                <input type="text" value={ollamaUrl} onChange={(e) => setOllamaUrl(e.target.value)} placeholder="http://localhost:11434" className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-500 outline-none px-3 py-2" />
                <p className="text-xs text-slate-500 mt-1">Instala Ollama y ejecuta un modelo local para usarlo sin coste.</p>
              </div>
              <div>
                <label className="text-sm text-slate-300">Ollama Modelo</label>
                <input type="text" value={ollamaModel} onChange={(e) => setOllamaModel(e.target.value)} className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-500 outline-none px-3 py-2" placeholder="llama3.2" />
                <p className="text-xs text-slate-500 mt-1">Ejemplos: llama3.2, qwen2.5-coder, codellama, phi4, mistral.</p>
              </div>
              <div className="flex items-center gap-2">
                <input id="tts" type="checkbox" checked={tts} onChange={(e) => setTts(e.target.checked)} />
                <label htmlFor="tts" className="text-sm">Leer respuestas en voz alta (TTS)</label>
              </div>
              <div>
                <label className="text-sm text-slate-300 flex items-center gap-2"><Link2 size={16}/> VS Code WebSocket (opcional)</label>
                <input type="text" value={wsUrl} onChange={(e)=>setWsUrl(e.target.value)} placeholder="ws://localhost:17890" className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-500 outline-none px-3 py-2" />
                <p className="text-xs text-slate-500 mt-1">Si tienes una extensión/local server en VS Code escuchando por WebSocket, pega aquí la URL para enviar bloques de código automáticamente.</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700">Cerrar</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
