'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  CalendarIcon,
  DollarSign,
  Euro,
  TrendingUp,
  TrendingDown,
  Copy,
  Eye,
  EyeOff,
  CheckCircle,
  CreditCard,
  Receipt,
  MoreHorizontal,
  Plus,
  Building,
  Users,
  Briefcase,
  PiggyBank,
  Target,
  BarChart3,
  Trash,
  Edit,
  AlertTriangle,
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
} from 'lucide-react';
import { format, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { DateRange } from 'react-day-picker';
import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import { toast } from 'sonner';

interface CurrencyRate {
  rate: number;
  change: number;
  trend: 'up' | 'down';
}

interface CurrencyRates {
  usd: CurrencyRate;
  eur: CurrencyRate;
}

interface GestorData {
  id: string;
  gestor: {
    avatar?: string;
    nome: string;
    cargo: string;
  };
  projetos: Array<{
    id: string;
    nome: string;
    thumbnail?: string;
  }>;
  receita: number;
  investimento: number;
  lucro: number;
  comissao: number;
  roi: number;
  payoneer: string;
  status: 'pendente' | 'finalizado' | 'pago';
  hidden: boolean;
}

interface EmpresaData {
  id: string;
  empresa: {
    avatar?: string;
    nome: string;
  };
  receita: number;
  investimento: number;
  lucro: number;
  comissoes: number;
  contingencia: number;
  roi: number;
  revshare: number;
  hidden: boolean;
}

interface GastoData {
  id: string;
  tipo: 'fixos' | 'funcionarios' | 'extras';
  titulo: string;
  valor: number;
  mes: string;
  nota: string;
  status: 'ativo' | 'inativo';
}

interface GastoFormData {
  tipo: string;
  titulo: string;
  valor: string;
  mes: string;
  descricao: string;
}

export default function FinanceiroPage() {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<DateRange>({
    from: new Date(2024, 11, 1), // December 1, 2024
    to: new Date(2024, 11, 15), // December 15, 2024
  });

  const [sortColumn, setSortColumn] = useState<string>('gestor.nome');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const [currencyRates, setCurrencyRates] = useState<CurrencyRates>({
    usd: { rate: 5.42, change: 0.12, trend: 'up' },
    eur: { rate: 5.89, change: -0.08, trend: 'down' },
  });

  const [gastoForm, setGastoForm] = useState<GastoFormData>({
    tipo: '',
    titulo: '',
    valor: '',
    mes: '',
    descricao: '',
  });

  // Mock data for gestores
  const [gestoresData, setGestoresData] = useState<GestorData[]>([
    {
      id: '1',
      gestor: {
        avatar: '',
        nome: 'Ana Silva',
        cargo: 'Gerente de Marketing',
      },
      projetos: [
        {
          id: '1',
          nome: 'Black Friday',
          thumbnail:
            'https://images.pexels.com/photos/5632402/pexels-photo-5632402.jpeg?auto=compress&cs=tinysrgb&w=100',
        },
        {
          id: '2',
          nome: 'Natal 2024',
          thumbnail:
            'https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg?auto=compress&cs=tinysrgb&w=100',
        },
      ],
      receita: 125000,
      investimento: 45000,
      lucro: 80000,
      comissao: 12500,
      roi: 177.8,
      payoneer: '@ana.silva.marketing',
      status: 'finalizado',
      hidden: false,
    },
    {
      id: '2',
      gestor: {
        avatar: '',
        nome: 'Pedro Almeida',
        cargo: 'Especialista em Campanhas',
      },
      projetos: [
        {
          id: '3',
          nome: 'Tech Gadgets',
          thumbnail:
            'https://images.pexels.com/photos/356056/pexels-photo-356056.jpeg?auto=compress&cs=tinysrgb&w=100',
        },
      ],
      receita: 89000,
      investimento: 32000,
      lucro: 57000,
      comissao: 8900,
      roi: 178.1,
      payoneer: '@pedro.almeida.ads',
      status: 'pendente',
      hidden: false,
    },
    {
      id: '3',
      gestor: {
        avatar: '',
        nome: 'Juliana Mendes',
        cargo: 'Analista de Performance',
      },
      projetos: [
        {
          id: '4',
          nome: 'Fitness Equipment',
          thumbnail:
            'https://images.pexels.com/photos/416778/pexels-photo-416778.jpeg?auto=compress&cs=tinysrgb&w=100',
        },
        {
          id: '5',
          nome: 'Beauty Premium',
          thumbnail:
            'https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg?auto=compress&cs=tinysrgb&w=100',
        },
      ],
      receita: 156000,
      investimento: 68000,
      lucro: 88000,
      comissao: 15600,
      roi: 129.4,
      payoneer: '@juliana.performance',
      status: 'pago',
      hidden: false,
    },
  ]);

  // Mock data for empresa
  const [empresaData] = useState<EmpresaData>({
    id: '1',
    empresa: {
      avatar: '',
      nome: 'TwoD Marketing Agency',
    },
    receita: 370000,
    investimento: 145000,
    lucro: 225000,
    comissoes: 37000,
    contingencia: 18500,
    roi: 155.2,
    revshare: 74000,
    hidden: false,
  });

  // Mock data for gastos
  const [gastosData, setGastosData] = useState<GastoData[]>([
    // Gastos Fixos
    {
      id: '1',
      tipo: 'fixos',
      titulo: 'Aluguel do Escritório',
      valor: 8500,
      mes: 'dezembro',
      nota: 'Escritório principal São Paulo',
      status: 'ativo',
    },
    {
      id: '2',
      tipo: 'fixos',
      titulo: 'Internet e Telefonia',
      valor: 1200,
      mes: 'dezembro',
      nota: 'Plano empresarial',
      status: 'ativo',
    },
    {
      id: '3',
      tipo: 'fixos',
      titulo: 'Software e Licenças',
      valor: 3400,
      mes: 'dezembro',
      nota: 'Adobe, Microsoft, ferramentas',
      status: 'ativo',
    },
    {
      id: '4',
      tipo: 'fixos',
      titulo: 'Energia Elétrica',
      valor: 850,
      mes: 'dezembro',
      nota: 'Conta de luz',
      status: 'ativo',
    },

    // Gastos com Funcionários
    {
      id: '5',
      tipo: 'funcionarios',
      titulo: 'Salários Equipe',
      valor: 45000,
      mes: 'dezembro',
      nota: '12 funcionários',
      status: 'ativo',
    },
    {
      id: '6',
      tipo: 'funcionarios',
      titulo: 'Benefícios',
      valor: 8500,
      mes: 'dezembro',
      nota: 'VR, VT, Plano de Saúde',
      status: 'ativo',
    },
    {
      id: '7',
      tipo: 'funcionarios',
      titulo: 'FGTS e Encargos',
      valor: 12000,
      mes: 'dezembro',
      nota: 'Encargos trabalhistas',
      status: 'ativo',
    },

    // Gastos Extras
    {
      id: '8',
      tipo: 'extras',
      titulo: 'Marketing da Empresa',
      valor: 5500,
      mes: 'dezembro',
      nota: 'Campanhas próprias',
      status: 'ativo',
    },
    {
      id: '9',
      tipo: 'extras',
      titulo: 'Treinamentos',
      valor: 2800,
      mes: 'dezembro',
      nota: 'Cursos e certificações',
      status: 'ativo',
    },
    {
      id: '10',
      tipo: 'extras',
      titulo: 'Equipamentos',
      valor: 12000,
      mes: 'dezembro',
      nota: 'Notebooks e monitores',
      status: 'ativo',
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

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'finalizado':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'pendente':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'pago':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'ativo':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'inativo':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'finalizado':
        return 'Finalizado';
      case 'pendente':
        return 'Pendente';
      case 'pago':
        return 'Pago';
      case 'ativo':
        return 'Ativo';
      case 'inativo':
        return 'Inativo';
      default:
        return status;
    }
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (column: string) => {
    if (sortColumn === column) {
      return sortDirection === 'asc' ? (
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

  // Sort gestores data
  const sortedGestores = [...gestoresData].sort((a, b) => {
    const aValue = getNestedValue(a, sortColumn);
    const bValue = getNestedValue(b, sortColumn);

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

  const handleCopyPayoneer = async (payoneer: string) => {
    try {
      await navigator.clipboard.writeText(payoneer);
      toast.success('Payoneer copiado para a área de transferência!');
    } catch (error) {
      toast.error('Erro ao copiar Payoneer');
    }
  };

  const handleGestorAction = (action: string, gestorId: string) => {
    switch (action) {
      case 'esconder':
        setGestoresData((prev) =>
          prev.map((g) => (g.id === gestorId ? { ...g, hidden: !g.hidden } : g))
        );
        toast.success('Linha ocultada temporariamente');
        break;
      case 'finalizar':
        setGestoresData((prev) =>
          prev.map((g) =>
            g.id === gestorId ? { ...g, status: 'finalizado' } : g
          )
        );
        toast.success('Marcado como finalizado');
        break;
      case 'pagamento':
        setGestoresData((prev) =>
          prev.map((g) => (g.id === gestorId ? { ...g, status: 'pago' } : g))
        );
        toast.success('Pagamento informado com sucesso');
        break;
      default:
        toast.info(`Ação "${action}" executada`);
    }
  };

  const handleGastoSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !gastoForm.tipo ||
      !gastoForm.titulo ||
      !gastoForm.valor ||
      !gastoForm.mes
    ) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    const novoGasto: GastoData = {
      id: Date.now().toString(),
      tipo: gastoForm.tipo as 'fixos' | 'funcionarios' | 'extras',
      titulo: gastoForm.titulo,
      valor: parseFloat(gastoForm.valor),
      mes: gastoForm.mes,
      nota: gastoForm.descricao,
      status: 'ativo',
    };

    setGastosData((prev) => [...prev, novoGasto]);
    setGastoForm({ tipo: '', titulo: '', valor: '', mes: '', descricao: '' });
    toast.success('Gasto inserido com sucesso!');
  };

  const handleGastoAction = (action: string, gastoId: string) => {
    switch (action) {
      case 'inativar':
        setGastosData((prev) =>
          prev.map((g) =>
            g.id === gastoId
              ? { ...g, status: g.status === 'ativo' ? 'inativo' : 'ativo' }
              : g
          )
        );
        toast.success('Status alterado com sucesso');
        break;
      case 'remover':
        setGastosData((prev) => prev.filter((g) => g.id !== gastoId));
        toast.success('Gasto removido com sucesso');
        break;
      default:
        toast.info(`Ação "${action}" executada`);
    }
  };

  const getGastosByTipo = (tipo: 'fixos' | 'funcionarios' | 'extras') => {
    return gastosData.filter((g) => g.tipo === tipo);
  };

  const getTotalGastosByTipo = (tipo: 'fixos' | 'funcionarios' | 'extras') => {
    return getGastosByTipo(tipo)
      .filter((g) => g.status === 'ativo')
      .reduce((total, g) => total + g.valor, 0);
  };

  // Cálculos para valores brutos
  const valoresBrutos = {
    receita: empresaData.receita,
    revshare: empresaData.revshare,
    investimento: empresaData.investimento,
    gastosFixos: getTotalGastosByTipo('fixos'),
    gastosFuncionarios: getTotalGastosByTipo('funcionarios'),
    gastosExtras: getTotalGastosByTipo('extras'),
    contingencia: empresaData.contingencia,
    andhy: 25000, // Valor fixo exemplo
    comissoesPagas: empresaData.comissoes,
    lucroLiquido: 0, // Será calculado
  };

  valoresBrutos.lucroLiquido =
    valoresBrutos.receita -
    valoresBrutos.investimento -
    valoresBrutos.gastosFixos -
    valoresBrutos.gastosFuncionarios -
    valoresBrutos.gastosExtras -
    valoresBrutos.contingencia -
    valoresBrutos.andhy -
    valoresBrutos.comissoesPagas;

  const roiEmpresa =
    valoresBrutos.investimento > 0
      ? (valoresBrutos.lucroLiquido / valoresBrutos.investimento) * 100
      : 0;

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
          <h1 className="text-3xl font-bold tracking-tight">Financeiro</h1>
          <p className="text-muted-foreground">
            Gestão financeira completa e fechamento mensal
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
                !dateRange.from && 'text-muted-foreground'
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateRange.from ? (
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

      {/* Fechamento Mensal Table */}
      <Card>
        <CardHeader>
          <CardTitle>Fechamento Mensal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('gestor.nome')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Gestor</span>
                      {getSortIcon('gestor.nome')}
                    </div>
                  </TableHead>
                  <TableHead>Projetos</TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('receita')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Receita</span>
                      {getSortIcon('receita')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('investimento')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Investimento</span>
                      {getSortIcon('investimento')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('lucro')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Lucro</span>
                      {getSortIcon('lucro')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('comissao')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Comissão</span>
                      {getSortIcon('comissao')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('roi')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>ROI</span>
                      {getSortIcon('roi')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('payoneer')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Payoneer</span>
                      {getSortIcon('payoneer')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Status</span>
                      {getSortIcon('status')}
                    </div>
                  </TableHead>
                  <TableHead className="w-[120px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedGestores.map((gestor) => (
                  <TableRow
                    key={gestor.id}
                    className={cn(
                      'hover:bg-muted/50',
                      gestor.hidden && 'opacity-30 blur-sm'
                    )}
                  >
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage
                            src={gestor.gestor.avatar}
                            alt={gestor.gestor.nome}
                          />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {getInitials(gestor.gestor.nome)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{gestor.gestor.nome}</p>
                          <p className="text-sm text-muted-foreground">
                            {gestor.gestor.cargo}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex -space-x-2">
                        {gestor.projetos.slice(0, 3).map((projeto, index) => (
                          <div
                            key={projeto.id}
                            className="w-8 h-8 rounded-full border-2 border-background overflow-hidden"
                            title={projeto.nome}
                          >
                            {projeto.thumbnail ? (
                              <img
                                src={projeto.thumbnail}
                                alt={projeto.nome}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                                {projeto.nome.charAt(0)}
                              </div>
                            )}
                          </div>
                        ))}
                        {gestor.projetos.length > 3 && (
                          <div className="w-8 h-8 rounded-full border-2 border-background bg-muted flex items-center justify-center text-xs font-medium">
                            +{gestor.projetos.length - 3}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-green-600 font-medium">
                      {formatCurrency(gestor.receita)}
                    </TableCell>
                    <TableCell className="text-red-600 font-medium">
                      {formatCurrency(gestor.investimento)}
                    </TableCell>
                    <TableCell className="text-blue-600 font-medium">
                      {formatCurrency(gestor.lucro)}
                    </TableCell>
                    <TableCell className="text-orange-600 font-medium">
                      {formatCurrency(gestor.comissao)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          gestor.roi >= 150
                            ? 'bg-green-100 text-green-800'
                            : gestor.roi >= 100
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }
                      >
                        {formatPercentage(gestor.roi)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <code className="bg-muted px-2 py-1 rounded text-sm font-mono">
                          {gestor.payoneer}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyPayoneer(gestor.payoneer)}
                          className="h-8 w-8 p-0"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(gestor.status)}>
                        {getStatusLabel(gestor.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() =>
                              handleGestorAction('esconder', gestor.id)
                            }
                          >
                            {gestor.hidden ? (
                              <Eye className="mr-2 h-4 w-4" />
                            ) : (
                              <EyeOff className="mr-2 h-4 w-4" />
                            )}
                            {gestor.hidden ? 'Mostrar linha' : 'Esconder linha'}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              handleGestorAction('finalizar', gestor.id)
                            }
                          >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Marcar como finalizado
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              handleGestorAction('pagamento', gestor.id)
                            }
                          >
                            <CreditCard className="mr-2 h-4 w-4" />
                            Informar pagamento realizado
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Empresa Section */}
      <Card>
        <CardHeader>
          <CardTitle>Informações da Empresa</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[200px]">Empresa</TableHead>
                  <TableHead className="w-[120px]">Receita</TableHead>
                  <TableHead className="w-[120px]">Investimento</TableHead>
                  <TableHead className="w-[120px]">Lucro</TableHead>
                  <TableHead className="w-[120px]">Comissões</TableHead>
                  <TableHead className="w-[120px]">Contingência</TableHead>
                  <TableHead className="w-[100px]">ROI</TableHead>
                  <TableHead className="w-[120px]">Revshare</TableHead>
                  <TableHead className="w-[100px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow
                  className={cn(
                    'hover:bg-muted/50',
                    empresaData.hidden && 'opacity-30 blur-sm'
                  )}
                >
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage
                          src={empresaData.empresa.avatar}
                          alt={empresaData.empresa.nome}
                        />
                        <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                          {getInitials(empresaData.empresa.nome)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-lg">
                          {empresaData.empresa.nome}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-green-600 font-medium text-lg">
                    {formatCurrency(empresaData.receita)}
                  </TableCell>
                  <TableCell className="text-red-600 font-medium text-lg">
                    {formatCurrency(empresaData.investimento)}
                  </TableCell>
                  <TableCell className="text-blue-600 font-medium text-lg">
                    {formatCurrency(empresaData.lucro)}
                  </TableCell>
                  <TableCell className="text-orange-600 font-medium text-lg">
                    {formatCurrency(empresaData.comissoes)}
                  </TableCell>
                  <TableCell className="text-purple-600 font-medium text-lg">
                    {formatCurrency(empresaData.contingencia)}
                  </TableCell>
                  <TableCell>
                    <Badge className="text-lg px-3 py-1 bg-green-100 text-green-800">
                      {formatPercentage(empresaData.roi)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-indigo-600 font-medium text-lg">
                    {formatCurrency(empresaData.revshare)}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      <EyeOff className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Inserir Gasto Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>Inserir Gasto</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGastoSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="tipo">Tipo *</Label>
                <Select
                  value={gastoForm.tipo}
                  onValueChange={(value) =>
                    setGastoForm((prev) => ({ ...prev, tipo: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixos">
                      <div className="flex items-center space-x-2">
                        <Building className="w-4 h-4" />
                        <span>Gastos Fixos</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="funcionarios">
                      <div className="flex items-center space-x-2">
                        <Users className="w-4 h-4" />
                        <span>Gastos com Funcionários</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="extras">
                      <div className="flex items-center space-x-2">
                        <Briefcase className="w-4 h-4" />
                        <span>Gastos Extras</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="titulo">Título *</Label>
                <Input
                  id="titulo"
                  value={gastoForm.titulo}
                  onChange={(e) =>
                    setGastoForm((prev) => ({
                      ...prev,
                      titulo: e.target.value,
                    }))
                  }
                  placeholder="Digite o título do gasto"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="valor">Valor *</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="valor"
                    type="number"
                    step="0.01"
                    value={gastoForm.valor}
                    onChange={(e) =>
                      setGastoForm((prev) => ({
                        ...prev,
                        valor: e.target.value,
                      }))
                    }
                    placeholder="0,00"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="mes">Mês de referência *</Label>
                <Select
                  value={gastoForm.mes}
                  onValueChange={(value) =>
                    setGastoForm((prev) => ({ ...prev, mes: value }))
                  }
                >
                  <SelectTrigger>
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
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição</Label>
              <Textarea
                id="descricao"
                value={gastoForm.descricao}
                onChange={(e) =>
                  setGastoForm((prev) => ({
                    ...prev,
                    descricao: e.target.value,
                  }))
                }
                placeholder="Observações sobre o gasto..."
                rows={3}
              />
            </div>

            <Button type="submit" className="w-full md:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Enviar
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Gastos Tables */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Gastos Fixos */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Building className="w-5 h-5" />
                <span>Gastos Fixos</span>
              </div>
              <Badge variant="outline">
                {formatCurrency(getTotalGastosByTipo('fixos'))}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getGastosByTipo('fixos').map((gasto) => (
                <div key={gasto.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">{gasto.titulo}</h4>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleGastoAction('inativar', gasto.id)}
                        className="h-6 w-6 p-0"
                      >
                        {gasto.status === 'ativo' ? (
                          <EyeOff className="w-3 h-3" />
                        ) : (
                          <Eye className="w-3 h-3" />
                        )}
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-red-600"
                          >
                            <Trash className="w-3 h-3" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover Gasto</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja remover este gasto? Esta
                              ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                handleGastoAction('remover', gasto.id)
                              }
                            >
                              Remover
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {gasto.nota}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-green-600">
                      {formatCurrency(gasto.valor)}
                    </span>
                    <Badge className={getStatusColor(gasto.status)}>
                      {getStatusLabel(gasto.status)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Gastos com Funcionários */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>Gastos com Funcionários</span>
              </div>
              <Badge variant="outline">
                {formatCurrency(getTotalGastosByTipo('funcionarios'))}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getGastosByTipo('funcionarios').map((gasto) => (
                <div key={gasto.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">{gasto.titulo}</h4>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleGastoAction('inativar', gasto.id)}
                        className="h-6 w-6 p-0"
                      >
                        {gasto.status === 'ativo' ? (
                          <EyeOff className="w-3 h-3" />
                        ) : (
                          <Eye className="w-3 h-3" />
                        )}
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-red-600"
                          >
                            <Trash className="w-3 h-3" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover Gasto</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja remover este gasto? Esta
                              ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                handleGastoAction('remover', gasto.id)
                              }
                            >
                              Remover
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {gasto.nota}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-blue-600">
                      {formatCurrency(gasto.valor)}
                    </span>
                    <Badge className={getStatusColor(gasto.status)}>
                      {getStatusLabel(gasto.status)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Gastos Extras */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Briefcase className="w-5 h-5" />
                <span>Gastos Extras</span>
              </div>
              <Badge variant="outline">
                {formatCurrency(getTotalGastosByTipo('extras'))}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getGastosByTipo('extras').map((gasto) => (
                <div key={gasto.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">{gasto.titulo}</h4>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleGastoAction('inativar', gasto.id)}
                        className="h-6 w-6 p-0"
                      >
                        {gasto.status === 'ativo' ? (
                          <EyeOff className="w-3 h-3" />
                        ) : (
                          <Eye className="w-3 h-3" />
                        )}
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-red-600"
                          >
                            <Trash className="w-3 h-3" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover Gasto</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja remover este gasto? Esta
                              ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                handleGastoAction('remover', gasto.id)
                              }
                            >
                              Remover
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {gasto.nota}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-purple-600">
                      {formatCurrency(gasto.valor)}
                    </span>
                    <Badge className={getStatusColor(gasto.status)}>
                      {getStatusLabel(gasto.status)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Valores Brutos Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <div className="flex items-center space-x-3">
              <Avatar className="h-12 w-12">
                <AvatarImage
                  src={empresaData.empresa.avatar}
                  alt={empresaData.empresa.nome}
                />
                <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                  {getInitials(empresaData.empresa.nome)}
                </AvatarFallback>
              </Avatar>
              <div>
                <span className="text-xl">{empresaData.empresa.nome}</span>
                <Badge className="ml-3 bg-blue-100 text-blue-800">
                  Fechamento
                </Badge>
              </div>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Valores Absolutos */}
          <div>
            <h3 className="text-lg font-semibold mb-4">
              Valores absolutos lançados no fechamento
            </h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-green-700 dark:text-green-300">
                    Receita
                  </span>
                  <Receipt className="w-4 h-4 text-green-600" />
                </div>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(valoresBrutos.receita)}
                </p>
              </div>

              <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                    Revshare
                  </span>
                  <Target className="w-4 h-4 text-indigo-600" />
                </div>
                <p className="text-2xl font-bold text-indigo-600">
                  {formatCurrency(valoresBrutos.revshare)}
                </p>
              </div>

              <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-red-700 dark:text-red-300">
                    Investimento
                  </span>
                  <DollarSign className="w-4 h-4 text-red-600" />
                </div>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(valoresBrutos.investimento)}
                </p>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Gastos Fixos
                  </span>
                  <Building className="w-4 h-4 text-gray-600" />
                </div>
                <p className="text-2xl font-bold text-gray-600">
                  {formatCurrency(valoresBrutos.gastosFixos)}
                </p>
              </div>

              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                    Gastos com Funcionários
                  </span>
                  <Users className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(valoresBrutos.gastosFuncionarios)}
                </p>
              </div>

              <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
                    Gastos Extras
                  </span>
                  <Briefcase className="w-4 h-4 text-purple-600" />
                </div>
                <p className="text-2xl font-bold text-purple-600">
                  {formatCurrency(valoresBrutos.gastosExtras)}
                </p>
              </div>

              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-yellow-700 dark:text-yellow-300">
                    Contingência
                  </span>
                  <PiggyBank className="w-4 h-4 text-yellow-600" />
                </div>
                <p className="text-2xl font-bold text-yellow-600">
                  {formatCurrency(valoresBrutos.contingencia)}
                </p>
              </div>

              <div className="p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-teal-700 dark:text-teal-300">
                    Andhy
                  </span>
                  <AlertTriangle className="w-4 h-4 text-teal-600" />
                </div>
                <p className="text-2xl font-bold text-teal-600">
                  {formatCurrency(valoresBrutos.andhy)}
                </p>
              </div>

              <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-orange-700 dark:text-orange-300">
                    Comissões Pagas
                  </span>
                  <CreditCard className="w-4 h-4 text-orange-600" />
                </div>
                <p className="text-2xl font-bold text-orange-600">
                  {formatCurrency(valoresBrutos.comissoesPagas)}
                </p>
              </div>
            </div>

            {/* Lucro Líquido - Destaque */}
            <div className="mt-6 p-6 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg text-white">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-lg font-medium opacity-90">
                    Lucro Líquido
                  </span>
                  <p className="text-4xl font-bold">
                    {formatCurrency(valoresBrutos.lucroLiquido)}
                  </p>
                </div>
                <BarChart3 className="w-12 h-12 opacity-80" />
              </div>
            </div>
          </div>

          {/* ROI Chart */}
          <div>
            <h3 className="text-lg font-semibold mb-4">
              Retorno sobre Investimento
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">ROI da Empresa</span>
                <span className="text-2xl font-bold text-green-600">
                  {formatPercentage(roiEmpresa)}
                </span>
              </div>
              <Progress
                value={Math.min(Math.max(roiEmpresa, 0), 200)}
                className="h-4"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0%</span>
                <span>Meta: 150%</span>
                <span>200%</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
