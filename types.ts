export interface Coin {
  id: string;
  year: string;
  country: string;
  denomination: string;
  mintMark?: string;
  condition: string;
  quantity: number;
  description?: string;
  
  // Metal/Series Data
  metalContent?: string; // e.g. "Silver", "Gold", "Clad"
  purity?: string;      // e.g. ".999", "90%"
  series?: string;      // e.g. "American Eagle", "Morgan Dollar"

  dateAdded: string;
  
  // Acquisition Data
  datePurchased?: string;
  purchaseCost?: number;

  // Valuation data
  estimatedValueMin?: number;
  estimatedValueMax?: number;
  faceValueUSD?: number; // Exchange rate value
  currency: string;
  valuationDate?: string;
  valuationNotes?: string;
  sources?: Source[];

  // Deep Analysis & Media
  analysis?: string; // AI generated report on history/symbolism
  imageUrl?: string; // URL to an image of the coin
}

export interface Source {
  title: string;
  uri: string;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  COLLECTION = 'COLLECTION',
  ADD_COINS = 'ADD_COINS'
}

export interface SortConfig {
  key: keyof Coin;
  direction: 'asc' | 'desc';
}