'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Search,
  DollarSign,
  Euro,
  TrendingUp,
  TrendingDown,
  LayoutGrid,
  List,
  Mail,
  Receipt,
  Target,
  BarChart3,
  Crown,
  Users,
} from 'lucide-react';
import { formatCurrency, formatPercentage } from '@/lib/utils';
import TeamsPage from './teams-page';
import { DateRange } from 'react-day-picker';
import { CurrencyRates } from '@/types';

interface Gestor {
  id: string;
  nome: string;
  avatar?: string;
  cargo: string;
  email: string;
  receita: number;
  investimento: number;
  lucro: number;
  comissao: number;
  roi: number;
  roiData: { mes: string; valor: number }[];
}

export default function GestoresPage() {
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mesSelecionado, setMesSelecionado] = useState('dezembro');
  const [currencyRates, setCurrencyRates] = useState<CurrencyRates>({
    usd: { rate: 5.42, change: 0.12, trend: 'up' },
    eur: { rate: 5.89, change: -0.08, trend: 'down' },
  });
  const [selectedGestorId, setSelectedGestorId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'list' | 'details'>('list');

  // Mock data for gestores
  const [gestores, setGestores] = useState<Gestor[]>([
    {
      id: '1',
      nome: 'Ana Silva',
      cargo: 'Gerente de Marketing',
      email: 'ana.silva@empresa.com',
      receita: 125000,
      investimento: 45000,
      lucro: 80000,
      comissao: 12500,
      roi: 177.8,
      roiData: [
        { mes: 'Jul', valor: 155.2 },
        { mes: 'Ago', valor: 162.8 },
        { mes: 'Set', valor: 148.5 },
        { mes: 'Out', valor: 159.3 },
        { mes: 'Nov', valor: 168.7 },
        { mes: 'Dez', valor: 177.8 },
      ],
    },
    {
      id: '2',
      nome: 'Pedro Almeida',
      cargo: 'Especialista em Campanhas',
      email: 'pedro.almeida@empresa.com',
      receita: 89000,
      investimento: 32000,
      lucro: 57000,
      comissao: 8900,
      roi: 178.1,
      roiData: [
        { mes: 'Jul', valor: 145.6 },
        { mes: 'Ago', valor: 152.3 },
        { mes: 'Set', valor: 160.8 },
        { mes: 'Out', valor: 165.2 },
        { mes: 'Nov', valor: 172.5 },
        { mes: 'Dez', valor: 178.1 },
      ],
    },
    {
      id: '3',
      nome: 'Juliana Mendes',
      cargo: 'Analista de Performance',
      email: 'juliana.mendes@empresa.com',
      receita: 156000,
      investimento: 68000,
      lucro: 88000,
      comissao: 15600,
      roi: 129.4,
      roiData: [
        { mes: 'Jul', valor: 110.2 },
        { mes: 'Ago', valor: 115.8 },
        { mes: 'Set', valor: 118.5 },
        { mes: 'Out', valor: 122.3 },
        { mes: 'Nov', valor: 125.7 },
        { mes: 'Dez', valor: 129.4 },
      ],
    },
    {
      id: '4',
      nome: 'Carlos Santos',
      cargo: 'Coordenador de Mídia',
      email: 'carlos.santos@empresa.com',
      receita: 112000,
      investimento: 42000,
      lucro: 70000,
      comissao: 11200,
      roi: 166.7,
      roiData: [
        { mes: 'Jul', valor: 140.5 },
        { mes: 'Ago', valor: 148.2 },
        { mes: 'Set', valor: 153.6 },
        { mes: 'Out', valor: 158.9 },
        { mes: 'Nov', valor: 162.3 },
        { mes: 'Dez', valor: 166.7 },
      ],
    },
    {
      id: '5',
      nome: 'Maria Oliveira',
      cargo: 'Especialista em SEO',
      email: 'maria.oliveira@empresa.com',
      receita: 78000,
      investimento: 28000,
      lucro: 50000,
      comissao: 7800,
      roi: 178.6,
      roiData: [
        { mes: 'Jul', valor: 150.3 },
        { mes: 'Ago', valor: 158.7 },
        { mes: 'Set', valor: 162.4 },
        { mes: 'Out', valor: 168.9 },
        { mes: 'Nov', valor: 173.2 },
        { mes: 'Dez', valor: 178.6 },
      ],
    },
    {
      id: '6',
      nome: 'Rafael Lima',
      cargo: 'Analista de Dados',
      email: 'rafael.lima@empresa.com',
      receita: 95000,
      investimento: 38000,
      lucro: 57000,
      comissao: 9500,
      roi: 150.0,
      roiData: [
        { mes: 'Jul', valor: 132.5 },
        { mes: 'Ago', valor: 138.9 },
        { mes: 'Set', valor: 142.3 },
        { mes: 'Out', valor: 145.8 },
        { mes: 'Nov', valor: 148.2 },
        { mes: 'Dez', valor: 150.0 },
      ],
    },
    {
      id: '7',
      nome: 'Fernanda Costa',
      cargo: 'Gerente de Contas',
      email: 'fernanda.costa@empresa.com',
      receita: 135000,
      investimento: 52000,
      lucro: 83000,
      comissao: 13500,
      roi: 159.6,
      roiData: [
        { mes: 'Jul', valor: 138.2 },
        { mes: 'Ago', valor: 142.7 },
        { mes: 'Set', valor: 148.3 },
        { mes: 'Out', valor: 152.9 },
        { mes: 'Nov', valor: 156.4 },
        { mes: 'Dez', valor: 159.6 },
      ],
    },
    {
      id: '8',
      nome: 'Bruno Martins',
      cargo: 'Especialista em PPC',
      email: 'bruno.martins@empresa.com',
      receita: 105000,
      investimento: 40000,
      lucro: 65000,
      comissao: 10500,
      roi: 162.5,
      roiData: [
        { mes: 'Jul', valor: 142.8 },
        { mes: 'Ago', valor: 148.3 },
        { mes: 'Set', valor: 153.7 },
        { mes: 'Out', valor: 157.2 },
        { mes: 'Nov', valor: 160.1 },
        { mes: 'Dez', valor: 162.5 },
      ],
    },
  ]);

  const meses = [
    'janeiro',
    'fevereiro',
    'março',
    'abril',
    'maio',
    'junho',
    'julho',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'dezembro',
  ];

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

  const filteredGestores = gestores.filter(
    (gestor) =>
      gestor.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      gestor.cargo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      gestor.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              ROI: {entry.value.toFixed(2)}%
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const handleGestorClick = (gestorId: string) => {
    setSelectedGestorId(gestorId);
    setCurrentView('details');
  };

  const handleBackToGestores = () => {
    setSelectedGestorId(null);
    setCurrentView('list');
  };

  // If a gestor is selected, show team details
  if (currentView === 'details' && selectedGestorId) {
    return (
      <TeamsPage
        initialSelectedTeamId="1" // Always redirect to Marketing Digital team (team ID '1')
      />
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        <div className="h-12 bg-muted rounded loading-skeleton" />
        <div className="grid gap-6 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 bg-muted rounded-lg loading-skeleton"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestores</h1>
          <p className="text-muted-foreground">
            Acompanhe o desempenho dos gestores de campanhas
          </p>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        {/* Month Filter */}
        <Select value={mesSelecionado} onValueChange={setMesSelecionado}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Selecione o mês" />
          </SelectTrigger>
          <SelectContent>
            {meses.map((mes) => (
              <SelectItem key={mes} value={mes}>
                {mes.charAt(0).toUpperCase() + mes.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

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

      {/* Search and View Mode */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-auto md:flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar gestores..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-muted-foreground">Visualizar:</span>
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('grid')}
            className="h-9 w-9 p-0"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
            className="h-9 w-9 p-0"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Gestores Grid View */}
      {viewMode === 'grid' && (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredGestores.map((gestor) => (
            <Card
              key={gestor.id}
              className="hover:shadow-lg transition-all duration-300 hover:scale-[1.02] cursor-pointer"
              onClick={() => handleGestorClick(gestor.id)}
            >
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center mb-4">
                  <Avatar className="h-20 w-20 mb-3">
                    <AvatarImage src={gestor.avatar} alt={gestor.nome} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                      {getInitials(gestor.nome)}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="text-xl font-bold">{gestor.nome}</h3>
                  <p className="text-sm text-muted-foreground">
                    {gestor.cargo}
                  </p>
                  <div className="flex items-center mt-1 text-sm text-muted-foreground">
                    <Mail className="w-3 h-3 mr-1" />
                    <span>{gestor.email}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">
                        Receita
                      </span>
                      <Receipt className="w-3 h-3 text-green-600" />
                    </div>
                    <p className="text-lg font-bold text-green-600">
                      {formatCurrency(gestor.receita)}
                    </p>
                  </div>

                  <div className="p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">
                        Investimento
                      </span>
                      <Target className="w-3 h-3 text-red-600" />
                    </div>
                    <p className="text-lg font-bold text-red-600">
                      {formatCurrency(gestor.investimento)}
                    </p>
                  </div>

                  <div className="p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">
                        Lucro
                      </span>
                      <BarChart3 className="w-3 h-3 text-blue-600" />
                    </div>
                    <p className="text-lg font-bold text-blue-600">
                      {formatCurrency(gestor.lucro)}
                    </p>
                  </div>

                  <div className="p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">
                        Comissão
                      </span>
                      <Crown className="w-3 h-3 text-orange-600" />
                    </div>
                    <p className="text-lg font-bold text-orange-600">
                      {formatCurrency(gestor.comissao)}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">ROI</span>
                    <Badge
                      className={
                        gestor.roi >= 150
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                          : gestor.roi >= 100
                          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                      }
                    >
                      {formatPercentage(gestor.roi)}
                    </Badge>
                  </div>
                  <div className="h-24">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={gestor.roiData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="mes" tick={{ fontSize: 10 }} />
                        <YAxis
                          domain={['auto', 'auto']}
                          tick={{ fontSize: 10 }}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="valor"
                          stroke="#3b82f6"
                          fill="#3b82f6"
                          fillOpacity={0.3}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Gestores List View */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {filteredGestores.map((gestor) => (
            <Card
              key={gestor.id}
              className="hover:shadow-lg transition-all duration-300 hover:scale-[1.01] cursor-pointer"
              onClick={() => handleGestorClick(gestor.id)}
            >
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={gestor.avatar} alt={gestor.nome} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                        {getInitials(gestor.nome)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="text-xl font-bold">{gestor.nome}</h3>
                      <p className="text-sm text-muted-foreground">
                        {gestor.cargo}
                      </p>
                      <div className="flex items-center mt-1 text-sm text-muted-foreground">
                        <Mail className="w-3 h-3 mr-1" />
                        <span>{gestor.email}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-3 bg-muted/30 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-muted-foreground">
                          Receita
                        </span>
                        <Receipt className="w-3 h-3 text-green-600" />
                      </div>
                      <p className="text-lg font-bold text-green-600">
                        {formatCurrency(gestor.receita)}
                      </p>
                    </div>

                    <div className="p-3 bg-muted/30 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-muted-foreground">
                          Investimento
                        </span>
                        <Target className="w-3 h-3 text-red-600" />
                      </div>
                      <p className="text-lg font-bold text-red-600">
                        {formatCurrency(gestor.investimento)}
                      </p>
                    </div>

                    <div className="p-3 bg-muted/30 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-muted-foreground">
                          Lucro
                        </span>
                        <BarChart3 className="w-3 h-3 text-blue-600" />
                      </div>
                      <p className="text-lg font-bold text-blue-600">
                        {formatCurrency(gestor.lucro)}
                      </p>
                    </div>

                    <div className="p-3 bg-muted/30 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-muted-foreground">
                          Comissão
                        </span>
                        <Crown className="w-3 h-3 text-orange-600" />
                      </div>
                      <p className="text-lg font-bold text-orange-600">
                        {formatCurrency(gestor.comissao)}
                      </p>
                    </div>
                  </div>

                  <div className="w-full md:w-48 h-24">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">ROI</span>
                      <Badge
                        className={
                          gestor.roi >= 150
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                            : gestor.roi >= 100
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                        }
                      >
                        {formatPercentage(gestor.roi)}
                      </Badge>
                    </div>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={gestor.roiData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="mes" tick={{ fontSize: 10 }} />
                        <YAxis
                          domain={['auto', 'auto']}
                          tick={{ fontSize: 10 }}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="valor"
                          stroke="#3b82f6"
                          fill="#3b82f6"
                          fillOpacity={0.3}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {filteredGestores.length === 0 && (
        <div className="flex items-center justify-center h-64 border-2 border-dashed border-muted-foreground/25 rounded-lg">
          <div className="text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              Nenhum gestor encontrado
            </h3>
            <p className="text-sm text-muted-foreground">
              Tente ajustar os filtros de busca ou adicione novos gestores.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
