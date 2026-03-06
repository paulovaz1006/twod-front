'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CampaignData } from '@/lib/mock-data';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import { apiService } from '@/lib/api';
import { subDays } from 'date-fns';
import { usePermissions } from '@/hooks/user-permissions';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import MetricsCards from './metrics-cards';
import PerformanceCharts from './performance-charts';
import DashboardFilters from './dashboard-filters';

interface DashboardChartSeries {
  name: string;
  data: number[];
}

interface DashboardChart {
  key: string;
  title: string;
  type: string;
  labels: string[];
  series: DashboardChartSeries[];
}

interface DashboardTableRow {
  domain: string;
  revenue: number;
  investment: number;
  profit: number;
  roi: number;
  cpc: number;
  ctr: number;
  ecpm: number;
  impressions: number;
}

interface DashboardDateRange {
  from?: Date;
  to?: Date;
}

interface Site {
  site?: string;
  domain?: string;
}

export default function DashboardOverview() {
  const { hasPermission } = usePermissions();
  const isAdmin = hasPermission('dashboard', 'create', 'admin');
  const [cardsData, setCardsData] = useState<CampaignData[]>([]);
  const [chartsData, setChartsData] = useState<DashboardChart[]>([]);
  const [tableData, setTableData] = useState<DashboardTableRow[]>([]);
  const [allSites, setAllSites] = useState<string[]>([]);
  const [filteredCardsData, setFilteredCardsData] = useState<CampaignData[]>([]);
  const [filteredChartsData, setFilteredChartsData] = useState<DashboardChart[]>([]);
  const [filteredTableData, setFilteredTableData] = useState<DashboardTableRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const today = new Date();
  const [activeDateRange, setActiveDateRange] = useState<DashboardDateRange>({
    from: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
    to: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
  });

  // Agora os cards usam a mesma requisição da tabela, mas exibem a soma dos resultados
  const fetchCardsData = async (filters?: any): Promise<any[]> => {
    // Usa os dados da tabela para calcular os agregados
    const tableRows = await fetchTableData(filters);
    // Soma todos os valores (não faz média)
    const total = tableRows.reduce(
      (acc, row) => {
        acc.revenue += row.revenue || 0;
        acc.investment += row.investment || 0;
        acc.impressions += row.impressions || 0;
        acc.cpc += row.cpc || 0;
        acc.ctr += row.ctr || 0;
        acc.ecpm += row.ecpm || 0;
        return acc;
      },
      {
        revenue: 0,
        investment: 0,
        profit: 0,
        impressions: 0,
        cpc: 0,
        ctr: 0,
        ecpm: 0,
      }
    );
    // Calcular médias para os campos de média
    const count = tableRows.length || 1;
    const avgCpc = count > 0 ? total.cpc / count : 0;
    const avgCtr = count > 0 ? total.ctr / count : 0;
    const avgEcpm = count > 0 ? total.ecpm / count : 0;
  // 🔹 10% Active View
const activeValue = total.revenue * 0.1;

// 🔹 Receita após Active
const revenueAfterActive = total.revenue - activeValue;

// 🔹 Caso exista lucro do gestor vindo da API
const totalManagerProfit = tableRows.reduce(
  (acc, row: any) => acc + (row.managerProfit || 0),
  0
);

// 🔹 Lucro final correto
total.profit =
  revenueAfterActive - total.investment - totalManagerProfit;

// 🔹 ROI correto baseado no lucro final
let roi =
  total.investment > 0
    ? (total.profit / total.investment) * 100
    : 0;
    // Monta os cards com os nomes, títulos e formatos esperados por MetricsCards
    const cards = [
      {
        key: 'revenue',
        title: 'Receita Total',
        value: total.revenue,
        format: 'currency',
      },
      {
        key: 'investment',
        title: 'Investimento Total',
        value: total.investment,
        format: 'currency',
      },
      {
        key: 'profit',
        title: 'Lucro',
        value: total.profit,
        format: 'currency',
      },
      {
        key: 'impressions',
        title: 'Impressões',
        value: total.impressions,
        format: null,
      },
      {
        key: 'roi',
        title: 'ROI',
        value: roi,
        format: 'percentage',
      },
      {
        key: 'cpc',
        title: 'CPC Médio',
        value: avgCpc,
        format: 'currency',
      },
      {
        key: 'ctr',
        title: 'CTR Médio',
        value: avgCtr,
        format: 'percentage',
      },
      {
        key: 'ecpm',
        title: 'ECPM Médio',
        value: avgEcpm,
        format: 'currency',
      },
    ];
    return cards;
  };

  const fetchChartsData = async (filters?: any): Promise<DashboardChart[]> => {
    const sitesToUse =
      filters?.sites && filters.sites.length > 0 ? filters.sites : allSites;
    const chartsRaw = await apiService.getDashboardCharts(
      filters?.dateRange,
      sitesToUse
    );
    // Novo formato: objeto com chaves para cada gráfico
    if (chartsRaw && typeof chartsRaw === 'object' && !Array.isArray(chartsRaw)) {
      return Object.values(chartsRaw) as DashboardChart[];
    }
    return chartsRaw as DashboardChart[];
  };

  const fetchTableData = async (filters?: any): Promise<DashboardTableRow[]> => {
    const sitesToUse =
      filters?.sites && filters.sites.length > 0 ? filters.sites : allSites;
    return (await apiService.getDashboardTable(
      filters?.dateRange,
      sitesToUse
    )) as DashboardTableRow[];
  };

  const applyTableFilters = (data: DashboardTableRow[], filters?: any) => {
    let filtered = [...data];

    if (!filters) {
      return filtered;
    }

    if (filters.sites && filters.sites.length > 0) {
      filtered = filtered.filter((item) => filters.sites.includes(item.domain));
    }

    return filtered;
  };

  const fetchAvailableSites = async (): Promise<string[]> => {
    let response = (await apiService.getListSitesForUser()) as Site[];

    if (isAdmin) {
      response = (await apiService.getListSitesActiveView()) as Site[];
    } else {
      response = (await apiService.getListSitesForUser()) as Site[];
    }

    return response
      .map((site) => site.site || site.domain || '')
      .filter((site) => site.trim().length > 0);
  };


  useEffect(() => {
    let isMounted = true;

    const loadDashboardData = async () => {
      try {
        const sitesList = await fetchAvailableSites();
        const filters = { dateRange: activeDateRange, sites: sitesList };
        const [cards, charts, table] = await Promise.all([
          fetchCardsData(filters),
          fetchChartsData(filters),
          fetchTableData(filters),
        ]);

        if (!isMounted) return;

        setAllSites(sitesList);
        setCardsData(cards);
        setChartsData(charts);
        setTableData(table);
        setFilteredCardsData(cards);
        setFilteredChartsData(charts);
        setFilteredTableData(table);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleFilterChange = async (filters: any) => {
    const channel = (filters.channel ?? 'all').toLowerCase();
    setSelectedChannel(channel);

    const nextDateRange = filters?.dateRange ?? activeDateRange;
    setActiveDateRange(nextDateRange);
    const nextFilters = { ...filters, dateRange: nextDateRange };

    setLoading(true);
    try {
      const [cards, charts, table] = await Promise.all([
        fetchCardsData(nextFilters),
        fetchChartsData(nextFilters),
        fetchTableData(nextFilters),
      ]);

      setCardsData(cards);
      setChartsData(charts);
      setTableData(table);
      setFilteredCardsData(cards);
      setFilteredChartsData(charts);
      setFilteredTableData(applyTableFilters(table, nextFilters));
    } catch (error) {
      console.error('Erro ao aplicar filtros do dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              Visão geral das suas campanhas de marketing digital
            </p>
          </div>
        </div>

        <DashboardFilters
          data={cardsData}
          sites={allSites}
          onFilterChange={handleFilterChange}
          propsChannel={selectedChannel}
        />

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
        <Card>
          <CardHeader>
            <div className="h-6 bg-muted rounded loading-skeleton w-40" />
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-muted rounded loading-skeleton" />
          </CardContent>
        </Card>
      </div>
    );
  }

  const siteRows = [...filteredTableData].sort(
    (a, b) => b.revenue - a.revenue
  );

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
        data={cardsData}
        sites={allSites}
        onFilterChange={handleFilterChange}
        propsChannel={selectedChannel}
      />

      <MetricsCards
        data={filteredCardsData}
        // hideCostMetrics={selectedChannel === 'gam'}
      />

      <PerformanceCharts charts={filteredChartsData} />

      <Card>
        <CardHeader>
          <CardTitle>Sites</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <div className="min-w-[1100px]">
              <Table className="table-zebra">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[220px]">Site</TableHead>
                    <TableHead className="text-right">Impressões</TableHead>
                    <TableHead className="text-right">CTR</TableHead>
                    <TableHead className="text-right">CPC</TableHead>
                    <TableHead className="text-right">eCPM</TableHead>
                    <TableHead className="text-right">Investimento</TableHead>
                    <TableHead className="text-right">Receita</TableHead>
                    <TableHead className="text-right">Lucro</TableHead>
                    <TableHead className="text-right">ROI</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {siteRows.map((row) => (
                    <TableRow key={row.domain}>
                      <TableCell className="font-medium">{row.domain}</TableCell>
                      <TableCell className="text-right">
                        {formatNumber(row.impressions)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatPercentage(row.ctr)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(row.cpc)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(row.ecpm)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(row.investment)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(row.revenue)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(row.profit)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatPercentage(row.roi)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
      
    </div>
  );
}
