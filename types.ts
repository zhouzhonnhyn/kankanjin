
export type Language = 'zh' | 'en';
export type Currency = 'USD' | 'CNY';
export type WeightUnit = 'g' | 'oz';
export type TimeRange = 'live' | '1d' | '7d';

export interface PriceDataPoint {
  time: string;
  timestamp: number;
  price: number;
}

export interface MetalInfo {
  id: 'gold' | 'silver';
  name: string;
  symbol: string;
  currentPrice: number;
  change24h: number;
  changePercent24h: number;
  high24h: number;
  low24h: number;
  history: PriceDataPoint[];
}

export interface MarketInsight {
  summary: string;
  sentiment: 'bullish' | 'bearish' | 'neutral';
  sources: { title: string; uri: string }[];
}
