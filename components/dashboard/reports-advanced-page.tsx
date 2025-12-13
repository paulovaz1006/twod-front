'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useExport } from '@/hooks/use-export';
import { useCurrency } from '@/hooks/use-currency';
import { apiService, type CampaignMetric } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar } from '@/components/ui/calendar';
import { usePermissions } from '@/hooks/user-permissions';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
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
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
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
  Globe,
  Target,
  BarChart3,
  PieChart,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  ChevronUp,
  Filter,
  Search,
  ExternalLink,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ArrowUpDown,
  Minus,
  Star,
  StarHalf,
  Download,
  RefreshCw,
  Activity,
} from 'lucide-react';
import { format, addDays, subDays, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import { DateRange } from 'react-day-picker';

interface CountryData {
  revenue: number;
  investment: number;
  cpc: number;
  ctr: number;
  url?: string;
  country: string;
  ecpm: number;
  impressions: number;
  profit: number;
  roi: number;
}

interface ReportData {
  id: string;
  url: string | undefined;
  segment: string;
  totalInvestment: number;
  totalRevenue?: number;
  ctr: number;
  ecpm: number;
  impressions: number;
  cpc: number;
  countries: CountryData[];
  countriesTotals: number;
}

interface Site {
  id: string;
  user_id: string;
  site: string;
  in_active_view: boolean;
  created_at: string;
  updated_at: string;
}

interface ChartData {
  date: string;
  value: number;
  label: string;
}

interface DetailedTableData {
  date: string;
  roi: number;
  receita: number;
  investimento: number;
  lucro: number;
  cpr: number;
  ecpm: number;
}

export default function ReportsAdvancedPage() {
  const { isAuthenticated } = useAuth();
  const { exportToCSV, formatters } = useExport();
  const { rates: currencyRates, loading: currencyLoading } = useCurrency();
  const [loading, setLoading] = useState(true);
  const [postIdSelected, setPostIdSelected] = useState('');

  const [expandedRowId, setExpandedRowId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const itemsPerPage = 10;
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });

  const [apiData, setApiData] = useState<CampaignMetric[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const loadingRef = useRef(false);
  const [siteSelected, setSiteSelected] = useState('');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [sortColumn, setSortColumn] = useState<keyof ReportData>('id');
  const [hideZeros, setHideZeros] = useState(false);
  const [selectedRow, setSelectedRow] = useState<ReportData | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<string>('');
  const [expandedMainRowId, setExpandedMainRowId] = useState<number | null>(
    null
  );
  const [expandedCountryId, setExpandedCountryId] = useState<string | null>(
    null
  );

  const createRange = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    return { from: start, to: end };
  };

  // Hoje
  const getTodayRange = () => {
    const today = new Date();
    return { from: today, to: today };
  };

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  // const [itemsPerPage] = useState(1000);
  const [activeViewSites, setActiveViewSites] = useState<Site[]>([]);

  // Export columns configuration
  const exportColumns = [
    { key: 'id', label: 'PostId' },
    { key: 'url', label: 'URL', formatter: formatters.text },
    { key: 'segment', label: 'Nicho', formatter: formatters.text },

    // Corrigido — era formatter: 10 (erro)
    { key: 'countriesTotals', label: 'Países', formatter: formatters.number },

    // Corrigido — seu dado real chama "totalRevenue"
    {
      key: 'totalRevenue',
      label: 'Receita TOTAL',
      formatter: formatters.currency,
    },

    {
      key: 'totalInvestment',
      label: 'Investimento TOTAL',
      formatter: formatters.currency,
    },
    { key: 'cpc', label: 'CPC', formatter: formatters.currency },

    // CTR deve ser percentual
    { key: 'ctr', label: 'CTR', formatter: formatters.percentage },

    { key: 'ecpm', label: 'eCPM', formatter: formatters.currency },

    { key: 'profit', label: 'Lucro', formatter: formatters.currency },
    { key: 'roi', label: 'ROI', formatter: formatters.currency },

    // CTR e ROI já estão convertidos, então:
    { key: 'impressions', label: 'Impressões', formatter: formatters.number },
  ];

  const handleSelectFilter = async (range?: any, typeSelect?: string) => {
    if (typeSelect === 'site') {
      setSiteSelected(range);
    }

    if (dateRange.from && dateRange.to) {
      setIsLoading(true);

      setCurrentPage(1);
      setDataLoaded(false);
      await loadCampaignData();
      setIsLoading(false);
    }
  };

  const handleFilterCampaigns = () => {
    setCurrentPage(1);
    setDataLoaded(false);
  };

  const loadCampaignData = async (isRefresh = false) => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    // Prevent duplicate calls
    if (!isRefresh && loadingRef.current) {
      return;
    }

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
        loadingRef.current = true;
      }
      setError(null);
      if (siteSelected.trim() !== '') {
        const data = await apiService.getCampaignMetrics(
          siteSelected,
          dateRange
        );
        setApiData(data);
        setSiteSelected(siteSelected);
      }
      setDataLoaded(true);
    } catch (err) {
      setError('Erro ao carregar dados das campanhas');
    } finally {
      if (isRefresh) {
        setRefreshing(false);
      } else {
        setLoading(false);
        loadingRef.current = false;
      }
    }
  };

  useEffect(() => {
    if (isAuthenticated && !dataLoaded) {
      setLoading(false);
    }
  }, [isAuthenticated, dataLoaded]);

  // useEffect(() => {
  //   if (siteSelected !== "") {
  //     loadCampaignData();
  //   }
  // }, [siteSelected]);

  useEffect(() => {
    if (siteSelected && dateRange.from && dateRange.to) {
      loadCampaignData();
    }
  }, [siteSelected]);

  // const goToPage = (page: number) => {
  //   setCurrentPage(() => {
  //     const safePage = Math.max(1, Math.min(page, totalPages));
  //     return safePage;
  //   });
  // };

  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };
  // Handle refresh button click
  const handleRefresh = () => {
    loadCampaignData(true);
  };

  // Handle export button click
  const handleExport = () => {
    if (!sortedData || sortedData.length === 0) {
      console.warn('Nenhum dado para exportar');
      return;
    }

    exportToCSV(sortedData, exportColumns, {
      filename: 'relatorios-campanhas.csv',
      includeTimestamp: true,
      useBrazilianFormat: true,
    });
  };

  // Convert API data to ReportData format
  const convertApiDataToReportData = (
    apiData: CampaignMetric[]
  ): ReportData[] => {
    return apiData.map((campaign, index) => ({
      id: campaign.id,
      url: campaign.url,
      segment: campaign.segment,
      totalInvestment: campaign.totalInvestment,
      totalRevenue: campaign.totalRevenue,
      ctr: campaign.ctr,
      ecpm: campaign.ecpm,
      impressions: campaign.impressions,
      cpc: campaign.cpc,
      countriesTotals: campaign.countriesTotals,
      countries: campaign.countries, // Empty countries array as requested
    }));
  };

  const reportData = convertApiDataToReportData(apiData);

  // Get unique projects from API data
  const uniqueProjects = Array.from(
    new Set(apiData.map((campaign) => campaign.url).filter(Boolean))
  ).sort();

  const mockCountries = [
    { id: 1, name: 'Brasil', value: 1200 },
    { id: 2, name: 'México', value: 850 },
    { id: 3, name: 'Argentina', value: 420 },
  ];

  const handleMainRowClick = (rowId: number) => {
    const isCurrentlyExpanded = expandedMainRowId === rowId;
    setExpandedMainRowId((prev) => (prev === rowId ? null : rowId));
    // Resetar expansão de país quando colapsar campanha
    if (isCurrentlyExpanded) {
      setExpandedCountryId(null);
    }
  };

  // const generateChartData = (
  //   metric: string,
  //   value: number,
  //   countryName?: string
  // ): ChartData[] => {
  //   const data: ChartData[] = [];
  //   const baseValue = value;

  //   for (let i = 0; i < 15; i++) {
  //     const variation = (Math.random() - 0.5) * 0.4;
  //     const dayValue = baseValue * (1 + variation);

  //     data.push({
  //       date: format(addDays(dateRange.from || new Date(), i), 'dd/MM', {
  //         locale: ptBR,
  //       }),
  //       value: Math.max(0, dayValue),
  //       label: countryName ? `${metric} (${countryName})` : metric,
  //     });
  //   }

  //   return data;
  // };

  const generateChartData = (
    metric: string,
    value: number,
    countryName?: string
  ): ChartData[] => {
    const mockDates = [
      '01/01',
      '02/01',
      '03/01',
      '04/01',
      '05/01',
      '06/01',
      '07/01',
      '08/01',
      '09/01',
      '10/01',
      '11/01',
      '12/01',
      '13/01',
      '14/01',
      '15/01',
    ];

    return mockDates.map((date, index) => ({
      date,
      value: 10 + index * 5, // crescimento previsível
      label: countryName ? `${metric} (${countryName})` : 'Brazil',
    }));
  };

  const generateDetailedTableData = (
    selectedRow: ReportData | CountryData
  ): DetailedTableData[] => {
    const data: DetailedTableData[] = [];

    for (let i = 0; i < 15; i++) {
      const variation = (Math.random() - 0.5) * 0.3;
      const date = format(addDays(dateRange.from || new Date(), i), 'dd/MM', {
        locale: ptBR,
      });

      const receita = 0;
      const investimento = 5;
      const lucro = receita - investimento;
      const roi = investimento > 0 ? (lucro / investimento) * 100 : 0;
      const cpr = 10 * (1 + variation * 0.5);
      const ecpm = 10 * (1 + variation * 0.5);

      data.push({
        date,
        roi: Number(roi.toFixed(2)),
        receita: Number(receita.toFixed(2)),
        investimento: Number(investimento.toFixed(2)),
        lucro: Number(lucro.toFixed(2)),
        cpr: Number(cpr.toFixed(2)),
        ecpm: Number(ecpm.toFixed(2)),
      });
    }

    return data;
  };

  const filteredData = reportData.filter((item) => {
    if (hideZeros && (item.totalRevenue === 0 || item.totalInvestment <= 0))
      return false;

    if (
      projectFilter !== 'all' &&
      !item.segment.toLowerCase().includes(projectFilter.toLowerCase())
    )
      return false;

    // 🔥 Filtro por postId
    if (
      postIdSelected.trim() !== '' &&
      !String(item.id).includes(postIdSelected)
    )
      return false;

    return true;
  });

  const sortedData = [...filteredData].sort((a, b) => {
    const aValue = a[sortColumn];
    const bValue = b[sortColumn];

    // Handle string values
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortOrder === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    // Handle object values (like projeto, gestor)
    if (
      typeof aValue === 'object' &&
      aValue !== null &&
      typeof bValue === 'object' &&
      bValue !== null
    ) {
      // Use nome property if available
      if ('nome' in aValue && 'nome' in bValue) {
        return sortOrder === 'asc'
          ? (aValue.nome as string).localeCompare(bValue.nome as string)
          : (bValue.nome as string).localeCompare(aValue.nome as string);
      }
      return 0;
    }

    // Default numeric comparison
    const aNum = Number(aValue) || 0;
    const bNum = Number(bValue) || 0;
    return sortOrder === 'asc' ? aNum - bNum : bNum - aNum;
  });

  // Pagination calculations
  const totalItems = sortedData.length;
  // const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  // const currentData = sortedData.slice(startIndex, endIndex);

  // const totalPages = Math.ceil(apiData.length / itemsPerPage);
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const currentData = sortedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const { hasPermission } = usePermissions();
  const isAdmin = hasPermission('dashboard', 'create', 'admin');
  const fetchListSitesActiveView = async () => {
    let response = (await apiService.getListSitesForUser()) as Site[];

    if (isAdmin) {
      response = (await apiService.getListSitesActiveView()) as Site[];
    } else {
      response = (await apiService.getListSitesForUser()) as Site[];
    }

    setActiveViewSites(response);
  };

  useEffect(() => {
    fetchListSitesActiveView();
  }, []);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [projectFilter, typeFilter, hideZeros, sortOrder]);

  // const handleMainRowClick = (row: ReportData) => {
  //   if (expandedMainRowId === row.id) {
  //     // If already expanded, collapse it
  //     setExpandedMainRowId(null);
  //     setExpandedCountryId(null);
  //   } else {
  //     // If not expanded, expand it
  //     setExpandedMainRowId(row.id);
  //     setExpandedCountryId(null);
  //   }
  // };

  const [isLoading, setIsLoading] = useState(false);

  const MAX_DAYS = 30;

  const handleSelectRange = (range: any) => {
    if (!range?.from || !range?.to) return;

    const diff =
      (range.to.getTime() - range.from.getTime()) / (1000 * 60 * 60 * 24);
    if (diff > 30) {
      setErrorMessage('O intervalo máximo permitido é de 30 dias.');
      return;
    }

    setErrorMessage('');

    setDateRange(range);

    handleSelectFilter();
  };

  const handleCountryRowClick = (countryId: string) => {
    setExpandedCountryId((prev) => (prev === countryId ? null : countryId));
  };

  // Mapeamento completo de países (nome -> código, código -> nome, nome -> bandeira)
  const countryMappings: Record<
    string,
    { code: string; name: string; flag: string }
  > = {
    // Nomes em português
    brasil: { code: 'BR', name: 'Brasil', flag: '🇧🇷' },
    'estados unidos': { code: 'US', name: 'Estados Unidos', flag: '🇺🇸' },
    argentina: { code: 'AR', name: 'Argentina', flag: '🇦🇷' },
    méxico: { code: 'MX', name: 'México', flag: '🇲🇽' },
    mexico: { code: 'MX', name: 'México', flag: '🇲🇽' },
    espanha: { code: 'ES', name: 'Espanha', flag: '🇪🇸' },
    portugal: { code: 'PT', name: 'Portugal', flag: '🇵🇹' },
    frança: { code: 'FR', name: 'França', flag: '🇫🇷' },
    franca: { code: 'FR', name: 'França', flag: '🇫🇷' },
    itália: { code: 'IT', name: 'Itália', flag: '🇮🇹' },
    italia: { code: 'IT', name: 'Itália', flag: '🇮🇹' },
    alemanha: { code: 'DE', name: 'Alemanha', flag: '🇩🇪' },
    'reino unido': { code: 'GB', name: 'Reino Unido', flag: '🇬🇧' },
    canadá: { code: 'CA', name: 'Canadá', flag: '🇨🇦' },
    canada: { code: 'CA', name: 'Canadá', flag: '🇨🇦' },
    austrália: { code: 'AU', name: 'Austrália', flag: '🇦🇺' },
    australia: { code: 'AU', name: 'Austrália', flag: '🇦🇺' },
    japão: { code: 'JP', name: 'Japão', flag: '🇯🇵' },
    japao: { code: 'JP', name: 'Japão', flag: '🇯🇵' },
    'coreia do sul': { code: 'KR', name: 'Coreia do Sul', flag: '🇰🇷' },
    china: { code: 'CN', name: 'China', flag: '🇨🇳' },
    índia: { code: 'IN', name: 'Índia', flag: '🇮🇳' },
    india: { code: 'IN', name: 'Índia', flag: '🇮🇳' },
    rússia: { code: 'RU', name: 'Rússia', flag: '🇷🇺' },
    russia: { code: 'RU', name: 'Rússia', flag: '🇷🇺' },
    holanda: { code: 'NL', name: 'Holanda', flag: '🇳🇱' },
    suécia: { code: 'SE', name: 'Suécia', flag: '🇸🇪' },
    suecia: { code: 'SE', name: 'Suécia', flag: '🇸🇪' },
    noruega: { code: 'NO', name: 'Noruega', flag: '🇳🇴' },
    suíça: { code: 'CH', name: 'Suíça', flag: '🇨🇭' },
    suica: { code: 'CH', name: 'Suíça', flag: '🇨🇭' },
    bélgica: { code: 'BE', name: 'Bélgica', flag: '🇧🇪' },
    belgica: { code: 'BE', name: 'Bélgica', flag: '🇧🇪' },
    chile: { code: 'CL', name: 'Chile', flag: '🇨🇱' },
    colômbia: { code: 'CO', name: 'Colômbia', flag: '🇨🇴' },
    colombia: { code: 'CO', name: 'Colômbia', flag: '🇨🇴' },
    peru: { code: 'PE', name: 'Peru', flag: '🇵🇪' },
    venezuela: { code: 'VE', name: 'Venezuela', flag: '🇻🇪' },
    uruguai: { code: 'UY', name: 'Uruguai', flag: '🇺🇾' },
    paraguai: { code: 'PY', name: 'Paraguai', flag: '🇵🇾' },
    // Códigos ISO
    br: { code: 'BR', name: 'Brasil', flag: '🇧🇷' },
    us: { code: 'US', name: 'Estados Unidos', flag: '🇺🇸' },
    ar: { code: 'AR', name: 'Argentina', flag: '🇦🇷' },
    mx: { code: 'MX', name: 'México', flag: '🇲🇽' },
    es: { code: 'ES', name: 'Espanha', flag: '🇪🇸' },
    pt: { code: 'PT', name: 'Portugal', flag: '🇵🇹' },
    fr: { code: 'FR', name: 'França', flag: '🇫🇷' },
    it: { code: 'IT', name: 'Itália', flag: '🇮🇹' },
    de: { code: 'DE', name: 'Alemanha', flag: '🇩🇪' },
    gb: { code: 'GB', name: 'Reino Unido', flag: '🇬🇧' },
    ca: { code: 'CA', name: 'Canadá', flag: '🇨🇦' },
    au: { code: 'AU', name: 'Austrália', flag: '🇦🇺' },
    jp: { code: 'JP', name: 'Japão', flag: '🇯🇵' },
    kr: { code: 'KR', name: 'Coreia do Sul', flag: '🇰🇷' },
    cn: { code: 'CN', name: 'China', flag: '🇨🇳' },
    in: { code: 'IN', name: 'Índia', flag: '🇮🇳' },
    ru: { code: 'RU', name: 'Rússia', flag: '🇷🇺' },
    nl: { code: 'NL', name: 'Holanda', flag: '🇳🇱' },
    se: { code: 'SE', name: 'Suécia', flag: '🇸🇪' },
    no: { code: 'NO', name: 'Noruega', flag: '🇳🇴' },
    ch: { code: 'CH', name: 'Suíça', flag: '🇨🇭' },
    be: { code: 'BE', name: 'Bélgica', flag: '🇧🇪' },
    cl: { code: 'CL', name: 'Chile', flag: '🇨🇱' },
    co: { code: 'CO', name: 'Colômbia', flag: '🇨🇴' },
    pe: { code: 'PE', name: 'Peru', flag: '🇵🇪' },
    ve: { code: 'VE', name: 'Venezuela', flag: '🇻🇪' },
    uy: { code: 'UY', name: 'Uruguai', flag: '🇺🇾' },
    py: { code: 'PY', name: 'Paraguai', flag: '🇵🇾' },
  };

  // Função para normalizar nome do país (lowercase, remover acentos opcional)
  const normalizeCountryName = (countryName: string): string => {
    return countryName.toLowerCase().trim();
  };

  // Função para obter informações do país
  const getCountryInfo = (countryInput: string) => {
    const normalized = normalizeCountryName(countryInput);
    const info = countryMappings[normalized];

    if (info) {
      return info;
    }

    // Fallback: retornar o input original como nome
    return {
      code: countryInput.toUpperCase().slice(0, 2),
      name: countryInput,
      flag: '🌐',
    };
  };

  // Função para obter código ISO do país
  const getCountryCode = (countryName: string): string => {
    return getCountryInfo(countryName).code;
  };

  // Função para obter nome completo do país
  const getCountryFullName = (countryName: string): string => {
    return getCountryInfo(countryName).name;
  };

  // Função para obter emoji da bandeira do país
  const getCountryFlag = (countryName: string): string => {
    return getCountryInfo(countryName).flag;
  };

  // Gerar dados do gráfico para um país
  const generateCountryChartData = (countryData: CountryData): ChartData[] => {
    const metrics = [
      { label: 'Receita', value: countryData.revenue, color: '#10b981' },
      {
        label: 'Investimento',
        value: countryData.investment,
        color: '#3b82f6',
      },
      { label: 'CPC', value: countryData.cpc, color: '#10b981' },
      { label: 'CTR', value: countryData.ctr, color: '#f97316' },
      { label: 'ECPM', value: countryData.ecpm, color: '#f97316' },
      { label: 'Impressões', value: countryData.impressions, color: '#a855f7' },
      { label: 'Lucro', value: countryData.profit, color: '#3b82f6' },
      { label: 'ROI', value: countryData.roi, color: '#3b82f6' },
    ];

    return metrics.map((metric) => ({
      date: metric.label,
      value: metric.value,
      label: metric.label,
    }));
  };

  const handleSort = (column: keyof ReportData) => {
    if (sortColumn === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortOrder('desc');
    }
  };

  const getSortIcon = (column: keyof ReportData) => {
    if (sortColumn === column) {
      return sortOrder === 'asc' ? (
        <ChevronUp className="w-3 h-3" />
      ) : (
        <ChevronDown className="w-3 h-3" />
      );
    }
    return <ArrowUpDown className="w-3 h-3" />;
  };

  const renderEfficiencyRating = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="flex items-center space-x-1">
        {Array.from({ length: fullStars }).map((_, i) => (
          <Star
            key={`full-${i}`}
            className="w-4 h-4 fill-yellow-400 text-yellow-400"
          />
        ))}
        {hasHalfStar && (
          <StarHalf className="w-4 h-4 fill-yellow-400 text-yellow-400" />
        )}
        {Array.from({ length: emptyStars }).map((_, i) => (
          <Star key={`empty-${i}`} className="w-4 h-4 text-gray-300" />
        ))}
        <span className="text-sm text-muted-foreground ml-1">
          ({rating.toFixed(1)})
        </span>
      </div>
    );
  };

  const getValueColor = (value: number, isPositive: boolean = true) => {
    if (value === 0) return 'text-gray-600';
    if (isPositive) {
      return value > 0 ? 'text-green-600' : 'text-red-600';
    }
    return value > 0 ? 'text-red-600' : 'text-green-600';
  };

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
          {payload.map((entry: any, index: number) => {
            const metricLabel = entry.payload?.label || label;
            const isCurrency =
              metricLabel.includes('Receita') ||
              metricLabel.includes('Investimento') ||
              metricLabel.includes('CPC') ||
              metricLabel.includes('ECPM');
            const isPercentage =
              metricLabel.includes('CTR') ||
              metricLabel.includes('Lucro') ||
              metricLabel.includes('ROI');
            const isNumber = metricLabel.includes('Impressões');

            return (
              <p key={index} style={{ color: entry.color }}>
                {metricLabel}:{' '}
                {isCurrency
                  ? formatCurrency(entry.value)
                  : isPercentage
                  ? `${Number(entry.value || 0).toFixed(2)}%`
                  : isNumber
                  ? formatNumber(entry.value)
                  : formatCurrency(entry.value)}
              </p>
            );
          })}
        </div>
      );
    }
    return null;
  };

  // Pagination component
  const renderPagination = () => {
    const getVisiblePages = () => {
      const delta = 4; // Number of pages to show on each side of current page
      const range = [];
      const rangeWithDots = [];

      for (
        let i = Math.max(2, currentPage - delta);
        i <= Math.min(totalPages - 1, currentPage + delta);
        i++
      ) {
        range.push(i);
      }

      if (currentPage - delta > 2) {
        rangeWithDots.push(1, '...');
      } else {
        rangeWithDots.push(1);
      }

      rangeWithDots.push(...range);

      if (currentPage + delta < totalPages - 1) {
        rangeWithDots.push('...', totalPages);
      } else if (totalPages > 1) {
        rangeWithDots.push(totalPages);
      }

      return rangeWithDots;
    };

    return (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 max-w-full overflow-hidden">
        <div className="text-sm text-muted-foreground whitespace-nowrap">
          Mostrando {itemsPerPage} resultados. Página atual {currentPage} de{' '}
          {totalPages}
        </div>

        <div className="flex flex-wrap items-center gap-2 max-w-full">
          {/* First Page */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(1)}
            disabled={currentPage === 1}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {/* Page Numbers */}
          <div className="flex items-center space-x-1">
            {getVisiblePages().map((page, index) => (
              <div key={index}>
                {page === '...' ? (
                  <span className="px-3 py-2 text-sm text-muted-foreground">
                    ...
                  </span>
                ) : (
                  <Button
                    variant={currentPage === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => goToPage(Number(page))}
                    className="min-w-[40px]"
                  >
                    {page}
                  </Button>
                )}
              </div>
            ))}
          </div>

          {/* Next Page */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(totalPages)}
            disabled={currentPage === totalPages}
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Relatórios Avançados
            </h1>
            <p className="text-muted-foreground">
              Carregando dados das campanhas...
            </p>
          </div>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center space-x-2">
            <Activity className="w-6 h-6 animate-spin" />
            <span>Carregando dados das campanhas...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Relatórios Avançados
            </h1>
            <p className="text-muted-foreground">Erro ao carregar dados</p>
          </div>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              Erro ao carregar dados
            </h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleOnChangeProject = async (id: string) => {
    setSiteSelected(id);
    loadCampaignData(true);
  };

  return (
    <div className="space-y-6 fade-in max-w-full overflow-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campanhas</h1>
          <p className="text-muted-foreground">
            Análise detalhada de performance e resultados
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 md:gap-4">
          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={refreshing || loading}
          >
            <RefreshCw
              className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`}
            />
            {refreshing ? 'Atualizando...' : 'Atualizar'}
          </Button>
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={loading || refreshing || reportData.length === 0}
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>

          {/* Currency Rates - Real data */}
          <div className="flex flex-wrap items-center gap-2">
            {/* USD Rate */}
            <div className="flex items-center space-x-2 px-3 py-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors whitespace-nowrap">
              <DollarSign className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">USD</span>
              {currencyLoading ? (
                <div className="w-12 h-4 bg-muted animate-pulse rounded" />
              ) : (
                <span className="text-sm">
                  R$ {currencyRates?.usd.rate.toFixed(2) || '--'}
                </span>
              )}
              {currencyRates?.usd && (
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
              )}
            </div>

            {/* EUR Rate */}
            <div className="flex items-center space-x-2 px-3 py-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors whitespace-nowrap">
              <Euro className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">EUR</span>
              {currencyLoading ? (
                <div className="w-12 h-4 bg-muted animate-pulse rounded" />
              ) : (
                <span className="text-sm">
                  R$ {currencyRates?.eur.rate.toFixed(2) || '--'}
                </span>
              )}
              {currencyRates?.eur && (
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
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 items-end">
              <div className="space-y-2">
                <Label>Projeto</Label>
                <Select
                  value={siteSelected}
                  onValueChange={(v) => handleSelectFilter(v, 'site')}
                >
                  <SelectTrigger className="w-[220px]">
                    <SelectValue placeholder="Selecione um site" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeViewSites.map((s) => (
                      <SelectItem key={s.id} value={s.site}>
                        {s.site}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>PostId</Label>
                <Input
                  id="postid-filter"
                  type="text"
                  disabled={apiData.length === 0}
                  value={postIdSelected}
                  placeholder="Filtrar por PostID"
                  onChange={(e) => {
                    setPostIdSelected(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label>Período</Label>

                <div className="flex items-center gap-2">
                  {/* Date Picker */}
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          'w-[220px] justify-start text-left font-normal',
                          !dateRange.from && 'text-muted-foreground'
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />

                        {dateRange.from ? (
                          dateRange.to ? (
                            <>
                              {format(dateRange.from, 'dd/MM/yyyy', {
                                locale: ptBR,
                              })}{' '}
                              -{' '}
                              {format(dateRange.to, 'dd/MM/yyyy', {
                                locale: ptBR,
                              })}
                            </>
                          ) : (
                            format(dateRange.from, 'dd/MM/yyyy', {
                              locale: ptBR,
                            })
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
                        selected={{
                          from: dateRange.from ?? undefined,
                          to: dateRange.to ?? undefined,
                        }}
                        onSelect={handleSelectRange}
                        numberOfMonths={2}
                        locale={ptBR}
                      />
                    </PopoverContent>
                  </Popover>

                  {/* Botão Filtrar */}
                  <button
                    onClick={handleSelectFilter}
                    disabled={!!error || isLoading}
                    className={cn(
                      'px-4 py-2 bg-primary text-primary-foreground rounded-md',
                      error || isLoading
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:bg-primary/90'
                    )}
                  >
                    {isLoading ? 'Buscando...' : 'Filtrar'}
                  </button>
                </div>
                {errorMessage?.length && (
                  <p className="text-red-500 text-sm mt-1">{errorMessage}</p>
                )}
              </div>
            </div>

            <div className="max-w-full overflow-hidden">
              <div className="flex items-center gap-2 flex-wrap">
                <label className="whitespace-nowrap">Periodos padrão</label>
                <button
                  disabled={siteSelected.length === 0}
                  onClick={() => handleSelectRange(createRange(7))}
                  className="px-2 py-1 text-sm bg-secondary rounded-md hover:bg-secondary/80 whitespace-nowrap"
                >
                  Últimos 7 dias
                </button>

                <button
                  disabled={siteSelected.length === 0}
                  onClick={() => handleSelectRange(createRange(30))}
                  className="px-2 py-1 text-sm bg-secondary rounded-md hover:bg-secondary/80 whitespace-nowrap"
                >
                  Últimos 30 dias
                </button>

                <button
                  disabled={siteSelected.length === 0}
                  onClick={() => handleSelectRange(getTodayRange())}
                  className="px-2 py-1 text-sm bg-secondary rounded-md hover:bg-secondary/80 whitespace-nowrap"
                >
                  Hoje
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card className="max-w-full overflow-hidden">
        <CardHeader>
          <CardTitle>Relatório de Performance</CardTitle>
        </CardHeader>

        <CardContent className="max-w-full overflow-hidden">
          {/* CONTAINER RESPONSÁVEL PELA SCROLLBAR */}
          <div className="w-full overflow-x-auto border rounded-md">
            <div className="relative">
              {apiData.length === 0 ? (
                <p>Selecione uma conta</p>
              ) : (
                <>
                  <Table className="min-w-max">
                    <TableHeader>
                      <TableRow>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleSort('id')}
                        >
                          <div className="flex items-center space-x-1">
                            <span>PostID</span>
                            {getSortIcon('id')}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50 max-w-[200px]"
                          onClick={() => handleSort('url')}
                        >
                          <div className="flex items-center space-x-1">
                            <span>URL</span>
                            {getSortIcon('url')}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50 max-w-[150px]"
                          onClick={() => handleSort('segment')}
                        >
                          <div className="flex items-center space-x-1">
                            <span>Nicho</span>
                            {getSortIcon('segment')}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleSort('countries')}
                        >
                          <div className="flex items-center space-x-1">
                            <span>Paises</span>
                            {getSortIcon('countries')}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleSort('totalRevenue')}
                        >
                          <div className="flex items-center space-x-1">
                            <span>Receita TOTAL</span>
                            {getSortIcon('totalRevenue')}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleSort('totalInvestment')}
                        >
                          <div className="flex items-center space-x-1">
                            <span>Investimento TOTAL</span>
                            {getSortIcon('totalInvestment')}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleSort('cpc')}
                        >
                          <div className="flex items-center space-x-1">
                            <span>CPC</span>
                            {getSortIcon('cpc')}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleSort('ctr')}
                        >
                          <div className="flex items-center space-x-1">
                            <span>CTR</span>
                            {getSortIcon('ctr')}
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleSort('ecpm')}
                        >
                          <div className="flex items-center space-x-1">
                            <span>eCPM</span>
                            {getSortIcon('ecpm')}
                          </div>
                        </TableHead>
                        {/* <TableHead
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('ecpm')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Lucro</span>
                        {getSortIcon('ecpm')}
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('ecpm')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>ROI %</span>
                        {getSortIcon('ecpm')}
                      </div>
                    </TableHead> */}
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleSort('ctr')}
                        >
                          <div className="flex items-center space-x-1">
                            <span>Impressões</span>
                            {getSortIcon('ctr')}
                          </div>
                        </TableHead>
                        <TableHead>Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {currentData.map((row) => (
                        <React.Fragment key={row.id}>
                          <TableRow
                            className={cn(
                              'hover:bg-muted/50 cursor-pointer transition-colors border-b'
                            )}
                            onClick={() => handleMainRowClick(Number(row.id))}
                          >
                            <TableCell className="font-medium flex items-center gap-2 min-w-0">
                              {Number(expandedMainRowId) === Number(row.id) ? (
                                <ChevronUp className="w-4 h-4 text-gray-500 flex-shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0" />
                              )}
                              <span className="truncate">{row.id}</span>
                            </TableCell>
                            <TableCell className="font-medium max-w-[200px] min-w-0">
                              <a
                                href={row.url}
                                target="_blank"
                                className="block truncate"
                                title={row.url}
                              >
                                {row.url}
                              </a>
                            </TableCell>
                            <TableCell className="font-medium max-w-[150px] min-w-0">
                              <span
                                className="block truncate"
                                title={row.segment}
                              >
                                {row.segment}
                              </span>
                            </TableCell>
                            <TableCell className="font-mono text-sm font-medium">
                              {row.countriesTotals}
                            </TableCell>
                            <TableCell
                              className={`${getValueColor(
                                row.totalInvestment
                              )}`}
                            >
                              {formatCurrency(row.totalInvestment)}
                            </TableCell>
                            {/* <TableCell className={`${getValueColor(row.countries)}`}>
                          {formatNumber(row.impressoes)}
                        </TableCell> */}
                            <TableCell
                              className={`${getValueColor(
                                row.totalInvestment
                              )}`}
                            >
                              {formatCurrency(row.totalInvestment)}
                            </TableCell>
                            <TableCell>{formatCurrency(row.cpc)}</TableCell>
                            <TableCell>{formatCurrency(row.ctr)}</TableCell>
                            <TableCell>{formatCurrency(row.ecpm)}</TableCell>
                            {/* <TableCell>
                        {row.profit}
                        </TableCell>
                        <TableCell>
                        {row.roi}
                        </TableCell> */}
                            <TableCell>{row.impressions}</TableCell>
                            {/* <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(row.link, '_blank');
                            }}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </TableCell> */}
                          </TableRow>
                          {Number(expandedMainRowId) === Number(row.id) && (
                            <TableRow>
                              <TableCell colSpan={14} className="p-0">
                                <div className="border-t bg-muted/20 p-4 max-w-full overflow-hidden">
                                  <div className="mt-2 max-w-full overflow-hidden">
                                    <div className="w-full overflow-x-auto">
                                      <Table className="min-w-full">
                                        <TableHeader>
                                          <TableRow className="bg-muted/50">
                                            <TableHead className="text-center font-semibold">
                                              País
                                            </TableHead>
                                          </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                          {row.countries.map((data, index) => {
                                            const countryId = `${row.id}-${data.country}`;
                                            const isCountryExpanded =
                                              expandedCountryId === countryId;
                                            return (
                                              <React.Fragment key={countryId}>
                                                <TableRow
                                                  className="hover:bg-muted/30 cursor-pointer"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleCountryRowClick(
                                                      countryId
                                                    );
                                                  }}
                                                >
                                                  <TableCell className="text-center font-medium bg-gray-50 dark:bg-gray-800/50">
                                                    <div className="flex items-center justify-center gap-2">
                                                      {isCountryExpanded ? (
                                                        <ChevronUp className="w-4 h-4 text-gray-500 flex-shrink-0" />
                                                      ) : (
                                                        <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0" />
                                                      )}
                                                      <span className="text-xl">
                                                        {getCountryFlag(
                                                          data.country
                                                        )}
                                                      </span>
                                                      <span className="font-mono text-sm text-muted-foreground">
                                                        {getCountryCode(
                                                          data.country
                                                        )}
                                                      </span>
                                                      <span>
                                                        {getCountryFullName(
                                                          data.country
                                                        )}
                                                      </span>
                                                    </div>
                                                  </TableCell>
                                                </TableRow>
                                                {isCountryExpanded && (
                                                  <TableRow>
                                                    <TableCell
                                                      colSpan={1}
                                                      className="p-0 bg-muted/10"
                                                    >
                                                      <div className="p-4 border-t border-l border-r">
                                                        {/* Tabela com dados detalhados */}
                                                        <div className="w-full overflow-x-auto mb-6">
                                                          <Table className="min-w-full">
                                                            <TableHeader>
                                                              <TableRow className="bg-muted/30">
                                                                <TableHead className="text-center font-semibold">
                                                                  Receita
                                                                </TableHead>
                                                                <TableHead className="text-center font-semibold">
                                                                  Investimento
                                                                </TableHead>
                                                                <TableHead className="text-center font-semibold">
                                                                  CPC
                                                                </TableHead>
                                                                <TableHead className="text-center font-semibold">
                                                                  CTR
                                                                </TableHead>
                                                                <TableHead className="text-center font-semibold">
                                                                  ECPM
                                                                </TableHead>
                                                                <TableHead className="text-center font-semibold">
                                                                  Impressões
                                                                </TableHead>
                                                                <TableHead className="text-center font-semibold">
                                                                  Lucro
                                                                </TableHead>
                                                                <TableHead className="text-center font-semibold">
                                                                  ROI
                                                                </TableHead>
                                                              </TableRow>
                                                            </TableHeader>
                                                            <TableBody>
                                                              <TableRow className="hover:bg-muted/20">
                                                                <TableCell className="text-center text-green-600 font-medium">
                                                                  {formatCurrency(
                                                                    data.revenue
                                                                  )}
                                                                </TableCell>
                                                                <TableCell className="text-center text-blue-600 font-medium">
                                                                  {formatCurrency(
                                                                    data.investment
                                                                  )}
                                                                </TableCell>
                                                                <TableCell className="text-center text-green-600 font-medium">
                                                                  {formatCurrency(
                                                                    data.cpc
                                                                  )}
                                                                </TableCell>
                                                                <TableCell className="text-center text-orange-600 font-medium">
                                                                  {formatCurrency(
                                                                    data.ctr
                                                                  )}
                                                                </TableCell>
                                                                <TableCell className="text-center text-orange-600 font-medium">
                                                                  {formatCurrency(
                                                                    data.ecpm
                                                                  )}
                                                                </TableCell>
                                                                <TableCell className="text-center text-purple-600 font-medium">
                                                                  {
                                                                    data.impressions
                                                                  }
                                                                </TableCell>
                                                                <TableCell
                                                                  className={`text-center font-bold ${
                                                                    Number(
                                                                      data.profit
                                                                    ) > 50
                                                                      ? 'text-blue-600'
                                                                      : Number(
                                                                          data.profit
                                                                        ) > 30
                                                                      ? 'text-orange-600'
                                                                      : Number(
                                                                          data.profit
                                                                        ) > 20
                                                                      ? 'text-red-600'
                                                                      : 'text-gray-600'
                                                                  } bg-blue-50 dark:bg-blue-900/20`}
                                                                >
                                                                  {Number(
                                                                    data.profit ||
                                                                      0
                                                                  ).toFixed(2)}
                                                                  %
                                                                </TableCell>
                                                                <TableCell
                                                                  className={`text-center font-bold ${
                                                                    Number(
                                                                      data.roi
                                                                    ) > 50
                                                                      ? 'text-blue-600'
                                                                      : Number(
                                                                          data.roi
                                                                        ) > 30
                                                                      ? 'text-orange-600'
                                                                      : Number(
                                                                          data.roi
                                                                        ) > 20
                                                                      ? 'text-red-600'
                                                                      : 'text-gray-600'
                                                                  } bg-blue-50 dark:bg-blue-900/20`}
                                                                >
                                                                  {Number(
                                                                    data.roi ||
                                                                      0
                                                                  ).toFixed(2)}
                                                                  %
                                                                </TableCell>
                                                              </TableRow>
                                                            </TableBody>
                                                          </Table>
                                                        </div>

                                                        {/* Gráfico */}
                                                        <div className="mt-6">
                                                          <h4 className="text-lg font-semibold mb-4 text-center">
                                                            Indicadores de{' '}
                                                            {getCountryFullName(
                                                              data.country
                                                            )}
                                                          </h4>
                                                          <ResponsiveContainer
                                                            width="100%"
                                                            height={300}
                                                          >
                                                            <BarChart
                                                              data={generateCountryChartData(
                                                                data
                                                              )}
                                                            >
                                                              <CartesianGrid strokeDasharray="3 3" />
                                                              <XAxis
                                                                dataKey="date"
                                                                tick={{
                                                                  fontSize: 12,
                                                                }}
                                                              />
                                                              <YAxis
                                                                tick={{
                                                                  fontSize: 12,
                                                                }}
                                                              />
                                                              <Tooltip
                                                                content={
                                                                  <CustomTooltip />
                                                                }
                                                              />
                                                              <Legend />
                                                              <Bar
                                                                dataKey="value"
                                                                fill="#3b82f6"
                                                                name="Valor"
                                                              />
                                                            </BarChart>
                                                          </ResponsiveContainer>
                                                        </div>
                                                      </div>
                                                    </TableCell>
                                                  </TableRow>
                                                )}
                                              </React.Fragment>
                                            );
                                          })}
                                        </TableBody>
                                      </Table>
                                    </div>
                                  </div>
                                </div>
                              </TableCell>
                            </TableRow>
                            // tabela para histórico
                            // <TableRow>
                            //   <TableCell colSpan={14} className="p-0">
                            //     <div className="border-t bg-muted/20 p-6">
                            //       <div className="flex items-center justify-between mb-4">
                            //         <h4 className="text-lg font-semibold">
                            //           Performance de {'Paises'}
                            //           {selectedMetric.charAt(0).toUpperCase() +
                            //             selectedMetric.slice(1)}{' '}
                            //           {/* - {selectedRow?.ecpm} (
                            //           {
                            //             row.countries.find(
                            //               (c) => c.id === expandedCountryId
                            //             )?.country
                            //           }
                            //           ) */}
                            //         </h4>
                            //         <Button
                            //           variant="ghost"
                            //           size="sm"
                            //           onClick={() => setExpandedCountryId(null)}
                            //         >
                            //           <ChevronUp className="w-4 h-4" />
                            //         </Button>
                            //       </div>

                            //       <ResponsiveContainer width="100%" height={300}>
                            //         <AreaChart
                            //           data={generateChartData(
                            //             selectedMetric,
                            //             row.countries.find((c) => c.id === expandedCountryId)?.[
                            //               selectedMetric as keyof CountryData
                            //             ] as number,
                            //             row.countries.find((c) => c.id === expandedCountryId)?.ecpm?.toString()
                            //           )}
                            //         >
                            //           <CartesianGrid strokeDasharray="3 3" />
                            //           <XAxis
                            //             dataKey="date"
                            //             tick={{ fontSize: 12 }}
                            //           />
                            //           <YAxis tick={{ fontSize: 12 }} />
                            //           <Tooltip content={<CustomTooltip />} />
                            //           <Legend />
                            //           <Area
                            //             type="monotone"
                            //             dataKey="value"
                            //             stroke="#3b82f6"
                            //             fill="#3b82f6"
                            //             fillOpacity={0.6}
                            //             name={
                            //               selectedMetric.charAt(0).toUpperCase() +
                            //               selectedMetric.slice(1)
                            //             }
                            //           />
                            //         </AreaChart>
                            //       </ResponsiveContainer>

                            //       <div className="mt-6">
                            //         <div className="w-full overflow-x-auto">
                            //           <Table>
                            //             <TableHeader>
                            //               <TableRow className="bg-muted/50">
                            //                 <TableHead className="text-center font-semibold">
                            //                   Data
                            //                 </TableHead>
                            //                 {generateDetailedTableData(
                            //                   row.countries.find(
                            //                     (c) => c.id === expandedCountryId
                            //                   ) || selectedRow!
                            //                 ).length > 0 && (
                            //                   <>
                            //                     <TableHead className="text-center font-semibold bg-blue-50 dark:bg-blue-900/20">
                            //                       ROI
                            //                     </TableHead>
                            //                     <TableHead className="text-center font-semibold">
                            //                       Receita
                            //                     </TableHead>
                            //                     <TableHead className="text-center font-semibold">
                            //                       Investimento
                            //                     </TableHead>
                            //                     <TableHead className="text-center font-semibold">
                            //                       Lucro
                            //                     </TableHead>
                            //                     <TableHead className="text-center font-semibold">
                            //                       CPR
                            //                     </TableHead>
                            //                     <TableHead className="text-center font-semibold">
                            //                       eCPM
                            //                     </TableHead>
                            //                   </>
                            //                 )}
                            //               </TableRow>
                            //             </TableHeader>
                            //             <TableBody>
                            //               {generateDetailedTableData(
                            //                 row.countries.find(
                            //                   (c) => c.id === expandedCountryId
                            //                 ) || selectedRow!
                            //               ).map((data, index) => (
                            //                 <TableRow
                            //                   key={index}
                            //                   className="hover:bg-muted/30"
                            //                 >
                            //                   <TableCell className="text-center font-medium bg-gray-50 dark:bg-gray-800/50">
                            //                     {data.date}
                            //                   </TableCell>
                            //                   <TableCell
                            //                     className={`text-center font-bold ${
                            //                       data.roi > 50
                            //                         ? 'text-blue-600'
                            //                         : data.roi > 30
                            //                         ? 'text-orange-600'
                            //                         : data.roi > 20
                            //                         ? 'text-red-600'
                            //                         : 'text-gray-600'
                            //                     } bg-blue-50 dark:bg-blue-900/20`}
                            //                   >
                            //                     {data.roi.toFixed(2)}%
                            //                   </TableCell>
                            //                   <TableCell className="text-center text-green-600 font-medium">
                            //                     {formatCurrency(data.receita)}
                            //                   </TableCell>
                            //                   <TableCell className="text-center text-blue-600 font-medium">
                            //                     {formatCurrency(data.investimento)}
                            //                   </TableCell>
                            //                   <TableCell className="text-center text-green-600 font-medium">
                            //                     {formatCurrency(data.lucro)}
                            //                   </TableCell>
                            //                   <TableCell className="text-center text-orange-600 font-medium">
                            //                     $ {data.cpr.toFixed(2)}
                            //                   </TableCell>
                            //                   <TableCell className="text-center text-purple-600 font-medium">
                            //                     $ {data.ecpm.toFixed(2)}
                            //                   </TableCell>
                            //                 </TableRow>
                            //               ))}
                            //             </TableBody>
                            //           </Table>
                            //         </div>
                            //       </div>
                            //     </div>
                            //   </TableCell>
                            // </TableRow>
                          )}
                        </React.Fragment>
                      ))}
                    </TableBody>
                  </Table>
                </>
              )}
            </div>
          </div>

          {renderPagination()}
        </CardContent>
      </Card>
    </div>
  );
}
