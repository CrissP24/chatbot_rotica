import { useEffect, useRef, useState } from 'react';

export function useSpeechRecognition({ lang = 'es-ES', onResult, onEnd } = {}) {
  const recRef = useRef(null);
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setSupported(false);
      return;
    }
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = lang;

    rec.onresult = (e) => {
      let final = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) final += res[0].transcript + ' ';
      }
      if (final && onResult) onResult(final.trim());
    };
    rec.onend = () => {
      setListening(false);
      onEnd && onEnd();
    };
    rec.onerror = () => setListening(false);
    recRef.current = rec;
  }, [lang, onResult, onEnd]);

  const start = () => {
    if (!recRef.current) return;
    try { recRef.current.start(); setListening(true); } catch {}
  };
  const stop = () => { try { recRef.current && recRef.current.stop(); } catch {} };
  return { supported, listening, start, stop };
}
