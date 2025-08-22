import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Play } from 'lucide-react';

export default function RobotFaceFull({ speaking = false, onStart, onOpenSettings }) {
  const containerRef = useRef(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handler = (e) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;
      setEyeOffset({
        x: Math.max(-6, Math.min(6, dx * 20)),
        y: Math.max(-6, Math.min(6, dy * 20)),
      });
    };
    window.addEventListener('mousemove', handler, { passive: true });
    return () => window.removeEventListener('mousemove', handler);
  }, []);

  return (
    <div ref={containerRef} className="relative w-screen h-screen overflow-hidden flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-black">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 12 }}
        className="relative w-[min(90vw,700px)] aspect-square rounded-[3rem] bg-gradient-to-br from-slate-800 to-slate-900 shadow-2xl border border-slate-700 flex items-center justify-center"
      >
        <div className="w-[82%] h-[72%] rounded-[2rem] bg-black/60 border border-slate-600 relative overflow-hidden">
          {/* Ojos */}
          <div className="absolute inset-0 flex items-center justify-around px-6">
            {[0,1].map(i => (
              <motion.div
                key={i}
                className="w-20 h-20 md:w-24 md:h-24 bg-cyan-400/90 rounded-full shadow-lg"
                animate={{ x: eyeOffset.x, y: [eyeOffset.y, eyeOffset.y + 3, eyeOffset.y], filter: ['brightness(1)','brightness(1.35)','brightness(1)'] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
              />
            ))}
          </div>
          {/* Boca */}
          <motion.div
            className="absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full bg-cyan-300/80"
            style={{ height: speaking ? 14 : 6, width: speaking ? 160 : 80 }}
            animate={ speaking ? { width: [90, 150, 110, 160, 100, 140], height: [10, 18, 12, 16, 10] } : { width: [70, 90, 70] } }
            transition={{ repeat: Infinity, duration: speaking ? 0.6 : 2.2 }}
          />
        </div>
      </motion.div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        className="absolute bottom-10 px-6 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-semibold shadow-xl flex items-center gap-2"
        onClick={onStart}
      >
        <Play size={18} /> Start
      </motion.button>
      <div className="absolute top-4 right-4">
        <button onClick={onOpenSettings} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700">
          <Settings size={18} /> Ajustes
        </button>
      </div>
    </div>
  );
}
