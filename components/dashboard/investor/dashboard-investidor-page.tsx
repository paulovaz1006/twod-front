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
import { da, ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { DateRange } from 'react-day-picker';
import { CampaignData, generateMockCampaignData } from '@/lib/mock-data';
import MetricsCards from '../metrics-cards';
import PerformanceCharts from '../performance-charts';
import PerformanceChartsInvestor from './component/performance-charts-investor';
import MetricsCardsInvestor from './component/metrics-cards-investor';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@radix-ui/react-tabs';
import TableInvestor from './component/tables/table-investor';
import { apiService } from '@/lib/api';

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

export default function DashboardInvestidorPage() {
  const [loading, setLoading] = useState(true);
  const [mainInfos, setMainInfos] = useState({
    totalInvestment: 0,
    profitabilityPercentMonth: "0%",
    profitabilityPercentTotal: "0%",
    profitRound: 0,
    profitTotal: 0,
    totalWithdrawAvailable: 0,
    totalWithdraw: 0,
    resultMonth: 0
  });

  const [roundSelected, setRoundSelected] = useState<string>("")

  const [profitability, setProfitability] = useState([]);
  const [accumulatedAssets, setAccumulatedAssets] = useState([]);
  const [roundsResults,setRoundsResults] = useState([])
  const [profileInvestor, setProfileInvestor] = useState<any>({})

  const fetchMainInfos = async () => {
    const dataMainInfos: any = await apiService.getMainInfos();
    setMainInfos(dataMainInfos);
    setRoundsResults(dataMainInfos.profitRound || []);
    setRoundSelected(dataMainInfos.profitRound?.length > 0 ? String(dataMainInfos.profitRound[0].round_id) : "");
  }

  const fetchProfiability = async () => {
    const dataMainInfos: any = await apiService.getProfiabilityMonth();
    setProfitability(dataMainInfos);
  }

  const fetchAccumulatedAssets = async () => {
    const dataMainInfos: any = await apiService.getAccumulatedAssets();
    setAccumulatedAssets(dataMainInfos);
  }

  const fetchProfileInvestor = async () => {
    const dataMainInfos: any = await apiService.getProfileInvestor();
    setProfileInvestor(dataMainInfos[0]);
  }

  useEffect(() => {
    fetchProfileInvestor();
    fetchAccumulatedAssets();
  }, []);

  useEffect(() => {
    fetchMainInfos();
    fetchProfiability();
    setLoading(false);
  }, []);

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
            Dashboard do investidor
          </h1>
          <p className="text-muted-foreground">
            Análise detalhada do investimento
          </p>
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
            <h2 className="text-xl font-bold">{profileInvestor?.company?.name || profileInvestor?.name}</h2>
            <p className="text-muted-foreground">Resumo de Investimentos</p>
          </div>
        </div>
      </div>

       <div className="space-y-6 fade-in">
        <MetricsCardsInvestor 
          data={mainInfos} 
          rounds={roundsResults} 
          selectedRound={roundSelected} 
          onRoundChange={setRoundSelected} 
        />
        <PerformanceChartsInvestor 
          accumulatedAssets={accumulatedAssets} 
          profitability={profitability} 
        />
      </div>
      <TableInvestor />
    </div>
  );
}
