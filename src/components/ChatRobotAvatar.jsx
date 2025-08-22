import React from 'react';
import { motion } from 'framer-motion';

export default function ChatRobotAvatar({ talking }) {
  return (
    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 relative overflow-hidden mr-3 flex-shrink-0">
      <div className="absolute inset-0 flex items-center justify-around">
        <motion.div className="w-5 h-5 bg-cyan-400/90 rounded-full" animate={{ scale: talking ? [1, 1.15, 1] : [1, 1, 1] }} transition={{ repeat: Infinity, duration: talking ? 0.7 : 2 }} />
        <motion.div className="w-5 h-5 bg-cyan-400/90 rounded-full" animate={{ scale: talking ? [1, 1.15, 1] : [1, 1, 1] }} transition={{ repeat: Infinity, duration: talking ? 0.7 : 2, delay: 0.2 }} />
      </div>
      <motion.div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-cyan-300/80 rounded-full" animate={ talking ? { width: [18, 28, 14, 26], height: [4, 10, 6, 8] } : { width: [18, 22, 18], height: [4, 6, 4] } } transition={{ repeat: Infinity, duration: talking ? 0.6 : 1.8 }} style={{ width: 20, height: 5 }} />
    </div>
  );
}
