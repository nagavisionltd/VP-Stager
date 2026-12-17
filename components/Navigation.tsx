import React from 'react';

interface NavigationProps { credits: number; onReset: () => void; }

export const Navigation: React.FC<NavigationProps> = ({ credits, onReset }) => (
  <nav className="fixed top-0 inset-x-0 z-50 bg-[#10110f]/90 backdrop-blur-xl border-b border-white/10 px-6 py-4">
    <div className="max-w-7xl mx-auto flex justify-between items-center">
      <button onClick={onReset} className="flex items-center gap-3 group">
        <span className="w-9 h-9 rounded-xl bg-[#d5fa62] text-[#171914] flex items-center justify-center font-black text-sm">VP</span>
        <span className="text-white font-semibold tracking-tight">STAGER<span className="text-[#d5fa62]">.</span></span>
      </button>
      <div className="flex items-center gap-5">
        <span className="text-xs text-white/45">{credits.toLocaleString()} demo credits</span>
        <span className="hidden sm:inline text-[10px] tracking-[.16em] uppercase text-white/35">Creative workspace</span>
      </div>
    </div>
  </nav>
);
