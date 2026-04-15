import React from 'react';
import { MetricData } from '@/lib/types';

interface MetricCardsProps {
  data: MetricData[];
}

export function MetricCards({ data }: MetricCardsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {data.map((metric, i) => (
        <div 
          key={i} 
          className="bg-white rounded-lg p-4 shadow-sm border border-[var(--pwc-gray-mid)] border-t-4 border-t-[var(--pwc-red)]"
        >
          <div className="text-xs font-medium text-[var(--pwc-gray-dark)] uppercase tracking-wider mb-1">
            {metric.label}
          </div>
          <div className={`text-2xl font-bold ${metric.isPrimary ? 'text-[var(--pwc-red)]' : 'text-[var(--pwc-black)]'}`}>
            {metric.value}
          </div>
        </div>
      ))}
    </div>
  );
}
