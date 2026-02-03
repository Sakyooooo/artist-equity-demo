
import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { ValuationPoint } from '../types';

interface PortfolioChartProps {
  data: ValuationPoint[];
}

const PortfolioChart: React.FC<PortfolioChartProps> = ({ data }) => {
  return (
    <div className="w-full h-32 mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#60a5fa" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <Tooltip 
            contentStyle={{ 
              borderRadius: '8px', 
              border: 'none', 
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              backgroundColor: '#1e293b',
              color: '#fff',
              fontSize: '10px'
            }}
            itemStyle={{ color: '#fff' }}
            formatter={(value: number, name: string) => [
              `¥${value.toFixed(0)}`, 
              name === 'valuation' ? '資産額' : 'アーティスト価格'
            ]}
            labelFormatter={(label) => `Day ${label}`}
          />
          <Area 
            type="monotone" 
            dataKey="valuation" 
            stroke="#60a5fa" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorVal)" 
            isAnimationActive={false}
          />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#94a3b8" 
            strokeWidth={1}
            strokeDasharray="3 3"
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PortfolioChart;
