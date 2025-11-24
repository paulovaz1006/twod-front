'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, Download, DollarSign, Euro, TrendingUp, TrendingDown } from 'lucide-react';

interface Rates {
  usd: { rate: number; trend: 'up' | 'down'; change: number };
  eur: { rate: number; trend: 'up' | 'down'; change: number };
}

interface Props {
  refreshing: boolean;
  loading: boolean;
  handleRefresh: () => void;
  handleExport: () => void;
  currencyLoading: boolean;
  currencyRates?: Rates | null;
}

export default function ReportsHeader({
  refreshing,
  loading,
  handleRefresh,
  handleExport,
  currencyLoading,
  currencyRates,
}: Props) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Campanhas</h1>
        <p className="text-muted-foreground">Análise detalhada de performance e resultados</p>
      </div>
      <div className="flex items-center space-x-4">
        <Button variant="outline" onClick={handleRefresh} disabled={refreshing || loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Atualizando...' : 'Atualizar'}
        </Button>

        <Button variant="outline" onClick={handleExport} disabled={loading || refreshing}>
          <Download className="w-4 h-4 mr-2" />
          Exportar
        </Button>

        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2 px-3 py-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
            <DollarSign className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium">USD</span>
            {currencyLoading ? (
              <div className="w-12 h-4 bg-muted animate-pulse rounded" />
            ) : (
              <span className="text-sm">R$ {currencyRates?.usd.rate.toFixed(2) || '--'}</span>
            )}
            {currencyRates?.usd && (
              <div className={`flex items-center space-x-1 ${currencyRates.usd.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {currencyRates.usd.trend === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                <span className="text-xs">{currencyRates.usd.change > 0 ? '+' : ''}{currencyRates.usd.change.toFixed(2)}</span>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2 px-3 py-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
            <Euro className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium">EUR</span>
            {currencyLoading ? (
              <div className="w-12 h-4 bg-muted animate-pulse rounded" />
            ) : (
              <span className="text-sm">R$ {currencyRates?.eur.rate.toFixed(2) || '--'}</span>
            )}
            {currencyRates?.eur && (
              <div className={`flex items-center space-x-1 ${currencyRates.eur.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {currencyRates.eur.trend === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                <span className="text-xs">{currencyRates.eur.change > 0 ? '+' : ''}{currencyRates.eur.change.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
