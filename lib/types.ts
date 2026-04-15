export interface Message {
  id: string;
  role: 'user' | 'agent';
  content: string;
  visualization?: VisualizationData;
  isStreaming?: boolean;
}

export type VisualizationType = 'ohlcv_table' | 'metric_cards' | 'line_chart' | 'company_card' | 'mixed';

export interface VisualizationData {
  type: VisualizationType;
  title: string;
  data: any;
}

export interface OHLCVData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  changePercent: number;
}

export interface MetricData {
  label: string;
  value: string | number;
  isPrimary?: boolean;
}

export interface LineChartData {
  date: string;
  [key: string]: string | number;
}

export interface CompanyData {
  name: string;
  ticker: string;
  description: string;
  metrics: Record<string, string | number>;
}
