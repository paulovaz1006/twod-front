'use client';

import { useState, useEffect } from 'react';
import { apiService } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  DollarSign,
  Euro,
  TrendingUp,
  TrendingDown,
  Receipt,
  Target,
  PiggyBank,
  BarChart3,
  Activity,
  Eye,
  Building,
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';

interface CurrencyRate {
  rate: number;
  change: number;
  trend: 'up' | 'down';
}

interface CurrencyRates {
  usd: CurrencyRate;
  eur: CurrencyRate;
}

interface DailyData {
  date: string;
  day: string;
  receita: number;
  activeView: number;
  investimento: number;
  comissoes: number;
  andhy: number;
  lucroLiquido: number;
  roi: number;
  variacao: number;
  acumulado: number;
}

interface UserOperationData {
  userId: string;
  userName: string;
  userAvatar?: string;
  dailyValues: { [date: string]: number };
}

export default function ResumoOperacaoPage() {
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const today = new Date();
    return format(today, 'yyyy-MM');
  });

  const [sortColumn, setSortColumn] = useState<keyof DailyData>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const [currencyRates, setCurrencyRates] = useState<CurrencyRates>({
    usd: { rate: 5.42, change: 0.12, trend: 'up' as const },
    eur: { rate: 5.89, change: -0.08, trend: 'down' as const },
  });

  // Dados dos cards de resumo
  const [metrics, setMetrics] = useState<any | null>(null);
  // Dados do relatório consolidado
  const [consolidado, setConsolidado] = useState<any[]>([]);
  // Usuários das tabelas por operação
  const [operationUsers, setOperationUsers] = useState<
    { id: string; name: string; avatar: string }[]
  >([]);

  // Dados diários consolidados (Relatório Consolidado)
  const [dailyData, setDailyData] = useState<DailyData[]>([]);

  const handleSort = (column: keyof DailyData) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (column: keyof DailyData) => {
    if (sortColumn === column) {
      return sortDirection === 'asc' ? (
        <ChevronUp className="w-3 h-3" />
      ) : (
        <ChevronDown className="w-3 h-3" />
      );
    }
    return <ArrowUpDown className="w-3 h-3" />;
  };

  // Sort daily data
  const sortedDailyData = [...dailyData].sort((a: DailyData, b: DailyData) => {
    const aValue = a[sortColumn];
    const bValue = b[sortColumn];

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }

    return 0;
  });

  // Dados de operação por usuário (Lucro/Investimento por operação)
  const [lucroOperationData, setLucroOperationData] = useState<UserOperationData[]>([]);
  const [investimentoOperationData, setInvestimentoOperationData] = useState<UserOperationData[]>([]);

  // Chart data for evolution
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [year, month] = selectedMonth.split('-');
        const monthNumber = Number(month);

        // Cards de resumo
        const dashboardValues =
          await apiService.getFinanceDashboardValues(monthNumber);
        setMetrics(dashboardValues);

        // Relatório consolidado
        const companyInfo = await apiService.getFinanceCompanyInfo();
        setConsolidado([companyInfo]);

        // Chamada para o endpoint diário
        const dailyClosing = await apiService.getFinanceManagerDailyClosing(monthNumber);

        const dailyMap = dailyClosing.reduce((acc: any, item: any) => {
          const key = item.date_reference;

          if (!acc[key]) {
            acc[key] = {
              date: key,
              day: format(new Date(key), 'EEEEEE', { locale: ptBR }),
              receita: 0,
              activeView: 0,
              investimento: 0,
              comissoes: 0,
              andhy: 0,
              lucroLiquido: 0,
              roi: 0,
              variacao: 0,
              acumulado: 0,
            };
          }

          acc[key].receita += Number(item.total_revenue || 0);
          acc[key].investimento += Number(item.total_investment || 0);
          acc[key].comissoes += Number(item.total_commission || 0);
          // acc[key].andhy += Number(item.total_andhy || 0);

          return acc;
        }, {});

        // calcular activeView e lucro depois
        Object.values(dailyMap).forEach((row: any) => {
          row.activeView = row.receita * 0.1;

          row.lucroLiquido =
            row.receita -
            row.investimento -
            row.activeView;

          row.roi =
            row.investimento > 0
              ? (row.lucroLiquido / row.investimento) * 100
              : 0;
        });

        const consolidatedDailyData = Object.values(dailyMap).map((row: any) => ({
          ...row,
          roi: row.investimento > 0 ? (row.lucroLiquido / row.investimento) * 100 : 0,
          // acumulado: row.lucroLiquido,
        })) as DailyData[];

        const userMap = dailyClosing.reduce((acc: any, item: any) => {
          if (!acc[item.manager_id]) {
            acc[item.manager_id] = {
              id: item.manager_id,
              name: item.manager_name || item.manager_id,
              avatar: '',
            };
          }
          return acc;
        }, {});
        const usersList = Object.values(userMap) as { id: string; name: string; avatar: string }[];
        setOperationUsers(usersList);

        const lucroByUser = usersList.map((user) => ({
          userId: user.id,
          userName: user.name,
          userAvatar: user.avatar,
          dailyValues: dailyClosing
            .filter((item: any) => item.manager_id === user.id)
            .reduce((acc: Record<string, number>, item: any) => {
              const key = item.date_reference;
              acc[key] = (acc[key] || 0) + Number(item.total_profit || 0);
              return acc;
            }, {}),
        }));

        const investimentoByUser = usersList.map((user) => ({
          userId: user.id,
          userName: user.name,
          userAvatar: user.avatar,
          dailyValues: dailyClosing
            .filter((item: any) => item.manager_id === user.id)
            .reduce((acc: Record<string, number>, item: any) => {
              const key = item.date_reference;
              acc[key] = (acc[key] || 0) + Number(item.total_investment || 0);
              return acc;
            }, {}),
        }));

        // Preencher dados diários
        setDailyData(consolidatedDailyData);

        // Lucro por operação
        setLucroOperationData(lucroByUser);
        // Investimento por operação
        setInvestimentoOperationData(investimentoByUser);

        // Evolução diária chart
        setChartData(
          consolidatedDailyData.map((item) => ({
            date: item.date,
            investimento: item.investimento,
            receita: item.receita,
          }))
        );
      } catch (e) {
        // Tratar erro
      }
      setLoading(false);
    }
    fetchData();
    // eslint-disable-next-line
  }, [selectedMonth]);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const getVariationColor = (variation: number) => {
    if (variation > 0) return 'text-green-600';
    if (variation < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getVariationIcon = (variation: number) => {
    if (variation > 0) return <TrendingUp className="w-3 h-3" />;
    if (variation < 0) return <TrendingDown className="w-3 h-3" />;
    return <Activity className="w-3 h-3" />;
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        <div className="h-32 bg-muted rounded loading-skeleton" />
        <div className="h-96 bg-muted rounded loading-skeleton" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Resumo da Operação
          </h1>
          <p className="text-muted-foreground">
            Visão geral operacional e análise de performance
          </p>
        </div>
      </div>

      {/* Filters and Currency */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        {/* Month Filter */}
        <div className="w-[240px]">
          <Input
            type="month"
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
          />
        </div>

        {/* Currency Rates */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 px-3 py-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
            <DollarSign className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium">USD</span>
            <span className="text-sm">
              R$ {currencyRates.usd.rate.toFixed(2)}
            </span>
            <div
              className={`flex items-center space-x-1 ${
                currencyRates.usd.trend === 'up'
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}
            >
              {currencyRates.usd.trend === 'up' ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              <span className="text-xs">
                {currencyRates.usd.change > 0 ? '+' : ''}
                {currencyRates.usd.change.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2 px-3 py-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
            <Euro className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium">EUR</span>
            <span className="text-sm">
              R$ {currencyRates.eur.rate.toFixed(2)}
            </span>
            <div
              className={`flex items-center space-x-1 ${
                currencyRates.eur.trend === 'up'
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}
            >
              {currencyRates.eur.trend === 'up' ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              <span className="text-xs">
                {currencyRates.eur.change > 0 ? '+' : ''}
                {currencyRates.eur.change.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Company Logo Centered */}
      <div className="flex justify-center py-8">
        <div className="flex items-center space-x-4">
          <Avatar className="h-20 w-20 ring-4 ring-primary/20">
            <AvatarImage src="" alt="TwoD Marketing Agency" />
            <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
              <Building className="w-10 h-10" />
            </AvatarFallback>
          </Avatar>
          <div className="text-center">
            <h2 className="text-2xl font-bold">TwoD Marketing Agency</h2>
            <p className="text-muted-foreground">Resumo Operacional</p>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="metric-card hover:shadow-xl transition-all duration-300 hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Receita
                </p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(metrics?.total_revenue ?? 0)}
                </p>
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+12.5% vs. período anterior</span>
                </div>
              </div>
              <Receipt className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card hover:shadow-xl transition-all duration-300 hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Investimento
                </p>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(metrics?.total_investment ?? 0)}
                </p>
                <div className="flex items-center space-x-1 text-xs text-red-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+8.2% vs. período anterior</span>
                </div>
              </div>
              <DollarSign className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card hover:shadow-xl transition-all duration-300 hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Comissões
                </p>
                <p className="text-2xl font-bold text-orange-600">
                  {formatCurrency(metrics?.total_commission ?? 0)}
                </p>
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+15.3% vs. período anterior</span>
                </div>
              </div>
              <Target className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card hover:shadow-xl transition-all duration-300 hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Lucro
                </p>
                <p className="text-2xl font-bold text-purple-600">
                  {formatCurrency(metrics?.net_profit ?? 0)}
                </p>
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+18.7% vs. período anterior</span>
                </div>
              </div>
              <BarChart3 className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card hover:shadow-xl transition-all duration-300 hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  ActiveView
                </p>
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(metrics?.total_active_view ?? 0)}
                </p>
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+10.1% vs. período anterior</span>
                </div>
              </div>
              <Eye className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        {/* <Card className="metric-card hover:shadow-xl transition-all duration-300 hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Andhy
                </p>
                <p className="text-2xl font-bold text-teal-600">
                  {formatCurrency(metrics.andhy)}
                </p>
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+5.8% vs. período anterior</span>
                </div>
              </div>
              <Activity className="w-8 h-8 text-teal-600" />
            </div>
          </CardContent>
        </Card> */}

        {/* <Card className="metric-card hover:shadow-xl transition-all duration-300 hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Contingência
                </p>
                <p className="text-2xl font-bold text-yellow-600">
                  {formatCurrency(metrics.contingencia)}
                </p>
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+3.2% vs. período anterior</span>
                </div>
              </div>
              <PiggyBank className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card> */}

        <Card className="metric-card hover:shadow-xl transition-all duration-300 hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">ROI</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {formatPercentage(metrics?.roi_percentage ?? 0)}
                </p>
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+22.4% vs. período anterior</span>
                </div>
              </div>
              <TrendingUp className="w-8 h-8 text-indigo-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Relatório Consolidado */}
      <Card>
        <CardHeader>
          <CardTitle>Relatório Consolidado</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('date')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Data</span>
                      {getSortIcon('date' as keyof DailyData)}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('day')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Dia</span>
                      {getSortIcon('day' as keyof DailyData)}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('receita')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Receita</span>
                      {getSortIcon('receita' as keyof DailyData)}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('activeView')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>ActiveView</span>
                      {getSortIcon('activeView' as keyof DailyData)}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('investimento')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Investimento</span>
                      {getSortIcon('investimento' as keyof DailyData)}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('comissoes')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Comissões</span>
                      {getSortIcon('comissoes' as keyof DailyData)}
                    </div>
                  </TableHead>
                  {/* <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('andhy')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Andhy</span>
                      {getSortIcon('andhy' as keyof DailyData)}
                    </div>
                  </TableHead> */}
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('lucroLiquido')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Lucro Líquido</span>
                      {getSortIcon('lucroLiquido' as keyof DailyData)}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('roi')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>ROI</span>
                      {getSortIcon('roi' as keyof DailyData)}
                    </div>
                  </TableHead>
                  {/* <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('variacao')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Variação</span>
                      {getSortIcon('variacao' as keyof DailyData)}
                    </div>
                  </TableHead> */}
                  {/* <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('acumulado')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Acumulado</span>
                      {getSortIcon('acumulado' as keyof DailyData)}
                    </div>
                  </TableHead> */}
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedDailyData.map((row) => (
                  <TableRow key={row.date} className="hover:bg-muted/50">
                    <TableCell className="font-medium">
                      {format(new Date(row.date), 'dd/MM', { locale: ptBR })}
                    </TableCell>
                    <TableCell className="font-medium">{row.day}</TableCell>
                    <TableCell className="text-green-600 font-medium">
                      {formatCurrency(row.receita)}
                    </TableCell>
                    <TableCell className="text-blue-600 font-medium">
                      {formatCurrency(row.activeView)}
                    </TableCell>
                    <TableCell className="text-red-600 font-medium">
                      {formatCurrency(row.investimento)}
                    </TableCell>
                    <TableCell className="text-orange-600 font-medium">
                      {formatCurrency(row.comissoes)}
                    </TableCell>
                    {/* <TableCell className="text-teal-600 font-medium">
                      {formatCurrency(row.andhy)}
                    </TableCell> */}
                    <TableCell className="text-purple-600 font-medium">
                      {formatCurrency(row.lucroLiquido)}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatPercentage(row.roi)}
                    </TableCell>
                    {/* <TableCell
                      className={`font-medium ${getVariationColor(
                        row.variacao
                      )}`}
                    >
                      <div className="flex items-center space-x-1">
                        {getVariationIcon(row.variacao)}
                        <span>
                          {row.variacao >= 0 ? '+' : ''}
                          {row.variacao.toFixed(1)}%
                        </span>
                      </div>
                    </TableCell> */}
                    {/* <TableCell className="text-indigo-600 font-medium">
                      {formatCurrency(row.acumulado)}
                    </TableCell> */}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Lucro por Operação */}
      <Card>
        <CardHeader>
          <CardTitle>Lucro por Operação</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('date')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Data</span>
                      {getSortIcon('date')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('day')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Dia</span>
                      {getSortIcon('day')}
                    </div>
                  </TableHead>
                  {operationUsers.map((user) => (
                    <TableHead key={user.id} className="w-[120px]">
                      <div className="flex items-center space-x-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={user.avatar} alt={user.name} />
                          <AvatarFallback className="text-xs">
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{user.name}</span>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedDailyData.map((row) => (
                  <TableRow key={row.date} className="hover:bg-muted/50">
                    <TableCell className="font-medium">
                      {format(new Date(row.date), 'dd/MM', { locale: ptBR })}
                    </TableCell>
                    <TableCell className="font-medium">{row.day}</TableCell>
                    {lucroOperationData.map((userData) => (
                      <TableCell
                        key={userData.userId}
                        className="text-green-600 font-medium"
                      >
                        {formatCurrency(userData.dailyValues[row.date] || 0)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Investimento por Operação */}
      <Card>
        <CardHeader>
          <CardTitle>Investimento por Operação</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('date')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Data</span>
                      {getSortIcon('date')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('day')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Dia</span>
                      {getSortIcon('day')}
                    </div>
                  </TableHead>
                  {operationUsers.map((user) => (
                    <TableHead key={user.id} className="w-[120px]">
                      <div className="flex items-center space-x-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={user.avatar} alt={user.name} />
                          <AvatarFallback className="text-xs">
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{user.name}</span>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedDailyData.map((row) => (
                  <TableRow key={row.date} className="hover:bg-muted/50">
                    <TableCell className="font-medium">
                      {format(new Date(row.date), 'dd/MM', { locale: ptBR })}
                    </TableCell>
                    <TableCell className="font-medium">{row.day}</TableCell>
                    {investimentoOperationData.map((userData) => (
                      <TableCell
                        key={userData.userId}
                        className="text-red-600 font-medium"
                      >
                        {formatCurrency(userData.dailyValues[row.date] || 0)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Evolução Diária Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Evolução Diária</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis
                tick={{ fontSize: 12 }}
                tickFormatter={(value) =>
                  formatCurrency(value).replace('R$', 'R$').slice(0, -3) + 'k'
                }
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey="investimento"
                stroke="#ef4444"
                strokeWidth={3}
                name="Investimento"
                dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#ef4444', strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey="receita"
                stroke="#22c55e"
                strokeWidth={3}
                name="Receita"
                dot={{ fill: '#22c55e', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#22c55e', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
