import React from 'react';
import { VisualizationData } from '@/lib/types';
import { OHLCVTable } from './OHLCVTable';
import { MetricCards } from './MetricCards';
import { LineChart } from './LineChart';
import { CompanyCard } from './CompanyCard';

interface VisualizationRendererProps {
  visualization: VisualizationData;
}

export function VisualizationRenderer({ visualization }: VisualizationRendererProps) {
  const renderContent = () => {
    switch (visualization.type) {
      case 'ohlcv_table':
        return <OHLCVTable data={visualization.data} />;
      case 'metric_cards':
        return <MetricCards data={visualization.data} />;
      case 'line_chart':
        return <LineChart data={visualization.data} />;
      case 'company_card':
        return <CompanyCard data={visualization.data} />;
      case 'mixed':
        // Handle mixed visualization if needed
        return <div className="p-4 bg-white border border-[var(--pwc-gray-mid)] rounded-lg">Mixed visualization not fully implemented</div>;
      default:
        return <div className="p-4 bg-white border border-[var(--pwc-gray-mid)] rounded-lg text-red-500">Unknown visualization type: {visualization.type}</div>;
    }
  };

  return (
    <div className="mb-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="bg-white rounded-lg shadow-sm border border-[var(--pwc-gray-mid)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--pwc-gray-mid)] border-l-4 border-l-[var(--pwc-red)] bg-white">
          <h3 className="font-semibold text-[var(--pwc-black)]">{visualization.title}</h3>
        </div>
        <div className="p-4 bg-[var(--pwc-gray-light)]">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
