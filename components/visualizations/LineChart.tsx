import React from 'react';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { LineChartData } from '@/lib/types';

interface LineChartProps {
  data: LineChartData[];
}

const COLORS = ['var(--pwc-red)', 'var(--pwc-black)', 'var(--pwc-gray-dark)', '#D93954', '#E03B24'];

export function LineChart({ data }: LineChartProps) {
  if (!data || data.length === 0) return null;

  // Extract all keys except 'date' to create lines
  const keys = Object.keys(data[0]).filter(key => key !== 'date');

  return (
    <div className="w-full h-[260px] bg-white p-4 rounded-lg border border-[var(--pwc-gray-mid)] shadow-sm">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--pwc-gray-mid)" opacity={0.5} />
          <XAxis 
            dataKey="date" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: 'var(--pwc-gray-dark)' }} 
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: 'var(--pwc-gray-dark)' }}
            tickFormatter={(val) => `$${val}`}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'white', 
              borderRadius: '8px', 
              border: '1px solid var(--pwc-gray-mid)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
            itemStyle={{ fontWeight: 'bold' }}
            labelStyle={{ color: 'var(--pwc-gray-dark)', fontWeight: 'bold', marginBottom: '4px' }}
            formatter={(value: any, name: any) => [`$${Number(value).toFixed(2)}`, name]}
          />
          <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
          {keys.map((key, index) => (
            <Line 
              key={key}
              type="monotone" 
              dataKey={key} 
              name={key.toUpperCase()}
              stroke={COLORS[index % COLORS.length]} 
              strokeWidth={3} 
              dot={{ r: 4, fill: 'white', stroke: COLORS[index % COLORS.length], strokeWidth: 2 }}
              activeDot={{ r: 6, fill: COLORS[index % COLORS.length], stroke: 'white', strokeWidth: 2 }}
            />
          ))}
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}
