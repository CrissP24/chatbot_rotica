import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, RotateCcw, Settings } from 'lucide-react';
import { useInactivity } from './hooks/useInactivity.js';
import { useSpeechRecognition } from './hooks/useSpeechRecognition.js';
import { streamGemini, DEFAULT_SYSTEM_PROMPT as GEMINI_SYSTEM } from './lib/gemini.js';
import { streamOpenAI } from './lib/openai.js';
import { streamOllama } from './lib/ollama.js';
import { extractCodeBlocks } from './lib/codeblocks.js';
import RobotFaceFull from './components/RobotFaceFull.jsx';
import MarkdownView from './components/MarkdownView.jsx';
import ChatRobotAvatar from './components/ChatRobotAvatar.jsx';
import MicButton from './components/MicButton.jsx';
import ModeToggle from './components/ModeToggle.jsx';
import SettingsModal from './components/SettingsModal.jsx';

const DEFAULT_MODEL = 'gemini-1.5-flash';

export default function App() {
  const [screen, setScreen] = useState('landing'); // landing | chat
  const [apiKey, setApiKey] = useState(localStorage.getItem('GEMINI_API_KEY') || '');
  const [model, setModel] = useState(localStorage.getItem('GEMINI_MODEL') || DEFAULT_MODEL);
  const [openaiKey, setOpenaiKey] = useState(localStorage.getItem('OPENAI_API_KEY') || '');
  const [openaiModel, setOpenaiModel] = useState(localStorage.getItem('OPENAI_MODEL') || 'gpt-4o-mini');
  const [tts, setTts] = useState(true);
  const [voiceOnly, setVoiceOnly] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [wsUrl, setWsUrl] = useState(localStorage.getItem('VSCODE_WS') || '');
  const [ollamaUrl, setOllamaUrl] = useState(localStorage.getItem('OLLAMA_URL') || 'http://localhost:11434');
  const [ollamaModel, setOllamaModel] = useState(localStorage.getItem('OLLAMA_MODEL') || 'llama3.2');

  useEffect(() => {
    localStorage.setItem('GEMINI_API_KEY', apiKey);
  }, [apiKey]);
  useEffect(() => {
    localStorage.setItem('GEMINI_MODEL', model);
  }, [model]);
  useEffect(() => {
    localStorage.setItem('OPENAI_API_KEY', openaiKey);
  }, [openaiKey]);
  useEffect(() => {
    localStorage.setItem('OPENAI_MODEL', openaiModel);
  }, [openaiModel]);
  useEffect(() => {
    localStorage.setItem('VSCODE_WS', wsUrl);
  }, [wsUrl]);
  useEffect(() => {
    localStorage.setItem('OLLAMA_URL', ollamaUrl);
  }, [ollamaUrl]);
  useEffect(() => {
    localStorage.setItem('OLLAMA_MODEL', ollamaModel);
  }, [ollamaModel]);

  return (
    <div className="min-h-screen text-slate-100">
      {screen === 'landing' ? (
        <RobotFaceFull speaking={false} onStart={() => setScreen('chat')} onOpenSettings={() => setSettingsOpen(true)} />
      ) : (
        <Chat
          apiKey={apiKey}
          model={model}
          openaiKey={openaiKey}
          openaiModel={openaiModel}
          ollamaUrl={ollamaUrl}
          ollamaModel={ollamaModel}
          tts={tts}
          voiceOnly={voiceOnly}
          wsUrl={wsUrl}
          onBack={() => setScreen('landing')}
          onOpenSettings={() => setSettingsOpen(true)}
          setVoiceOnly={setVoiceOnly}
          setTts={setTts}
        />
      )}

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiKey={apiKey}
        setApiKey={setApiKey}
        model={model}
        setModel={setModel}
        openaiKey={openaiKey}
        setOpenaiKey={setOpenaiKey}
        openaiModel={openaiModel}
        setOpenaiModel={setOpenaiModel}
        ollamaUrl={ollamaUrl}
        setOllamaUrl={setOllamaUrl}
        ollamaModel={ollamaModel}
        setOllamaModel={setOllamaModel}
        tts={tts}
        setTts={setTts}
        wsUrl={wsUrl}
        setWsUrl={setWsUrl}
      />
    </div>
  );
}

function Chat({ apiKey, model, openaiKey, openaiModel, ollamaUrl, ollamaModel, tts, voiceOnly, setVoiceOnly, onBack, onOpenSettings, wsUrl, setTts }) {
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('ASSISTANT_CHAT');
    return saved ? JSON.parse(saved) : [
      { role: 'assistant', text: 'Hola 👋 Soy tu asistente de programación. Habla conmigo y te responderé. Pulsa el micrófono para dictar. (Activa el teclado si prefieres escribir).' }
    ];
  });
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState('');

  // VS Code WebSocket opcional
  const wsRef = useRef(null);
  useEffect(() => {
    if (!wsUrl) return;
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;
      ws.onopen = () => ws.send(JSON.stringify({ type: 'hello', from: 'assistant-ui' }));
      ws.onmessage = (ev) => { console.log('WS message:', ev.data); };
      ws.onerror = (e) => console.warn('WS error', e);
      ws.onclose = () => (wsRef.current = null);
      return () => ws.close();
    } catch (e) { console.warn('WS connect error', e); }
  }, [wsUrl]);

  useEffect(() => {
    localStorage.setItem('ASSISTANT_CHAT', JSON.stringify(messages));
  }, [messages]);

  // Inactividad → volver a landing
  const { reset } = useInactivity(30000, onBack, true);
  useEffect(() => {
    const h = () => reset();
    window.addEventListener('pointerdown', h);
    window.addEventListener('keydown', h);
    return () => { window.removeEventListener('pointerdown', h); window.removeEventListener('keydown', h); };
  }, [reset]);

  // Voz a texto
  const { supported: srOK, listening, start, stop } = useSpeechRecognition({
    lang: 'es-ES',
    onResult: (finalText) => {
      if (!finalText) return;
      setInput(prev => (prev ? prev + ' ' : '') + finalText);
      if (voiceOnly) {
        ask(finalText);
        setInput('');
      }
    }
  });

  const speak = (text, { rate = 1, pitch = 1, lang = 'es-ES' } = {}) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = rate; utt.pitch = pitch; utt.lang = lang;
    window.speechSynthesis.speak(utt);
  };

  async function ask(text) {
    if (!text.trim()) return;
    if (!apiKey && !openaiKey) { setError('Falta la API Key. Configura Gemini o OpenAI en ⚙️ Ajustes.'); return; }
    setError('');
    setThinking(true);
    const newHistory = [...messages, { role: 'user', text }];
    setMessages(newHistory);
    setInput('');

    const assistantIndex = newHistory.length;
    setMessages(prev => [...prev, { role: 'assistant', text: '' }]);

    let full = '';
    try {
      if (apiKey) {
        for await (const chunk of streamGemini({ apiKey, model, history: messages, userText: text, systemPrompt: GEMINI_SYSTEM })) {
          full += chunk;
          setMessages(prev => prev.map((m, i) => (i === assistantIndex ? { ...m, text: full } : m)));
        }
      } else if (openaiKey) {
        for await (const chunk of streamOpenAI({ apiKey: openaiKey, model: openaiModel, history: messages, userText: text })) {
          full += chunk;
          setMessages(prev => prev.map((m, i) => (i === assistantIndex ? { ...m, text: full } : m)));
        }
      } else if (ollamaUrl) {
        for await (const chunk of streamOllama({ baseUrl: ollamaUrl, model: ollamaModel, history: messages, userText: text })) {
          full += chunk;
          setMessages(prev => prev.map((m, i) => (i === assistantIndex ? { ...m, text: full } : m)));
        }
      }
      if (tts && full) {
        setSpeaking(() => true);
        speak(full, { lang: 'es-ES' });
        setTimeout(() => setSpeaking(false), Math.min(12000, Math.max(3000, full.length * 35)));
      }
      if (wsRef.current && full) {
        const blocks = extractCodeBlocks(full);
        if (blocks.length) wsRef.current.send(JSON.stringify({ type: 'codeBlocks', blocks }));
      }
    } catch (e) {
      if (openaiKey && apiKey) {
        try {
          for await (const chunk of streamOpenAI({ apiKey: openaiKey, model: openaiModel, history: messages, userText: text })) {
            full += chunk;
            setMessages(prev => prev.map((m, i) => (i === assistantIndex ? { ...m, text: full } : m)));
          }
        } catch (ee) {
          if (ollamaUrl) {
            try {
              for await (const chunk of streamOllama({ baseUrl: ollamaUrl, model: ollamaModel, history: messages, userText: text })) {
                full += chunk;
                setMessages(prev => prev.map((m, i) => (i === assistantIndex ? { ...m, text: full } : m)));
              }
            } catch (eee) {
              setError(eee.message);
            }
          } else {
            setError(ee.message);
          }
        }
      } else {
        setError(e.message);
      }
    } finally {
      setThinking(false);
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-slate-950 to-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950/70 backdrop-blur">
        <button onClick={onBack} className="text-slate-300 hover:text-white">⟵ Inicio</button>
        <div className="flex items-center gap-3">
          <ModeToggle voiceOnly={voiceOnly} setVoiceOnly={setVoiceOnly} srOK={srOK} />
          <button
            onClick={() => { window.speechSynthesis?.cancel(); setMessages([{ role: 'assistant', text: 'Chat reiniciado. ¿En qué puedo ayudarte ahora?' }]); }}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm"
          >
            <RotateCcw size={16} /> Reiniciar
          </button>
          <button onClick={onOpenSettings} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm">
            <Settings size={16} /> Ajustes
          </button>
        </div>
      </div>

      {/* Área superior con robot que "habla" */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/50">
        <div className="flex items-center">
          <ChatRobotAvatar talking={thinking || speaking} />
          <div className="flex-1 text-sm text-slate-300">
            {thinking ? 'Pensando...' : speaking ? 'Hablando...' : 'Listo para ayudarte por voz. Pulsa el micrófono para dictar.'}
          </div>
          <MicButton listening={listening} start={start} stop={stop} srOK={srOK} />
        </div>
      </div>

      {/* Mensajes */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col">
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'assistant' ? 'self-start' : 'self-end'}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 mb-3 ${m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-100 border border-slate-700'}`}>
              <MarkdownView text={m.text} />
            </div>
          </div>
        ))}
        {thinking && (
          <div className="self-start mt-2 text-slate-400 inline-flex items-center gap-2">
            <Loader2 className="animate-spin" size={16} /> Pensando...
          </div>
        )}
        {error && (<div className="mt-3 self-center text-red-400 text-sm bg-red-950/40 border border-red-900 px-3 py-2 rounded-lg max-w-xl">{error}</div>)}
      </div>

      {/* Input opcional (Solo se muestra en Voz + Teclado) */}
      {!voiceOnly && (
        <div className="p-3 border-t border-slate-800 bg-slate-950/80 backdrop-blur">
          <div className="max-w-4xl mx-auto flex items-center gap-2">
            <div className="relative flex-1">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input); } }}
                rows={2}
                placeholder="Escribe tu duda de programación... (Enter para enviar)"
                className="w-full resize-none rounded-2xl bg-slate-900 border border-slate-700 focus:border-cyan-500 outline-none px-4 py-3"
              />
              <div className="absolute right-2 bottom-2 text-xs text-slate-500">Enter para enviar</div>
            </div>
          </div>
          <div className="max-w-4xl mx-auto mt-2 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <button
                onClick={() => { const nv = !tts; if (!nv) window.speechSynthesis?.cancel(); setTts(nv); }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700"
                title="Activar/Desactivar lectura en voz alta"
              >
                {tts ? 'TTS On' : 'TTS Off'}
              </button>
            </div>
            <div>Inactividad: 30s → vuelve a Inicio</div>
          </div>
        </div>
      )}
    </div>
  );
}
