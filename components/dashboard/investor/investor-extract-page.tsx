'use client';

import { useState, useEffect } from 'react';
import { Select, SelectTrigger, SelectItem, SelectContent, SelectValue } from '@/components/ui/select';
import { apiService } from '@/lib/api';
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

export default function InvestorExtractPage() {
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
  banco: '',
  agencia: '',
  conta: '',
  pix: '',
  valor: '',
  descricao: '',
});

// Envio da retirada
const handleRetiradaSubmit = (e: React.FormEvent) => {
  e.preventDefault();

  if (Number(retiradaForm.valor) > totalDisponivel) {
    alert('O valor solicitado excede o disponível para retirada.');
    return;
  }

  console.log('Dados enviados:', retiradaForm);

  // Aqui você envia para sua API:
  // await fetch('/api/retirada', {
  //   method: 'POST',
  //   body: JSON.stringify(retiradaForm),
  // });

  alert('Solicitação de retirada enviada com sucesso!');
  
  // Resetar o formulário
  setRetiradaForm({
    banco: '',
    agencia: '',
    conta: '',
    pix: '',
    valor: '',
    descricao: '',
  });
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

  const [historyWithdraw, setHistoryWithdraw] = useState<any[]>([]);
  
  const fetchHistoryWithdraw = async () => {
    const dataMainInfos = await apiService.getHistoryWithdraw();
    setHistoryWithdraw(dataMainInfos as ContaInvestimento[]);
  }

  useEffect(() => {
    fetchHistoryWithdraw();
    setLoading(false);
  }, []);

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
            Extrato
          </h1>
          {/* <p className="text-muted-foreground">
            Análise detalhada de investimentos por projeto, gestor e conta
          </p> */}
        </div>
      </div>


      {/* Detalhamento por Contas - Full Width */}
    {/* Solicitação de Retirada */}
<Card>
 
  <CardContent>
    {/* TOTAL DISPONÍVEL */}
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
      <TableHead
        className="cursor-pointer hover:bg-muted/50"
        onClick={() => handleSortConta("nomeConta")}
      >
        <div className="flex items-center space-x-1">
          <span>Invoice</span>
          {getSortIcon("nomeConta", sortColumnConta, sortDirectionConta)}
        </div>
      </TableHead>
      {/* STATUS */}
      <TableHead
        className="cursor-pointer hover:bg-muted/50"
        // onClick={() => handleSortConta("status")}
      >
        <div className="flex items-center space-x-1">
          <span>Status</span>
          {getSortIcon("status", sortColumnConta, sortDirectionConta)}
        </div>
      </TableHead>
    </TableRow>
  </TableHeader>

  <TableBody>
    {historyWithdraw.map((conta) => (
      <TableRow key={conta.id}>
        <TableCell>{conta.data}</TableCell>
        <TableCell>{formatCurrency(conta.value)}</TableCell>
        <TableCell>{conta.round}</TableCell>
        <TableCell>{conta.invoice}</TableCell>
        <TableCell>
          <span className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-semibold">
             <TableCell>{conta.status}</TableCell>
          </span>
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>

  </CardContent>
</Card>

    </div>
  );
}
