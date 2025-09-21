export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'user' | 'manager';
  createdAt: Date;
  lastLogin?: Date;
}

export interface Campaign {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'completed' | 'draft';
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  roas: number;
  startDate: Date;
  endDate?: Date;
  createdBy: string;
  updatedAt: Date;
}

export interface Site {
  id: string;
  name: string;
  url: string;
  status: 'active' | 'inactive' | 'pending';
  traffic: number;
  revenue: number;
  conversion: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  members: User[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CurrencyRate {
  rate: number;
  change: number;
  trend: 'up' | 'down';
}

export interface CurrencyRates {
  usd: CurrencyRate;
  eur: CurrencyRate;
}
