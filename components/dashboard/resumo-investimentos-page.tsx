'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  CalendarIcon,
  DollarSign,
  Euro,
  TrendingUp,
  TrendingDown,
  Search,
  Building,
  Users,
  Globe,
  Target,
  BarChart3,
  PieChart,
  Receipt,
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber } from '@/lib/utils';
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

interface ProjetoInvestimento {
  id: string;
  mes: string;
  projeto: {
    avatar?: string;
    nome: string;
  };
  moeda: 'USD' | 'BRL';
  investimento: number;
}

interface GestorInvestimento {
  id: string;
  mes: string;
  gestor: {
    avatar?: string;
    nome: string;
  };
  moeda: 'USD' | 'BRL';
  investimento: number;
}

interface ContaInvestimento {
  id: string;
  mes: string;
  nomeConta: string;
  idConta: string;
  gestor: {
    avatar?: string;
    nome: string;
  };
  projeto: {
    avatar?: string;
    nome: string;
  };
  moeda: 'USD' | 'BRL';
  investimento: number;
}

export default function ResumoInvestimentosPage() {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<DateRange>({
    from: new Date(2024, 11, 1), // December 1, 2024
    to: new Date(2024, 11, 15), // December 15, 2024
  });

  const [currencyRates, setCurrencyRates] = useState<CurrencyRates>({
    usd: { rate: 5.42, change: 0.12, trend: 'up' as const },
    eur: { rate: 5.89, change: -0.08, trend: 'down' as const },
  });

  // Search states
  const [searchProjeto, setSearchProjeto] = useState('');
  const [searchGestor, setSearchGestor] = useState('');
  const [searchConta, setSearchConta] = useState('');

  // Sorting states
  const [sortColumnProjeto, setSortColumnProjeto] =
    useState<keyof ProjetoInvestimento>('mes');
  const [sortDirectionProjeto, setSortDirectionProjeto] = useState<
    'asc' | 'desc'
  >('asc');

  const [sortColumnGestor, setSortColumnGestor] =
    useState<keyof GestorInvestimento>('mes');
  const [sortDirectionGestor, setSortDirectionGestor] = useState<
    'asc' | 'desc'
  >('asc');

  const [sortColumnConta, setSortColumnConta] =
    useState<keyof ContaInvestimento>('mes');
  const [sortDirectionConta, setSortDirectionConta] = useState<'asc' | 'desc'>(
    'asc'
  );

  // Mock data for projetos
  const [projetosData] = useState<ProjetoInvestimento[]>([
    {
      id: '1',
      mes: 'Mai',
      projeto: {
        avatar:
          'https://images.pexels.com/photos/5632402/pexels-photo-5632402.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Black Friday Campaign',
      },
      moeda: 'USD',
      investimento: 25000,
    },
    {
      id: '2',
      mes: 'Mai',
      projeto: {
        avatar:
          'https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Tech Gadgets Launch',
      },
      moeda: 'BRL',
      investimento: 85000,
    },
    {
      id: '3',
      mes: 'Jun',
      projeto: {
        avatar:
          'https://images.pexels.com/photos/356056/pexels-photo-356056.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Summer Collection',
      },
      moeda: 'USD',
      investimento: 18500,
    },
    {
      id: '4',
      mes: 'Jun',
      projeto: {
        avatar:
          'https://images.pexels.com/photos/416778/pexels-photo-416778.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Fitness Equipment',
      },
      moeda: 'BRL',
      investimento: 62000,
    },
    {
      id: '5',
      mes: 'Jul',
      projeto: {
        avatar:
          'https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Beauty Premium',
      },
      moeda: 'USD',
      investimento: 32000,
    },
    {
      id: '6',
      mes: 'Jul',
      projeto: {
        avatar:
          'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Home Decor',
      },
      moeda: 'BRL',
      investimento: 45000,
    },
    {
      id: '7',
      mes: 'Jul',
      projeto: {
        avatar:
          'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Automotive Parts',
      },
      moeda: 'USD',
      investimento: 28000,
    },
  ]);

  // Mock data for gestores
  const [gestoresData] = useState<GestorInvestimento[]>([
    {
      id: '1',
      mes: 'Mai',
      gestor: {
        avatar: '',
        nome: 'Ana Silva',
      },
      moeda: 'USD',
      investimento: 45000,
    },
    {
      id: '2',
      mes: 'Mai',
      gestor: {
        avatar: '',
        nome: 'Pedro Almeida',
      },
      moeda: 'BRL',
      investimento: 125000,
    },
    {
      id: '3',
      mes: 'Jun',
      gestor: {
        avatar: '',
        nome: 'Juliana Mendes',
      },
      moeda: 'USD',
      investimento: 38500,
    },
    {
      id: '4',
      mes: 'Jun',
      gestor: {
        avatar: '',
        nome: 'Carlos Santos',
      },
      moeda: 'BRL',
      investimento: 89000,
    },
    {
      id: '5',
      mes: 'Jul',
      gestor: {
        avatar: '',
        nome: 'Maria Oliveira',
      },
      moeda: 'USD',
      investimento: 52000,
    },
    {
      id: '6',
      mes: 'Jul',
      gestor: {
        avatar: '',
        nome: 'Rafael Lima',
      },
      moeda: 'BRL',
      investimento: 78000,
    },
  ]);

  // Mock data for contas
  const [contasData] = useState<ContaInvestimento[]>([
    {
      id: '1',
      mes: 'Mai',
      nomeConta: 'Google Ads Principal BR',
      idConta: 'GA-123-456-7890',
      gestor: {
        avatar: '',
        nome: 'Ana Silva',
      },
      projeto: {
        avatar:
          'https://images.pexels.com/photos/5632402/pexels-photo-5632402.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Black Friday Campaign',
      },
      moeda: 'USD',
      investimento: 15000,
    },
    {
      id: '2',
      mes: 'Mai',
      nomeConta: 'Facebook Ads BR',
      idConta: 'FB-987-654-3210',
      gestor: {
        avatar: '',
        nome: 'Pedro Almeida',
      },
      projeto: {
        avatar:
          'https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Tech Gadgets Launch',
      },
      moeda: 'BRL',
      investimento: 45000,
    },
    {
      id: '3',
      mes: 'Mai',
      nomeConta: 'Google Ads Secundária',
      idConta: 'GA-555-888-9999',
      gestor: {
        avatar: '',
        nome: 'Ana Silva',
      },
      projeto: {
        avatar:
          'https://images.pexels.com/photos/5632402/pexels-photo-5632402.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Black Friday Campaign',
      },
      moeda: 'USD',
      investimento: 10000,
    },
    {
      id: '4',
      mes: 'Jun',
      nomeConta: 'Instagram Ads',
      idConta: 'IG-111-222-3333',
      gestor: {
        avatar: '',
        nome: 'Juliana Mendes',
      },
      projeto: {
        avatar:
          'https://images.pexels.com/photos/356056/pexels-photo-356056.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Summer Collection',
      },
      moeda: 'USD',
      investimento: 18500,
    },
    {
      id: '5',
      mes: 'Jun',
      nomeConta: 'TikTok Ads BR',
      idConta: 'TT-444-555-6666',
      gestor: {
        avatar: '',
        nome: 'Carlos Santos',
      },
      projeto: {
        avatar:
          'https://images.pexels.com/photos/416778/pexels-photo-416778.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Fitness Equipment',
      },
      moeda: 'BRL',
      investimento: 32000,
    },
    {
      id: '6',
      mes: 'Jun',
      nomeConta: 'YouTube Ads',
      idConta: 'YT-777-888-9999',
      gestor: {
        avatar: '',
        nome: 'Carlos Santos',
      },
      projeto: {
        avatar:
          'https://images.pexels.com/photos/416778/pexels-photo-416778.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Fitness Equipment',
      },
      moeda: 'BRL',
      investimento: 30000,
    },
    {
      id: '7',
      mes: 'Jul',
      nomeConta: 'LinkedIn Ads',
      idConta: 'LI-123-789-4560',
      gestor: {
        avatar: '',
        nome: 'Maria Oliveira',
      },
      projeto: {
        avatar:
          'https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Beauty Premium',
      },
      moeda: 'USD',
      investimento: 22000,
    },
    {
      id: '8',
      mes: 'Jul',
      nomeConta: 'Pinterest Ads',
      idConta: 'PT-456-123-7890',
      gestor: {
        avatar: '',
        nome: 'Rafael Lima',
      },
      projeto: {
        avatar:
          'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Home Decor',
      },
      moeda: 'BRL',
      investimento: 25000,
    },
    {
      id: '9',
      mes: 'Jul',
      nomeConta: 'Snapchat Ads',
      idConta: 'SC-789-456-1230',
      gestor: {
        avatar: '',
        nome: 'Maria Oliveira',
      },
      projeto: {
        avatar:
          'https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Beauty Premium',
      },
      moeda: 'USD',
      investimento: 10000,
    },
    {
      id: '10',
      mes: 'Jul',
      nomeConta: 'Twitter Ads',
      idConta: 'TW-321-654-9870',
      gestor: {
        avatar: '',
        nome: 'Rafael Lima',
      },
      projeto: {
        avatar:
          'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=100',
        nome: 'Automotive Parts',
      },
      moeda: 'USD',
      investimento: 28000,
    },
  ]);

  // Filter data based on search
  const filteredProjetos = projetosData.filter(
    (projeto) =>
      projeto.projeto.nome
        .toLowerCase()
        .includes(searchProjeto.toLowerCase()) ||
      projeto.mes.toLowerCase().includes(searchProjeto.toLowerCase())
  );

  const filteredGestores = gestoresData.filter(
    (gestor) =>
      gestor.gestor.nome.toLowerCase().includes(searchGestor.toLowerCase()) ||
      gestor.mes.toLowerCase().includes(searchGestor.toLowerCase())
  );

  const filteredContas = contasData.filter(
    (conta) =>
      conta.nomeConta.toLowerCase().includes(searchConta.toLowerCase()) ||
      conta.idConta.toLowerCase().includes(searchConta.toLowerCase()) ||
      conta.gestor.nome.toLowerCase().includes(searchConta.toLowerCase()) ||
      conta.projeto.nome.toLowerCase().includes(searchConta.toLowerCase()) ||
      conta.mes.toLowerCase().includes(searchConta.toLowerCase())
  );

  // Calculate totals
  const totalInvestimentoProjetos = filteredProjetos.reduce(
    (total, projeto) => {
      const valor =
        projeto.moeda === 'USD'
          ? projeto.investimento * currencyRates.usd.rate
          : projeto.investimento;
      return total + valor;
    },
    0
  );

  const totalInvestimentoGestores = filteredGestores.reduce((total, gestor) => {
    const valor =
      gestor.moeda === 'USD'
        ? gestor.investimento * currencyRates.usd.rate
        : gestor.investimento;
    return total + valor;
  }, 0);

  const totalInvestimentoContas = filteredContas.reduce((total, conta) => {
    const valor =
      conta.moeda === 'USD'
        ? conta.investimento * currencyRates.usd.rate
        : conta.investimento;
    return total + valor;
  }, 0);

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

  // Sorting handlers
  const handleSortProjeto = (column: keyof ProjetoInvestimento) => {
    if (sortColumnProjeto === column) {
      setSortDirectionProjeto(sortDirectionProjeto === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumnProjeto(column);
      setSortDirectionProjeto('asc');
    }
  };

  const handleSortGestor = (column: keyof GestorInvestimento) => {
    if (sortColumnGestor === column) {
      setSortDirectionGestor(sortDirectionGestor === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumnGestor(column);
      setSortDirectionGestor('asc');
    }
  };

  const handleSortConta = (column: keyof ContaInvestimento) => {
    if (sortColumnConta === column) {
      setSortDirectionConta(sortDirectionConta === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumnConta(column);
      setSortDirectionConta('asc');
    }
  };

  const getSortIcon = (
    column: string,
    currentColumn: string,
    direction: 'asc' | 'desc'
  ) => {
    if (column === currentColumn) {
      return direction === 'asc' ? (
        <ChevronUp className="w-3 h-3" />
      ) : (
        <ChevronDown className="w-3 h-3" />
      );
    }
    return <ArrowUpDown className="w-3 h-3" />;
  };

  // Function to get nested property value
  const getNestedValue = (obj: any, path: string) => {
    return path.split('.').reduce((prev, curr) => {
      return prev ? prev[curr] : null;
    }, obj);
  };

  // Sort data
  const sortedProjetos = [...filteredProjetos].sort((a, b) => {
    let aValue = a[sortColumnProjeto];
    let bValue = b[sortColumnProjeto];

    // Handle projeto object
    if (sortColumnProjeto === 'projeto') {
      aValue = a.projeto.nome;
      bValue = b.projeto.nome;
    }

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirectionProjeto === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirectionProjeto === 'asc' ? aValue - bValue : bValue - aValue;
    }

    return 0;
  });

  const sortedGestores = [...filteredGestores].sort((a, b) => {
    let aValue = a[sortColumnGestor];
    let bValue = b[sortColumnGestor];

    // Handle gestor object
    if (sortColumnGestor === 'gestor') {
      aValue = a.gestor.nome;
      bValue = b.gestor.nome;
    }

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirectionGestor === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirectionGestor === 'asc' ? aValue - bValue : bValue - aValue;
    }

    return 0;
  });

  const sortedContas = [...filteredContas].sort((a, b) => {
    let aValue = a[sortColumnConta];
    let bValue = b[sortColumnConta];

    // Handle nested objects
    if (sortColumnConta === 'gestor') {
      aValue = a.gestor.nome;
      bValue = b.gestor.nome;
    } else if (sortColumnConta === 'projeto') {
      aValue = a.projeto.nome;
      bValue = b.projeto.nome;
    }

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirectionConta === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirectionConta === 'asc' ? aValue - bValue : bValue - aValue;
    }

    return 0;
  });

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const formatMoeda = (valor: number, moeda: 'USD' | 'BRL') => {
    if (moeda === 'USD') {
      return `US$ ${valor.toLocaleString('en-US')}`;
    }
    return formatCurrency(valor);
  };

  const getMoedaIcon = (moeda: 'USD' | 'BRL') => {
    return moeda === 'USD' ? (
      <DollarSign className="w-4 h-4 text-green-600" />
    ) : (
      <Receipt className="w-4 h-4 text-blue-600" />
    );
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
            Resumo de Investimentos
          </h1>
          <p className="text-muted-foreground">
            Análise detalhada de investimentos por projeto, gestor e conta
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
      <div className="flex justify-center py-6">
        <div className="flex items-center space-x-4">
          <Avatar className="h-16 w-16 ring-4 ring-primary/20">
            <AvatarImage src="" alt="TwoD Marketing Agency" />
            <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
              <Building className="w-8 h-8" />
            </AvatarFallback>
          </Avatar>
          <div className="text-center">
            <h2 className="text-xl font-bold">TwoD Marketing Agency</h2>
            <p className="text-muted-foreground">Resumo de Investimentos</p>
          </div>
        </div>
      </div>

      {/* Two Tables Side by Side */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Detalhamento por Projeto */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <Target className="w-5 h-5" />
                <span>Detalhamento por Projeto</span>
              </CardTitle>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar projetos..."
                value={searchProjeto}
                onChange={(e) => setSearchProjeto(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSortProjeto('mes')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Mês</span>
                        {getSortIcon(
                          'mes',
                          sortColumnProjeto,
                          sortDirectionProjeto
                        )}
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSortProjeto('projeto')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Projeto</span>
                        {getSortIcon(
                          'projeto',
                          sortColumnProjeto,
                          sortDirectionProjeto
                        )}
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSortProjeto('moeda')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Moeda</span>
                        {getSortIcon(
                          'moeda',
                          sortColumnProjeto,
                          sortDirectionProjeto
                        )}
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSortProjeto('investimento')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Investimento</span>
                        {getSortIcon(
                          'investimento',
                          sortColumnProjeto,
                          sortDirectionProjeto
                        )}
                      </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedProjetos.map((projeto) => (
                    <TableRow key={projeto.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">
                        {projeto.mes}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage
                              src={projeto.projeto.avatar}
                              alt={projeto.projeto.nome}
                            />
                            <AvatarFallback className="text-xs">
                              {getInitials(projeto.projeto.nome)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-sm">
                            {projeto.projeto.nome}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {getMoedaIcon(projeto.moeda)}
                          <span className="font-medium">{projeto.moeda}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-red-600">
                        {formatMoeda(projeto.investimento, projeto.moeda)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="mt-4 pt-4 border-t bg-muted/30 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Total Investimento:</span>
                <span className="font-bold text-lg text-red-600">
                  {formatCurrency(totalInvestimentoProjetos)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detalhamento por Gestor */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>Detalhamento por Gestor</span>
              </CardTitle>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar gestores..."
                value={searchGestor}
                onChange={(e) => setSearchGestor(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSortGestor('mes')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Mês</span>
                        {getSortIcon(
                          'mes',
                          sortColumnGestor,
                          sortDirectionGestor
                        )}
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSortGestor('gestor')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Gestor</span>
                        {getSortIcon(
                          'gestor',
                          sortColumnGestor,
                          sortDirectionGestor
                        )}
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSortGestor('moeda')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Moeda</span>
                        {getSortIcon(
                          'moeda',
                          sortColumnGestor,
                          sortDirectionGestor
                        )}
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSortGestor('investimento')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Investimento</span>
                        {getSortIcon(
                          'investimento',
                          sortColumnGestor,
                          sortDirectionGestor
                        )}
                      </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedGestores.map((gestor) => (
                    <TableRow key={gestor.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">
                        {gestor.mes}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage
                              src={gestor.gestor.avatar}
                              alt={gestor.gestor.nome}
                            />
                            <AvatarFallback className="text-xs">
                              {getInitials(gestor.gestor.nome)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-sm">
                            {gestor.gestor.nome}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {getMoedaIcon(gestor.moeda)}
                          <span className="font-medium">{gestor.moeda}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-red-600">
                        {formatMoeda(gestor.investimento, gestor.moeda)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="mt-4 pt-4 border-t bg-muted/30 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Total Investimento:</span>
                <span className="font-bold text-lg text-red-600">
                  {formatCurrency(totalInvestimentoGestores)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detalhamento por Contas - Full Width */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Globe className="w-5 h-5" />
              <span>Detalhamento por Contas</span>
            </CardTitle>
          </div>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar contas, gestores ou projetos..."
              value={searchConta}
              onChange={(e) => setSearchConta(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSortConta('mes')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Mês</span>
                      {getSortIcon('mes', sortColumnConta, sortDirectionConta)}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSortConta('nomeConta')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Nome da Conta</span>
                      {getSortIcon(
                        'nomeConta',
                        sortColumnConta,
                        sortDirectionConta
                      )}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSortConta('idConta')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>ID da Conta</span>
                      {getSortIcon(
                        'idConta',
                        sortColumnConta,
                        sortDirectionConta
                      )}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSortConta('gestor')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Gestor</span>
                      {getSortIcon(
                        'gestor',
                        sortColumnConta,
                        sortDirectionConta
                      )}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSortConta('projeto')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Projeto</span>
                      {getSortIcon(
                        'projeto',
                        sortColumnConta,
                        sortDirectionConta
                      )}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSortConta('moeda')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Moeda</span>
                      {getSortIcon(
                        'moeda',
                        sortColumnConta,
                        sortDirectionConta
                      )}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSortConta('investimento')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Investimento</span>
                      {getSortIcon(
                        'investimento',
                        sortColumnConta,
                        sortDirectionConta
                      )}
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedContas.map((conta) => (
                  <TableRow key={conta.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">{conta.mes}</TableCell>
                    <TableCell className="font-medium">
                      {conta.nomeConta}
                    </TableCell>
                    <TableCell>
                      <code className="bg-muted px-2 py-1 rounded text-xs font-mono">
                        {conta.idConta}
                      </code>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage
                            src={conta.gestor.avatar}
                            alt={conta.gestor.nome}
                          />
                          <AvatarFallback className="text-xs">
                            {getInitials(conta.gestor.nome)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-sm">
                          {conta.gestor.nome}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage
                            src={conta.projeto.avatar}
                            alt={conta.projeto.nome}
                          />
                          <AvatarFallback className="text-xs">
                            {getInitials(conta.projeto.nome)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-sm">
                          {conta.projeto.nome}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        {getMoedaIcon(conta.moeda)}
                        <span className="font-medium">{conta.moeda}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-red-600">
                      {formatMoeda(conta.investimento, conta.moeda)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="mt-4 pt-4 border-t bg-muted/30 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Total Investimento:</span>
              <span className="font-bold text-lg text-red-600">
                {formatCurrency(totalInvestimentoContas)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Target className="w-5 h-5 text-blue-600" />
              <span>Investimentos por Projeto</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Total de Projetos
                </span>
                <span className="font-bold">{filteredProjetos.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Investimento Total
                </span>
                <span className="font-bold text-red-600">
                  {formatCurrency(totalInvestimentoProjetos)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Média por Projeto
                </span>
                <span className="font-bold text-blue-600">
                  {formatCurrency(
                    filteredProjetos.length > 0
                      ? totalInvestimentoProjetos / filteredProjetos.length
                      : 0
                  )}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Users className="w-5 h-5 text-green-600" />
              <span>Investimentos por Gestor</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Total de Gestores
                </span>
                <span className="font-bold">{filteredGestores.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Investimento Total
                </span>
                <span className="font-bold text-red-600">
                  {formatCurrency(totalInvestimentoGestores)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Média por Gestor
                </span>
                <span className="font-bold text-green-600">
                  {formatCurrency(
                    filteredGestores.length > 0
                      ? totalInvestimentoGestores / filteredGestores.length
                      : 0
                  )}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Globe className="w-5 h-5 text-purple-600" />
              <span>Investimentos por Conta</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Total de Contas
                </span>
                <span className="font-bold">{filteredContas.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Investimento Total
                </span>
                <span className="font-bold text-red-600">
                  {formatCurrency(totalInvestimentoContas)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Média por Conta
                </span>
                <span className="font-bold text-purple-600">
                  {formatCurrency(
                    filteredContas.length > 0
                      ? totalInvestimentoContas / filteredContas.length
                      : 0
                  )}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Analytics */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-orange-600" />
              <span>Distribuição por Moeda</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex items-center space-x-2">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  <span className="font-medium">USD</span>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600">
                    US${' '}
                    {filteredContas
                      .filter((c) => c.moeda === 'USD')
                      .reduce((sum, c) => sum + c.investimento, 0)
                      .toLocaleString('en-US')}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {filteredContas.filter((c) => c.moeda === 'USD').length}{' '}
                    contas
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Receipt className="w-4 h-4 text-blue-600" />
                  <span className="font-medium">BRL</span>
                </div>
                <div className="text-right">
                  <p className="font-bold text-blue-600">
                    {formatCurrency(
                      filteredContas
                        .filter((c) => c.moeda === 'BRL')
                        .reduce((sum, c) => sum + c.investimento, 0)
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {filteredContas.filter((c) => c.moeda === 'BRL').length}{' '}
                    contas
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <PieChart className="w-5 h-5 text-indigo-600" />
              <span>Distribuição por Mês</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {['Mai', 'Jun', 'Jul'].map((mes) => {
                const investimentoMes = filteredContas
                  .filter((c) => c.mes === mes)
                  .reduce((sum, c) => {
                    const valor =
                      c.moeda === 'USD'
                        ? c.investimento * currencyRates.usd.rate
                        : c.investimento;
                    return sum + valor;
                  }, 0);
                const contasMes = filteredContas.filter(
                  (c) => c.mes === mes
                ).length;

                return (
                  <div
                    key={mes}
                    className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                  >
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-indigo-600 rounded-full" />
                      <span className="font-medium">{mes}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-indigo-600">
                        {formatCurrency(investimentoMes)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {contasMes} contas
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
