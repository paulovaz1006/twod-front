'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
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
  CalendarIcon,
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
import { format, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import { DateRange } from 'react-day-picker';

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
  const [dateRange, setDateRange] = useState<DateRange>({
    from: new Date(2024, 11, 1), // December 1, 2024
    to: new Date(2024, 11, 15), // December 15, 2024
  });

  const [sortColumn, setSortColumn] = useState<keyof DailyData>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const [currencyRates, setCurrencyRates] = useState<CurrencyRates>({
    usd: { rate: 5.42, change: 0.12, trend: 'up' as const },
    eur: { rate: 5.89, change: -0.08, trend: 'down' as const },
  });

  // Mock metrics data
  const [metrics] = useState({
    receita: 370000,
    investimento: 145000,
    comissoes: 37000,
    lucro: 225000,
    activeView: 89500,
    andhy: 25000,
    contingencia: 18500,
    roi: 155.2,
  });

  // Mock daily consolidated data
  const [dailyData] = useState<DailyData[]>([
    {
      date: '2024-12-01',
      day: 'Dom',
      receita: 24500,
      activeView: 5900,
      investimento: 9600,
      comissoes: 2450,
      andhy: 1650,
      lucroLiquido: 15000,
      roi: 156.3,
      variacao: 12.5,
      acumulado: 24500,
    },
    {
      date: '2024-12-02',
      day: 'Seg',
      receita: 26800,
      activeView: 6400,
      investimento: 10500,
      comissoes: 2680,
      andhy: 1800,
      lucroLiquido: 16400,
      roi: 156.2,
      variacao: 9.4,
      acumulado: 51300,
    },
    {
      date: '2024-12-03',
      day: 'Ter',
      receita: 23200,
      activeView: 5600,
      investimento: 9100,
      comissoes: 2320,
      andhy: 1550,
      lucroLiquido: 14200,
      roi: 156.0,
      variacao: -13.4,
      acumulado: 74500,
    },
    {
      date: '2024-12-04',
      day: 'Qua',
      receita: 28900,
      activeView: 6900,
      investimento: 11300,
      comissoes: 2890,
      andhy: 1950,
      lucroLiquido: 17800,
      roi: 157.5,
      variacao: 24.6,
      acumulado: 103400,
    },
    {
      date: '2024-12-05',
      day: 'Qui',
      receita: 25600,
      activeView: 6100,
      investimento: 10000,
      comissoes: 2560,
      andhy: 1720,
      lucroLiquido: 15800,
      roi: 158.0,
      variacao: -11.4,
      acumulado: 129000,
    },
    {
      date: '2024-12-06',
      day: 'Sex',
      receita: 31200,
      activeView: 7500,
      investimento: 12200,
      comissoes: 3120,
      andhy: 2100,
      lucroLiquido: 19200,
      roi: 157.4,
      variacao: 21.9,
      acumulado: 160200,
    },
    {
      date: '2024-12-07',
      day: 'Sáb',
      receita: 22800,
      activeView: 5500,
      investimento: 8900,
      comissoes: 2280,
      andhy: 1530,
      lucroLiquido: 14100,
      roi: 158.4,
      variacao: -26.9,
      acumulado: 183000,
    },
    {
      date: '2024-12-08',
      day: 'Dom',
      receita: 24100,
      activeView: 5800,
      investimento: 9400,
      comissoes: 2410,
      andhy: 1620,
      lucroLiquido: 14900,
      roi: 158.5,
      variacao: 5.7,
      acumulado: 207100,
    },
    {
      date: '2024-12-09',
      day: 'Seg',
      receita: 27500,
      activeView: 6600,
      investimento: 10800,
      comissoes: 2750,
      andhy: 1850,
      lucroLiquido: 17000,
      roi: 157.4,
      variacao: 14.1,
      acumulado: 234600,
    },
    {
      date: '2024-12-10',
      day: 'Ter',
      receita: 29800,
      activeView: 7100,
      investimento: 11700,
      comissoes: 2980,
      andhy: 2000,
      lucroLiquido: 18400,
      roi: 157.3,
      variacao: 8.4,
      acumulado: 264400,
    },
    {
      date: '2024-12-11',
      day: 'Qua',
      receita: 26400,
      activeView: 6300,
      investimento: 10300,
      comissoes: 2640,
      andhy: 1780,
      lucroLiquido: 16300,
      roi: 158.3,
      variacao: -11.4,
      acumulado: 290800,
    },
    {
      date: '2024-12-12',
      day: 'Qui',
      receita: 32500,
      activeView: 7800,
      investimento: 12700,
      comissoes: 3250,
      andhy: 2190,
      lucroLiquido: 20100,
      roi: 158.3,
      variacao: 23.1,
      acumulado: 323300,
    },
    {
      date: '2024-12-13',
      day: 'Sex',
      receita: 28700,
      activeView: 6900,
      investimento: 11200,
      comissoes: 2870,
      andhy: 1930,
      lucroLiquido: 17700,
      roi: 158.0,
      variacao: -11.7,
      acumulado: 352000,
    },
    {
      date: '2024-12-14',
      day: 'Sáb',
      receita: 25300,
      activeView: 6100,
      investimento: 9900,
      comissoes: 2530,
      andhy: 1700,
      lucroLiquido: 15600,
      roi: 157.6,
      variacao: -11.8,
      acumulado: 377300,
    },
    {
      date: '2024-12-15',
      day: 'Dom',
      receita: 27900,
      activeView: 6700,
      investimento: 10900,
      comissoes: 2790,
      andhy: 1880,
      lucroLiquido: 17200,
      roi: 157.8,
      variacao: 10.3,
      acumulado: 405200,
    },
  ]);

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

  // Mock users for operation tables
  const [users] = useState([
    { id: '1', name: 'Ana Silva', avatar: '' },
    { id: '2', name: 'Pedro Almeida', avatar: '' },
    { id: '3', name: 'Juliana Mendes', avatar: '' },
    { id: '4', name: 'Carlos Santos', avatar: '' },
    { id: '5', name: 'Maria Oliveira', avatar: '' },
    { id: '6', name: 'Rafael Lima', avatar: '' },
  ]);

  // Generate mock operation data for users
  const generateUserOperationData = (
    type: 'lucro' | 'investimento'
  ): UserOperationData[] => {
    return users.map((user) => {
      const dailyValues: { [date: string]: number } = {};

      dailyData.forEach((day) => {
        const baseValue =
          type === 'lucro' ? day.lucroLiquido : day.investimento;
        const userShare = Math.random() * 0.4 + 0.1; // 10% to 50% share
        dailyValues[day.date] = Math.round(baseValue * userShare);
      });

      return {
        userId: user.id,
        userName: user.name,
        userAvatar: user.avatar,
        dailyValues,
      };
    });
  };

  const [lucroOperationData] = useState(generateUserOperationData('lucro'));
  const [investimentoOperationData] = useState(
    generateUserOperationData('investimento')
  );

  // Chart data for evolution
  const chartData = dailyData.map((day) => ({
    date: format(new Date(day.date), 'dd/MM', { locale: ptBR }),
    investimento: day.investimento,
    receita: day.receita,
  }));

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setLoading(false);
    }, 1000);

    // Update currency rates periodically
    const interval = setInterval(() => {
      setCurrencyRates((prev) => ({
        usd: {
          rate: prev.usd.rate + (Math.random() - 0.5) * 0.1,
          change: (Math.random() - 0.5) * 0.2,
          trend: Math.random() > 0.5 ? 'up' : 'down',
        },
        eur: {
          rate: prev.eur.rate + (Math.random() - 0.5) * 0.1,
          change: (Math.random() - 0.5) * 0.2,
          trend: Math.random() > 0.5 ? 'up' : 'down',
        },
      }));
    }, 30000);

    return () => clearInterval(interval);
  }, []);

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
        {/* Date Range Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'w-[240px] justify-start text-left font-normal',
                !dateRange?.from && 'text-muted-foreground'
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateRange?.from ? (
                dateRange.to ? (
                  <>
                    {format(dateRange.from, 'dd/MM/yyyy', { locale: ptBR })} -{' '}
                    {format(dateRange.to, 'dd/MM/yyyy', { locale: ptBR })}
                  </>
                ) : (
                  format(dateRange.from, 'dd/MM/yyyy', { locale: ptBR })
                )
              ) : (
                'Selecionar período'
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={dateRange.from}
              selected={dateRange}
              onSelect={(range) =>
                setDateRange(range || { from: undefined, to: undefined })
              }
              numberOfMonths={2}
              locale={ptBR}
            />
          </PopoverContent>
        </Popover>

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
                  {formatCurrency(metrics.receita)}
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
                  {formatCurrency(metrics.investimento)}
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
                  {formatCurrency(metrics.comissoes)}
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
                  {formatCurrency(metrics.lucro)}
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
                  {formatCurrency(metrics.activeView)}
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

        <Card className="metric-card hover:shadow-xl transition-all duration-300 hover:scale-105">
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
        </Card>

        <Card className="metric-card hover:shadow-xl transition-all duration-300 hover:scale-105">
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
        </Card>

        <Card className="metric-card hover:shadow-xl transition-all duration-300 hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">ROI</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {formatPercentage(metrics.roi)}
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
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('andhy')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Andhy</span>
                      {getSortIcon('andhy' as keyof DailyData)}
                    </div>
                  </TableHead>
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
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('variacao')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Variação</span>
                      {getSortIcon('variacao' as keyof DailyData)}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('acumulado')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Acumulado</span>
                      {getSortIcon('acumulado' as keyof DailyData)}
                    </div>
                  </TableHead>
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
                    <TableCell className="text-teal-600 font-medium">
                      {formatCurrency(row.andhy)}
                    </TableCell>
                    <TableCell className="text-purple-600 font-medium">
                      {formatCurrency(row.lucroLiquido)}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatPercentage(row.roi)}
                    </TableCell>
                    <TableCell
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
                    </TableCell>
                    <TableCell className="text-indigo-600 font-medium">
                      {formatCurrency(row.acumulado)}
                    </TableCell>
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
                  {users.map((user) => (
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
                  {users.map((user) => (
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
