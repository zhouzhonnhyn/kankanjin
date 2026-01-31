
import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { PriceDataPoint } from '../types';

interface MetalChartProps {
  data: PriceDataPoint[];
  color: string;
  currencySymbol: string;
}

const CustomTooltip = ({ active, payload, label, currencySymbol }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 border border-white/10 p-2 md:p-3 rounded-xl shadow-2xl backdrop-blur-md">
        <p className="text-slate-500 text-[9px] mb-1 font-black uppercase">{label}</p>
        <p className="text-white font-black text-sm md:text-lg">
          {currencySymbol}{payload[0].value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
      </div>
    );
  }
  return null;
};

export const MetalChart: React.FC<MetalChartProps> = ({ data, color, currencySymbol }) => {
  const prices = data.map(d => d.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const domain = data.length > 0 ? [min * 0.999, max * 1.001] : [0, 100];

  return (
    <div className="w-full h-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`colorPrice-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.4}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
          <XAxis 
            dataKey="time" 
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#475569', fontSize: 9, fontWeight: 900 }}
            minTickGap={30}
            interval="preserveStartEnd"
          />
          <YAxis hide domain={domain} />
          <Tooltip content={<CustomTooltip currencySymbol={currencySymbol} />} cursor={{ stroke: '#475569', strokeWidth: 1 }} />
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke={color} 
            strokeWidth={3}
            fillOpacity={1} 
            fill={`url(#colorPrice-${color})`} 
            animationDuration={1000}
            isAnimationActive={true}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
