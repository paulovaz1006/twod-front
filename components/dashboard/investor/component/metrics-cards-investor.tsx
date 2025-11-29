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
}

export default function MetricsCardsInvestor({ data }: any) {
   const cards = [
    {
      title: 'Investimento total',
      value: formatCurrency(data.totalInvestment),
      icon: Eye,
      // trend: '+12.5%',
      // trendUp: true,
      // description: 'vs. período anterior',
    },
    {
      title: 'Total para retirada',
      value: formatCurrency(data.totalWithdraw),
      icon: MousePointer,
      trend: '+8.2%',
      trendUp: true,
      description: 'vs. período anterior',
    },
    {
      title: 'Lucro',
      value: formatCurrency(data.profit),
      icon: Target,
      trend: '+15.3%',
      trendUp: true,
      description: 'vs. período anterior',
    },
    {
      title: 'Resultado do mês',
      value: formatCurrency(data.resultMonth),
      icon: DollarSign,
      trend: '-3.1%',
      trendUp: false,
      description: 'vs. período anterior',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => (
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
