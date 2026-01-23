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
import { apiService } from '@/lib/api';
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
  const [gestores, setGestores] = useState<Gestor[]>([]);

  useEffect(() => {
    let isActive = true;

    const fetchGestores = async () => {
      try {
        setLoading(true);
        const data = await apiService.getManagers();

        if (!isActive) return;

        if (Array.isArray(data)) {
          setGestores(
            data.map((manager: any, index: number): Gestor => ({
              id: String(manager.id ?? manager.uuid ?? index),
              nome: manager.fullName ?? manager.nome ?? 'Gestor sem nome',
              cargo: manager.role ?? manager.cargo ?? 'Gestor',
              email: manager.email ?? manager.mail ?? 'sem-email@dominio.com',
              receita: Number(manager.revenue ?? manager.receita ?? 0),
              investimento: Number(manager.investment ?? manager.investimento ?? 0),
              lucro: Number(manager.profit ?? manager.lucro ?? 0),
              comissao: Number(manager.commission ?? manager.comissao ?? 0),
              roi: Number(manager.roi ?? 0),
              roiData:
                Array.isArray(manager.roiData) && manager.roiData.length > 0
                  ? manager.roiData
                  : [{ mes: 'Jan', valor: Number(manager.roi ?? 0) }],
              avatar: manager.avatar,
            }))
          );
        }
      } catch (error) {
        console.error('Erro ao buscar gestores', error);
      } finally {
        if (isActive) setLoading(false);
      }
    };

    fetchGestores();

    return () => {
      isActive = false;
    };
  }, []);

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
    // setSelectedGestorId(gestorId);
    // setCurrentView('details');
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
