'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateMetrics, type CampaignData } from '@/lib/mock-data';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  data: any;
  rounds: any[];
  selectedRound: string;
  onRoundChange: (value: string) => void;
}

export default function MetricsCardsInvestor({ 
  data, 
  rounds, 
  selectedRound, 
  onRoundChange 
}: MetricsCardsProps) {
  const selectedRoundData = rounds.find(round => String(round.round_id) === selectedRound) || rounds[0] || {};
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
      title: 'Rentabilidate % mês',
      value: data.profitabilityPercentMonth,
      icon: Eye,
      // trend: '+12.5%',
      // trendUp: true,
      // description: 'vs. período anterior',
    },
    {
      title: 'Rentabilidade % Total Acumulada',
      value: data.profitabilityPercentTotal || 0,
      icon: Eye,
      // trend: '+12.5%',
      // trendUp: true,
      // description: 'vs. período anterior',
    },
    {
      title: 'Lucro ciclo',
      value: formatCurrency(selectedRoundData.resultado_total || 0),
      icon: Target,
      // trend: '+15.3%',
      // trendUp: true,
      // description: '',
    },
    {
      title: 'Lucro total',
      value: formatCurrency(data.profitTotal),
      icon: Target,
      // trend: '+15.3%',
      // trendUp: true,
      // description: '',
    },
    {
      title: 'Retiradas Disponivel',
      value: formatCurrency(data.totalWithdrawAvailable),
      icon: DollarSign,
      // trend: '-3.1%',
      // trendUp: false,
      // description: 'vs. período anterior',
    },
    {
      title: 'Retiradas Totais',
      value: formatCurrency(data.totalWithdraw),
      icon: DollarSign,
      // trend: '-3.1%',
      // trendUp: false,
      // description: 'vs. período anterior',
    },
    {
      title: 'Resultado do mês',
      value: formatCurrency(data.resultMonth),
      icon: DollarSign,
      // trend: '-3.1%',
      // trendUp: false,
      // description: 'vs. período anterior',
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
            {card.title === 'Lucro ciclo' && rounds.length > 0 && (
              <div className="mb-3">
                <Select value={selectedRound} onValueChange={onRoundChange}>
                  <SelectTrigger className="w-full h-8 text-xs">
                    <SelectValue placeholder="Selecione a rodada" />
                  </SelectTrigger>
                  <SelectContent>
                    {rounds.map((round) => (
                      <SelectItem key={round.round_id} value={String(round.round_id)}>
                        {`Rodada ${round.round_id}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="text-2xl font-bold">{card.value}</div>
            {/* <div className="flex items-center space-x-1 text-xs text-muted-foreground">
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
            </div> */}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
