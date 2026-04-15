import React from 'react';
import { OHLCVData } from '@/lib/types';

interface OHLCVTableProps {
  data: OHLCVData[];
}

export function OHLCVTable({ data }: OHLCVTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-[var(--pwc-gray-mid)]">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-white uppercase bg-[var(--pwc-black)]">
          <tr>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3 text-right">Open</th>
            <th className="px-4 py-3 text-right">High</th>
            <th className="px-4 py-3 text-right">Low</th>
            <th className="px-4 py-3 text-right">Close</th>
            <th className="px-4 py-3 text-right">Volume</th>
            <th className="px-4 py-3 text-right">Change %</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr 
              key={i} 
              className={`border-b border-[var(--pwc-gray-mid)] hover:bg-[var(--pwc-red-light)] transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-[var(--pwc-gray-light)]'}`}
            >
              <td className="px-4 py-3 font-medium text-[var(--pwc-black)]">{row.date}</td>
              <td className="px-4 py-3 text-right">${row.open.toFixed(2)}</td>
              <td className="px-4 py-3 text-right">${row.high.toFixed(2)}</td>
              <td className="px-4 py-3 text-right">${row.low.toFixed(2)}</td>
              <td className="px-4 py-3 text-right font-semibold">${row.close.toFixed(2)}</td>
              <td className="px-4 py-3 text-right">{row.volume.toLocaleString()}</td>
              <td className={`px-4 py-3 text-right font-bold ${row.changePercent >= 0 ? 'text-green-600' : 'text-[var(--pwc-red)]'}`}>
                {row.changePercent > 0 ? '+' : ''}{row.changePercent.toFixed(2)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
