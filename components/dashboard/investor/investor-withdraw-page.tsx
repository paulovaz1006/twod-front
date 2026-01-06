
'use client';

import { useState, useEffect } from 'react';
import { Select, SelectTrigger, SelectItem, SelectContent, SelectValue } from '@/components/ui/select';
import { apiService } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { STATUS_TRANSLATIONS } from '@/lib/status-translations';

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
import { format, set } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn, formatDate, formatOnlyDate } from '@/lib/utils';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { DateRange } from 'react-day-picker';
import { Textarea } from '../../ui/textarea';
import { Label } from 'recharts';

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

export default function InvestorWithdrawPage() {
  const { user } = useAuth();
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

  // Total disponível para retirada (troque para valor real)
const totalDisponivel = 12500.55;

// Estado do formulário
const [retiradaForm, setRetiradaForm] = useState({
  bank: '',
  agency: '',
  account: '',
  pix: '',
  value: '',
  round_id: '',
});

// Envio da retirada
const handleRetiradaSubmit = async (e: React.FormEvent) => {
  e.preventDefault();


  // Validate required fields
  if (!retiradaForm.bank || !retiradaForm.agency || !retiradaForm.account || !retiradaForm.pix || !retiradaForm.value || !retiradaForm.round_id) {
    alert('Por favor, preencha todos os campos obrigatórios para realizar a retirada.');
    return;
  }

  const valorRetirada = Number(retiradaForm.value);
  if (valorRetirada <= 0) {
    alert('O valor da retirada deve ser maior que zero.');
    return;
  }
  if (valorRetirada > totalWithdraw.value) {
    alert('O valor solicitado excede o disponível para retirada.');
    return;
  }

  await apiService.postSendWithdraw({
    ...retiradaForm,
    round_id: Number(retiradaForm.round_id),
  })

  alert('Solicitação de retirada enviada com sucesso!');
  // Resetar o formulário
  setRetiradaForm({
    bank: '',
    agency: '',
    account: '',
    pix: '',
    value: '',
    round_id: '',
  });
  // Atualiza histórico e total disponível
  await fetchHistoryWithdraw();
  if (retiradaForm.round_id) {
    await fetchTotalWithdraw(retiradaForm.round_id);
  }
};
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
  const [historyWithdraw, setHistoryWithdraw] = useState<any[]>([]);
  const [roundSelects, setRoundSelects] = useState<any[]>([]);
  const [accountBankForm, setAccountBankForm] = useState({
    bank: '',
    agency: '',
    account: '',
    pix: '',
  });

  const fetchUserBankData = async () => {
    if (!user?.id) return;
    try {
      const bankData: any = await apiService.getUserBankData();
      if (bankData) {
        setAccountBankForm(prev => ({
          ...prev,
          bank: bankData.bank || '',
          agency: bankData.agency || '',
          account: bankData.account || '',
          pix: bankData.pix || '',
        }));
      }
    } catch (error) {
      // Trate o erro conforme necessário
      console.error('Erro ao buscar dados bancários:', error);
    }
  };
  const fetchHistoryWithdraw = async () => {
    if (!user?.id) return;
    const dataMainInfos: any = await apiService.getHistoryWithdraw(Number(user.id));
    
    const formatData = dataMainInfos.map((item: any) => ({
      id: item.id,
      data: item.date,
      value: item.value,
      round: item.reference,
      invoice: item.invoice,
      status: item.status,
    }))

    setHistoryWithdraw(formatData as ContaInvestimento[]);
  }

  const [totalWithdraw, setTotalWithdraw] = useState<any>(0)
  const fetchTotalWithdraw = async (roundId: string) => {
    const dataMainInfos: any = await apiService.getTotalRoundWithdraw(Number(roundId));
    setTotalWithdraw(dataMainInfos);
  }

  const fetchRoundsInvestor = async () => {
    const response = await apiService.getRoundsInvestor();
    setRoundSelects(response as any[]);
  }

  useEffect(() => {
    fetchHistoryWithdraw();
    fetchRoundsInvestor();
    fetchUserBankData();
    setLoading(false);
  }, []);

  useEffect(() => {
    if (roundSelects.length > 0 && !retiradaForm.round_id) {
      setRetiradaForm(prev => ({ ...prev, round_id: roundSelects[0].id.toString() }));
    }
  }, [roundSelects]);

  useEffect(() => {
    if (retiradaForm.round_id && retiradaForm.round_id !== "0") {
      fetchTotalWithdraw(retiradaForm.round_id);
    }
  }, [retiradaForm.round_id]);

  // Filter data based on search
  const filteredProjetos = projetosData.filter(
    (projeto) =>
      projeto.projeto.nome
        .toLowerCase()
        .includes(searchProjeto.toLowerCase()) ||
      projeto.mes.toLowerCase().includes(searchProjeto.toLowerCase())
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
            Retiradas
          </h1>
          {/* <p className="text-muted-foreground">
            Análise detalhada de investimentos por projeto, gestor e conta
          </p> */}
        </div>
      </div>


      {/* Detalhamento por Contas - Full Width */}
    {/* Solicitação de Retirada */}
<Card>
  <CardHeader>
    <CardTitle className="flex items-center space-x-2">
      <Receipt className="w-5 h-5" />
      <span>Solicitar Retirada</span>
    </CardTitle>
  </CardHeader>

  <CardContent>
    {/* TOTAL DISPONÍVEL */}
    <div className="mb-6 p-4 bg-green-100 border border-green-300 rounded-lg">
      <p className="text-green-800 font-semibold text-lg">
        Total disponível para retirada: {formatCurrency(totalWithdraw.value)}
      </p>
    </div>

    <form onSubmit={handleRetiradaSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        
        {/* Banco */}
        <div className="space-y-2">
          <p>Banco *</p>
          <Input
            id="banco"
            value={retiradaForm.bank || accountBankForm.bank}
            onChange={(e) =>
              setRetiradaForm(prev => ({ ...prev, bank: e.target.value }))
            }
            placeholder="Ex: Nubank, Bradesco..."
            required
          />
        </div>

        {/* Agência */}
        <div className="space-y-2">
          <p>Agência *</p>
          <Input
            id="agencia"
            value={retiradaForm.agency || accountBankForm.agency}
            onChange={(e) =>
              setRetiradaForm(prev => ({ ...prev, agency: e.target.value }))
            }
            placeholder="0001"
            required
          />
        </div>

        {/* Conta */}
        <div className="space-y-2">
          <p>Conta *</p>
          <Input
            id="conta"
            value={retiradaForm.account || accountBankForm.account}
            onChange={(e) =>
              setRetiradaForm(prev => ({ ...prev, account: e.target.value }))
            }
            placeholder="123456-7"
            required
          />
        </div>

        {/* PIX */}
        <div className="space-y-2">
          <p>Chave PIX *</p>
          <Input
            id="pix"
            value={retiradaForm.pix || accountBankForm.pix}
            onChange={(e) =>
              setRetiradaForm(prev => ({ ...prev, pix: e.target.value }))
            }
            placeholder="CPF, CNPJ, e-mail ou chave aleatória"
            required
          />
        </div>

        {/* Valor */}
        <div className="space-y-2">
          <p>Valor da Retirada *</p>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="valor"
              type="number"
              step="0.01"
              min="0"
              value={retiradaForm.value}
              onChange={(e) =>
                setRetiradaForm(prev => ({ ...prev, value: e.target.value }))
              }
              placeholder="0,00"
              className="pl-10"
              required
            />
          </div>
        </div>

        {/* Rodada */}
        <div className="space-y-2">
          <p>Rodada *</p>
          <Select
            value={retiradaForm.round_id}
            onValueChange={(value) => {
              setRetiradaForm(prev => ({ ...prev, round_id: value }));
              if (value && value !== "0") {
                fetchTotalWithdraw(value);
              }
            }}
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione a rodada" />
            </SelectTrigger>
            <SelectContent>
              {roundSelects.map(item => {
                return <SelectItem key={item.id} value={item.id.toString()}>Rodada {item.id}</SelectItem>
              })
              }
            </SelectContent>
          </Select>
        </div>
      </div>
      {/* Botão */}
      <Button type="submit" className="w-full md:w-auto">
        <ArrowUpDown className="w-4 h-4 mr-2" />
        QUERO RETIRAR
      </Button>
    </form>
  </CardContent>
</Card>
<Card>
  <CardHeader>
    <CardTitle className="flex items-center space-x-2">
      <Receipt className="w-5 h-5" />
      <span>Histórico de Solicitações</span>
    </CardTitle>
  </CardHeader>

  <CardContent>
    <Table>
      <TableHeader>
        <TableRow>
          {/* DATA */}
          <TableHead
            className="cursor-pointer hover:bg-muted/50"
            onClick={() => handleSortConta("mes")}
          >
            <div className="flex items-center space-x-1">
              <span>Data</span>
              {getSortIcon("mes", sortColumnConta, sortDirectionConta)}
            </div>
          </TableHead>

          {/* VALOR */}
          <TableHead
            className="cursor-pointer hover:bg-muted/50"
            onClick={() => handleSortConta("nomeConta")}
          >
            <div className="flex items-center space-x-1">
              <span>Valor</span>
              {getSortIcon("nomeConta", sortColumnConta, sortDirectionConta)}
            </div>
          </TableHead>

          {/* RODADA */}
          <TableHead
            className="cursor-pointer hover:bg-muted/50"
            onClick={() => handleSortConta("idConta")}
          >
            <div className="flex items-center space-x-1">
              <span>Rodada</span>
              {getSortIcon("idConta", sortColumnConta, sortDirectionConta)}
            </div>
          </TableHead>

          {/* STATUS */}
           {/* <TableHead
            className="cursor-pointer hover:bg-muted/50"
            onClick={() => handleSortConta("gestor")}
          >
            <div className="flex items-center space-x-1">
              <span>Nota fiscal</span>
              {getSortIcon("gestor", sortColumnConta, sortDirectionConta)}
            </div>
          </TableHead> */}
          <TableHead
            className="cursor-pointer hover:bg-muted/50"
            onClick={() => handleSortConta("gestor")}
          >
            <div className="flex items-center space-x-1">
              <span>Status</span>
              {getSortIcon("gestor", sortColumnConta, sortDirectionConta)}
            </div>
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {historyWithdraw.map((conta) => {
          return (
          <TableRow key={conta.id}>
            {/* DATA */}
            <TableCell className="font-medium">{formatOnlyDate(conta.data)}</TableCell>

            {/* VALOR */}
            <TableCell>
              <div className="flex items-center space-x-1">
                {getMoedaIcon(conta.value)}
                <span>{formatCurrency(conta.value)}</span>
              </div>
            </TableCell>
             <TableCell className="text-sm text-muted-foreground">
              {conta.round}
            </TableCell>

            {/* RODADA */}
            {/* <TableCell className="text-sm text-muted-foreground">
              -
            </TableCell> */}

            {/* STATUS */}
            <TableCell>
              {STATUS_TRANSLATIONS[conta.status] || conta.status}
            </TableCell>
          </TableRow>
          )
        })}
      </TableBody>
    </Table>
  </CardContent>
</Card>

    </div>
  );
}
