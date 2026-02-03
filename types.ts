
export interface PricePoint {
  day: number;
  price: number;
}

export interface ValuationPoint {
  day: number;
  price: number;
  valuation: number;
}

export interface NewsItem {
  day: number;
  dateStr: string;
  artistId?: string; // Added to link news to specific artists
  category: 'SNS' | 'EVENT' | 'CHART' | 'RELEASE' | 'MARKET';
  headline: string;
  description: string;
  impact: number;
  isPositive: boolean;
  pros?: string[];
  cons?: string[];
}

export interface ArtistProfile {
  location: string;
  yearsActive: number;
  phase: '成長初期' | '拡大期' | '安定期';
  monthlyPlays: number;
  followers: number;
}

export interface Artist {
  id: string;
  name: string;
  genre: string;
  basePrices: number[];
  initialEvents: {
    category: NewsItem['category'];
    headline: string;
    description: string;
  }[];
  description: string;
  image: string;
  profile: ArtistProfile;
}

export interface Holding {
  shares: number;
  avgPrice: number;
}

export interface Portfolio {
  balance: number;
  holdings: { [artistId: string]: Holding };
}

export interface ArtistMarketState {
  prices: PricePoint[];
  news: NewsItem[];
}

export interface MarketState {
  currentDay: number;
  currentDate: string;
  artists: { [id: string]: ArtistMarketState };
}

export interface DecisionRecord {
  id: string;
  dateStr: string;
  artistId: string;
  type: 'BUY' | 'SELL' | 'SKIP';
  amount: number;
  priceAtDecision: number;
  reason: string;
  decisionTimeMs: number;
}

export interface FeedbackItem {
  decision: DecisionRecord;
  periodDays: number;
  currentPrice: number;
  valuationAtResult: number;
  pctChange: number;
  peerBuyPct: number;
}
