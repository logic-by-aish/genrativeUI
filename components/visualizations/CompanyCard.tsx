import React, { useState } from 'react';
import { CompanyData } from '@/lib/types';

interface CompanyCardProps {
  data: CompanyData;
}

export function CompanyCard({ data }: CompanyCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-lg border border-[var(--pwc-gray-mid)] shadow-sm overflow-hidden">
      <div className="p-5 border-b border-[var(--pwc-gray-mid)]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-2xl font-bold text-[var(--pwc-black)]">{data.name}</h2>
          <span className="px-3 py-1 bg-[var(--pwc-red)] text-white text-sm font-mono rounded-md">
            {data.ticker}
          </span>
        </div>
        
        <div className="relative">
          <p className={`text-[var(--pwc-gray-dark)] text-sm leading-relaxed ${expanded ? '' : 'line-clamp-3'}`}>
            {data.description}
          </p>
          <button 
            onClick={() => setExpanded(!expanded)}
            className="text-[var(--pwc-red)] text-sm font-medium mt-2 hover:underline focus:outline-none"
          >
            {expanded ? 'Read less' : 'Read more'}
          </button>
        </div>
      </div>
      
      <div className="bg-[var(--pwc-gray-light)] p-5">
        <h3 className="text-xs font-bold text-[var(--pwc-gray-dark)] uppercase tracking-wider mb-3">Key Metrics</h3>
        <div className="grid grid-cols-2 gap-y-4 gap-x-6">
          {Object.entries(data.metrics).map(([key, value]) => (
            <div key={key} className="flex flex-col">
              <span className="text-xs text-[var(--pwc-gray-dark)] mb-1">{key}</span>
              <span className="text-sm font-semibold text-[var(--pwc-black)]">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
