
import React from 'react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { PricePoint } from '../types';

interface PriceChartProps {
  data: PricePoint[];
  color?: string;
}

const PriceChart: React.FC<PriceChartProps> = ({ data, color = "#3b82f6" }) => {
  const prices = data.map(d => d.price);
  const minPrice = Math.min(...prices) * 0.98;
  const maxPrice = Math.max(...prices) * 1.02;

  /**
   * Custom dot renderer to add a pulsing effect to the last (live) point
   */
  const renderDot = (props: any) => {
    const { cx, cy, index } = props;
    if (index === data.length - 1) {
      return (
        <g key={`live-dot-${index}`}>
          {/* Subtle outer ping effect */}
          <circle 
            cx={cx} 
            cy={cy} 
            r={10} 
            fill={color} 
            className="animate-ping opacity-30" 
          />
          {/* Central active core */}
          <circle 
            cx={cx} 
            cy={cy} 
            r={5} 
            fill={color} 
            stroke="#fff" 
            strokeWidth={2} 
            className="animate-pulse"
          />
        </g>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-72 mt-4 relative">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.15}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="day" 
            tickFormatter={(val) => `D${val}`}
            stroke="#94a3b8"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            minTickGap={30}
          />
          <YAxis 
            domain={[minPrice, maxPrice]} 
            hide
          />
          <Tooltip 
            contentStyle={{ 
              borderRadius: '12px', 
              border: 'none', 
              boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
              fontSize: '12px',
              fontWeight: 'bold'
            }}
            formatter={(value: number) => [`¥${value.toLocaleString()}`, 'Price']}
            labelFormatter={(label) => `Day ${label}`}
          />
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke={color} 
            strokeWidth={4}
            fillOpacity={1} 
            fill="url(#colorPrice)"
            animationDuration={800}
            isAnimationActive={true}
            dot={renderDot}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PriceChart;
