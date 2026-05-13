export interface HistoricalData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface QuoteSummary {
  price?: {
    regularMarketPrice?: number;
    regularMarketChangePercent?: number;
    marketCap?: number;
  };
  summaryDetail?: {
    revenue?: number;
    trailingPE?: number;
  };
  financialData?: {
    totalRevenue?: number;
    revenueGrowth?: number;
    returnOnEquity?: number;
  };
}

export interface NewsItem {
  uuid: string;
  title: string;
  publisher: string;
  link: string;
  providerPublishTime: number;
  type: string;
}
