'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import {
  Eye,
  DollarSign,
  TrendingUp,
  Activity,
  BarChart3,
  MousePointer,
  Percent,
} from 'lucide-react';

interface MetricsCardsProps {
  data: any[];
  hideCostMetrics?: boolean;
}

const GAIN_KEYS = ['revenue', 'profit', 'roi'];
const COST_KEYS = ['investment'];

const CARD_ICONS: Record<string, any> = {
  revenue: DollarSign,
  investment: TrendingUp,
  profit: TrendingUp,
  roi: Percent,
  cpc: MousePointer,
  ctr: Activity,
  cpm: BarChart3,
  ecpm: BarChart3,
  impressions: Eye,
};

function getValueColor(key: string, rawValue: number): string {
  if (GAIN_KEYS.includes(key)) {
    return rawValue < 0 ? 'text-red-600' : 'text-green-600';
  }
  if (COST_KEYS.includes(key)) {
    return 'text-red-600';
  }
  return '';
}

// Desired card order
const MONEY_KEYS = ['investment', 'revenue', 'profit', 'roi'];
const OPS_KEYS = ['cpc', 'ctr', 'impressions', 'ecpm'];

export default function MetricsCards({ data, hideCostMetrics }: MetricsCardsProps) {
  const byKey = Object.fromEntries(data.map((m) => [m.key, m]));

  const buildCard = (metrics: any) => {
    if (!metrics) return null;
    const formatted =
      metrics.format === null
        ? formatNumber(Number(metrics.value))
        : metrics.format === 'currency'
        ? formatCurrency(Number(metrics.value))
        : formatPercentage(Number(metrics.value));
    const Icon = CARD_ICONS[metrics.key] ?? Eye;
    const colorClass = getValueColor(metrics.key, Number(metrics.value));
    return { key: metrics.key, title: metrics.title, value: formatted, rawValue: Number(metrics.value), Icon, colorClass };
  };

  const moneyCards = MONEY_KEYS.map((k) => buildCard(byKey[k])).filter(Boolean);
  const opsCards = OPS_KEYS.map((k) => buildCard(byKey[k])).filter(Boolean);

  const renderCard = (card: ReturnType<typeof buildCard>, index: number) => {
    if (!card) return null;
    return (
      <Card
        key={card.key ?? index}
        className="metric-card hover:shadow-lg transition-all duration-200"
      >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {card.title}
          </CardTitle>
          <card.Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${card.colorClass}`}>{card.value}</div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-4">
      {/* Linha 1 – Financeiro */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {moneyCards.map((card, i) => renderCard(card, i))}
      </div>
      {/* Linha 2 – Operacional */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {opsCards.map((card, i) => renderCard(card, i))}
      </div>
    </div>
  );
}
