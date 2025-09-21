'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useApi } from '@/hooks/use-api';
import { CampaignMetric } from '@/lib/api';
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
import { toast } from 'sonner';

export default function DashboardOverviewAPI() {
  const [campaignData, setCampaignData] = useState<CampaignMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getCampaignMetrics, isAuthenticated } = useApi();

  useEffect(() => {
    if (!isAuthenticated) return;

    const loadCampaignData = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await getCampaignMetrics({
          status: 'completed',
          message: 'Dados coletados com sucesso',
          route: '/campaign-metrics',
        });

        setCampaignData(data);
      } catch (err) {
        console.error('Error loading campaign data:', err);
        setError('Erro ao carregar dados das campanhas');
        toast.error('Erro ao carregar dados', {
          description: 'Não foi possível carregar os dados das campanhas',
        });
      } finally {
        setLoading(false);
      }
    };

    loadCampaignData();
  }, [isAuthenticated, getCampaignMetrics]);

  // Calculate aggregated metrics
  const totalImpressions = campaignData.reduce(
    (sum, item) => sum + item.impressions,
    0
  );
  const totalClicks = campaignData.reduce((sum, item) => sum + item.clicks, 0);
  const totalInvestment = campaignData.reduce(
    (sum, item) => sum + item.investment,
    0
  );
  const totalRevenue = campaignData.reduce(
    (sum, item) => sum + item.revenue,
    0
  );
  const totalProfit = campaignData.reduce((sum, item) => sum + item.profit, 0);

  const avgCtr =
    totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
  const avgCpc = totalClicks > 0 ? totalInvestment / totalClicks : 0;
  const roi = totalInvestment > 0 ? (totalProfit / totalInvestment) * 100 : 0;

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

  if (error) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Erro ao carregar dados</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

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

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Impressões</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatNumber(totalImpressions)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total de visualizações
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cliques</CardTitle>
            <MousePointer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatNumber(totalClicks)}
            </div>
            <p className="text-xs text-muted-foreground">
              CTR: {formatPercentage(avgCtr)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Investimento</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalInvestment)}
            </div>
            <p className="text-xs text-muted-foreground">
              CPC médio: {formatCurrency(avgCpc)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ROI</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                roi >= 0 ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {formatPercentage(roi)}
            </div>
            <p className="text-xs text-muted-foreground">
              Lucro: {formatCurrency(totalProfit)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Campaigns Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Campanhas Ativas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {campaignData.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Nenhuma campanha encontrada
              </div>
            ) : (
              <div className="space-y-2">
                {campaignData.slice(0, 5).map((campaign) => (
                  <div
                    key={campaign.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="space-y-1">
                      <h4 className="font-medium">{campaign.project}</h4>
                      <p className="text-sm text-muted-foreground">
                        {campaign.manager} • {campaign.origin}
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="font-medium">
                        {formatNumber(campaign.impressions)} impressões
                      </div>
                      <div className="text-sm text-muted-foreground">
                        CTR: {formatPercentage(campaign.ctr)} • CPC:{' '}
                        {formatCurrency(campaign.cpc)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
