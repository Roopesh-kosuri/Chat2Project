import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverEffect?: boolean;
  id?: string;
  key?: React.Key;
}

export function GlassCard({ children, className = '', onClick, hoverEffect = true, id }: GlassCardProps) {
  return (
    <div
      id={id}
      onClick={onClick}
      className={`rounded-2xl bg-zinc-900/70 border border-zinc-800/80 backdrop-blur-xl transition-all duration-200 ${
        hoverEffect ? 'hover:border-zinc-700/80 hover:bg-zinc-900/90 hover:shadow-2xl hover:shadow-emerald-950/10' : ''
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
