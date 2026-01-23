'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateMetrics, type CampaignData } from '@/lib/mock-data';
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

interface MetricsCardsProps {
  data: CampaignData[];
  hideCostMetrics?: boolean;
}

export default function MetricsCards({ data, hideCostMetrics }: MetricsCardsProps) {
  const metrics = calculateMetrics(data);
  console.log("hideCostMetrics", hideCostMetrics)
  const cards = [
    {
      key: 'impressions',
      title: 'Impressões Totais',
      value: formatNumber(metrics.totalImpressions),
      icon: Eye,
      trend: '+12.5%',
      trendUp: true,
      description: 'vs. período anterior',
    },
    {
      key: 'clicks',
      title: 'Cliques Totais',
      value: formatNumber(metrics.totalClicks),
      icon: MousePointer,
      trend: '+8.2%',
      trendUp: true,
      description: 'vs. período anterior',
    },
    {
      key: 'conversions',
      title: 'Conversões',
      value: formatNumber(metrics.totalConversions),
      icon: Target,
      trend: '+15.3%',
      trendUp: true,
      description: 'vs. período anterior',
    },
    {
      key: 'cost',
      title: 'Custo Total',
      value: formatCurrency(metrics.totalCost),
      icon: DollarSign,
      trend: '-3.1%',
      trendUp: false,
      description: 'vs. período anterior',
    },
    {
      key: 'ctr',
      title: 'CTR Médio',
      value: formatPercentage(metrics.avgCtr),
      icon: Activity,
      trend: '+0.8%',
      trendUp: true,
      description: 'vs. período anterior',
    },
    {
      key: 'cpc',
      title: 'CPC Médio',
      value: formatCurrency(metrics.avgCpc),
      icon: BarChart3,
      trend: '-5.2%',
      trendUp: false,
      description: 'vs. período anterior',
    },
    {
      key: 'cpa',
      title: 'CPA Médio',
      value: formatCurrency(metrics.avgCpa),
      icon: Target,
      trend: '-2.4%',
      trendUp: false,
      description: 'vs. período anterior',
    },
    {
      key: 'roi',
      title: 'ROI Médio',
      value: formatPercentage(metrics.avgRoi),
      icon: TrendingUp,
      trend: '+18.7%',
      trendUp: true,
      description: 'vs. período anterior',
    },
  ];

  const visibleCards = hideCostMetrics
    ? cards.filter((card) => !['cost', 'cpc', 'cpa', 'roi'].includes(card.key))
    : cards;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {visibleCards.map((card, index) => (
        <Card
          key={index}
          className="metric-card hover:shadow-lg transition-all duration-200"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              {card.trendUp ? (
                <TrendingUp className="h-3 w-3 text-green-500" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-500" />
              )}
              <span
                className={card.trendUp ? 'text-green-500' : 'text-red-500'}
              >
                {card.trend}
              </span>
              <span>{card.description}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
