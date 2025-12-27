
export interface Coin {
  id: string;
  year: string;
  country: string;
  denomination: string;
  mintMark?: string;
  condition: string;
  quantity: number;
  description?: string;
  metalContent?: string; 
  purity?: string;      
  series?: string;      
  theme?: string;       
  setName?: string;       
  design?: string;        
  skuId?: string;         
  purchasedFrom?: string; 
  certification?: {
    service: string;      
    serialNumber: string; 
    grade: string;        
  };
  numistaId?: number;
  mintage?: number;
  weight?: number;    
  diameter?: number;  
  thickness?: number; 
  dateAdded: string;
  datePurchased?: string;
  purchaseCost?: number;
  estimatedValueMin?: number;
  estimatedValueMax?: number;
  faceValueUSD?: number; 
  currency: string;
  valuationDate?: string;
  valuationNotes?: string;
  sources?: Source[];
  potentialVariety?: {
    name: string;        
    description: string; 
    estimatedValue: string; 
  };
  analysis?: string; 
  imageUrlUrl?: string; 
  imageUrlObverse?: string; 
  imageUrlReverse?: string; 
  lastInventoried?: string; 
  inventoryStatus?: 'ACCOUNTED' | 'MISSING' | 'UNCHECKED';
  inventoryNotes?: string;
}

export interface WishlistItem {
  id: string;
  year?: string;
  country: string;
  denomination: string;
  series?: string;
  design?: string;
  targetCondition?: string; 
  maxPrice?: number; 
  notes?: string;
  priority: 'High' | 'Medium' | 'Low';
}

export interface Source {
  title: string;
  uri: string;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  COLLECTION = 'COLLECTION',
  ADD_COINS = 'ADD_COINS',
  INVENTORY = 'INVENTORY',
  WISHLIST = 'WISHLIST'
}

export interface SortConfig {
  key: keyof Coin | 'grade';
  direction: 'asc' | 'desc';
}
