'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  generateMockCampaignData,
  calculateMetrics,
  getChartData,
  type CampaignData,
} from '@/lib/mock-data';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import {
  Eye,
  MousePointer,
  Target,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Activity,
  BarChart3,
} from 'lucide-react';
import MetricsCards from './metrics-cards';
import PerformanceCharts from './performance-charts';
import DashboardFilters from './dashboard-filters';

export default function DashboardOverview() {
  const [campaignData, setCampaignData] = useState<CampaignData[]>([]);
  const [filteredData, setFilteredData] = useState<CampaignData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChannel, setSelectedChannel] = useState<string>('all');

  useEffect(() => {
    // Simulate loading data
    setTimeout(() => {
      const data = generateMockCampaignData();
      setCampaignData(data);
      setFilteredData(data);
      setLoading(false);
    }, 1000);
  }, []);

  const handleFilterChange = (filters: any) => {
    let filtered = [...campaignData];

    const channel = (filters.channel ?? 'all').toLowerCase();
    console.log('Channel recebido nos filtros:', filters.channel);
    console.log('Channel normalizado:', channel);
    setSelectedChannel(channel);

    if (filters.dateRange?.from && filters.dateRange?.to) {
      filtered = filtered.filter((item) => {
        const itemDate = new Date(item.date);
        return (
          itemDate >= filters.dateRange.from && itemDate <= filters.dateRange.to
        );
      });
    }

    if (channel && channel !== 'all') {
      filtered = filtered.filter(
        (item) => (item.channel ?? '').toLowerCase() === channel
      );
    }

    if (filters.client && filters.client !== 'all') {
      filtered = filtered.filter((item) => item.client === filters.client);
    }

    if (filters.status && filters.status !== 'all') {
      filtered = filtered.filter((item) => item.status === filters.status);
    }

    setFilteredData(filtered);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 bg-muted rounded loading-skeleton w-24" />
                <div className="h-4 w-4 bg-muted rounded loading-skeleton" />
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded loading-skeleton w-20 mb-2" />
                <div className="h-3 bg-muted rounded loading-skeleton w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="h-6 bg-muted rounded loading-skeleton w-40" />
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-muted rounded loading-skeleton" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div className="h-6 bg-muted rounded loading-skeleton w-40" />
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-muted rounded loading-skeleton" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
  console.log('selectedChannel atual:', selectedChannel, 'hideCostMetrics:', selectedChannel === 'gam')

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Visão geral das suas campanhas de marketing digital
          </p>
        </div>
      </div>

      <DashboardFilters
        data={campaignData}
        onFilterChange={handleFilterChange}
        propsChannel={selectedChannel}
      />

      <MetricsCards
        data={filteredData}
        hideCostMetrics={selectedChannel === 'gam'}
      />

      <PerformanceCharts data={filteredData} />
    </div>
  );
}
