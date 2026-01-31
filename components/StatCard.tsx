
import React from 'react';

interface StatCardProps {
  label: string;
  value: string;
  trend?: 'up' | 'down';
  prefix?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, trend, prefix }) => {
  return (
    <div className="bg-slate-800/40 border border-white/5 p-3 md:p-4 rounded-2xl backdrop-blur-md">
      <p className="text-slate-500 text-[8px] md:text-[9px] font-black uppercase tracking-[0.2em] mb-1.5">{label}</p>
      <div className="flex items-baseline gap-1">
        {prefix && <span className="text-slate-400 text-xs font-medium">{prefix}</span>}
        <p className={`text-sm md:text-lg font-black tracking-tight ${trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-rose-400' : 'text-slate-100'}`}>
          {value}
        </p>
      </div>
    </div>
  );
};
