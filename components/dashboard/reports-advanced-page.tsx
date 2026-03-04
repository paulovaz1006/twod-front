'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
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
import { Checkbox } from '@/components/ui/checkbox';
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
  Edit,
  Save,
  X,
  Facebook,
  AlertCircle,
} from 'lucide-react';
import { format, addDays, subDays, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import {
  formatCurrency,
  formatNumber,
  formatPercentage,
  isFacebookUrl,
  getPercentageColor,
  getProfitColor,
} from '@/lib/utils';
import { DateRange } from 'react-day-picker';

const COLUMN_DEFS = [
  { key: 'id',               label: 'PostID' },
  { key: 'url',              label: 'URL Meta/Facebook' },
  { key: 'default_url',      label: 'URL do Post' },
  { key: 'segment',          label: 'Nicho' },
  { key: 'countriesTotals',  label: 'Países' },
  { key: 'totalRevenue',     label: 'Receita' },
  { key: 'totalInvestment',  label: 'Investimento' },
  { key: 'cpc',              label: 'CPC' },
  { key: 'ctr',              label: 'CTR' },
  { key: 'ecpm',             label: 'eCPM' },
  { key: 'impressions',      label: 'Impressões' },
  { key: 'activeViewValue',  label: 'Valor da ActiveView' },
  { key: 'profit',           label: 'Lucro' },
  { key: 'roi',              label: 'ROI' },
] as const;

type ColumnKey = (typeof COLUMN_DEFS)[number]['key'];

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
  activeViewValue?: number;
}

interface ReportData {
  id: string;
  url: string | undefined;
  default_url?: string;
  segment: string;
  totalInvestment: number;
  totalInvestmentCountries: number;
  totalCtr: number;
  totalRevenue?: number;
  ctr: number;
  ecpm: number;
  impressions: number;
  cpc: number;
  countries: CountryData[];
  countriesTotals: number;
  roi: number;
  profit: number;
  activeViewValue: number;
}

interface Site {
  id: string;
  user_id: string;
  site?: string;
  domain?: string;
  in_active_view: boolean;
  created_at: string;
  updated_at: string;
  order_id: string;
  gam: string;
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
  const { exportToCSV, formatters, exportToExcelSheets } = useExport();
  const { rates: currencyRates, loading: currencyLoading } = useCurrency();
  const [loading, setLoading] = useState(true);
  const [postIdSelected, setPostIdSelected] = useState('');
  const [summaryTotals, setSummaryTotals] = useState({
    totalInvestment: 0,
    totalRevenue: 0,
    profitManager: 0,
    profit: 0,
  });

  const [refreshing, setRefreshing] = useState(false);

  const itemsPerPage = 10;
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({
    from: subDays(new Date(), 0),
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
  const [sortColumn, setSortColumn] = useState<
    keyof ReportData | 'activeViewValue' | 'countriesTotals'
  >('id');
  const [hideZeros, setHideZeros] = useState(false);
  const [selectedRow, setSelectedRow] = useState<ReportData | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<string>('');
  const [expandedMainRowId, setExpandedMainRowId] = useState<number | null>(
    null,
  );
  const [expandedCountryId, setExpandedCountryId] = useState<string | null>(
    null,
  );
  const [countrySortColumn, setCountrySortColumn] = useState<
    'profit' | 'roi' | null
  >(null);
  const [countrySortOrder, setCountrySortOrder] = useState<'asc' | 'desc'>(
    'desc',
  );
  const [editingCountryId, setEditingCountryId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  const [visibleColumns, setVisibleColumns] = useState<Set<ColumnKey>>(
    new Set(COLUMN_DEFS.map((c) => c.key)),
  );
  const [showColumnSelector, setShowColumnSelector] = useState(false);

  const toggleColumn = (key: ColumnKey) => {
    setVisibleColumns((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size === 1) return prev; // keep at least one
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const col = visibleColumns;

  const createRange = (days: number) => {
    const today = new Date();
    const startDate = subDays(today, days);
    return { from: startDate, to: today };
  };

  // Hoje
  const getTodayRange = () => {
    const today = new Date();
    return { from: today, to: today };
  };

  // Ontem
  const getYesterdayRange = () => {
    const yesterday = subDays(new Date(), 1);
    return { from: yesterday, to: yesterday };
  };

  // Infinite scroll state
  const [displayedItems, setDisplayedItems] = useState(10);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const observerTarget = useRef<HTMLDivElement>(null);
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
    {
      key: 'activeViewValue',
      label: 'Active View',
      formatter: formatters.currency,
    },
  ];

  // Export columns for Countries sheet
  const countryExportColumns = [
    { key: 'campaignId', label: 'PostId' },
    { key: 'url', label: 'URL', formatter: formatters.text },
    { key: 'segment', label: 'Nicho', formatter: formatters.text },
    { key: 'country', label: 'País', formatter: formatters.text },
    { key: 'revenue', label: 'Receita', formatter: formatters.currency },
    {
      key: 'investment',
      label: 'Investimento',
      formatter: formatters.currency,
    },
    { key: 'impressions', label: 'Impressões', formatter: formatters.number },
    { key: 'cpc', label: 'CPC', formatter: formatters.currency },
    { key: 'ctr', label: 'CTR', formatter: formatters.percentage },
    { key: 'ecpm', label: 'eCPM', formatter: formatters.currency },
    { key: 'profit', label: 'Lucro', formatter: formatters.currency },
    { key: 'roi', label: 'ROI', formatter: formatters.currency },
    {
      key: 'activeViewValue',
      label: 'Active View',
      formatter: formatters.currency,
    },
  ];

  const handleSelectFilter = async (range?: any, typeSelect?: string) => {
    if (typeSelect === 'site') {
      setSiteSelected(range);
      return;
    }

    // Validação das datas
    if (!dateRange.from || !dateRange.to) {
      setErrorMessage('Por favor, selecione a data inicial e final.');
      return;
    }

    const diff =
      (dateRange.to.getTime() - dateRange.from.getTime()) /
      (1000 * 60 * 60 * 24);

    if (diff < 0) {
      setErrorMessage('A data final não pode ser anterior à data inicial.');
      return;
    }

    if (diff > 30) {
      setErrorMessage('O intervalo máximo permitido é de 30 dias.');
      return;
    }

    setErrorMessage('');
    setIsLoading(true);
    setDisplayedItems(20);
    setDataLoaded(false);
    await loadCampaignData();
    setIsLoading(false);
  };

  const handleFilterCampaigns = () => {
    setDisplayedItems(20);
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
        const response = await apiService.getCampaignMetrics(
          siteSelected,
          dateRange,
        );
        setApiData(response.data || []);
        setSummaryTotals({
          totalInvestment: response.summary?.totalInvestment || 0,
          totalRevenue: response.summary?.totalRevenue || 0,
          profitManager: response.summary?.profitManager || 0,
          profit: response.summary?.profit || 0,
        });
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

  // useEffect(() => {
  //   if (siteSelected && dateRange.from && dateRange.to) {
  //     loadCampaignData();
  //   }
  // }, [siteSelected]);

  // Handle refresh button click
  const handleRefresh = () => {
    setDisplayedItems(20);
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

  // Handle Excel multi-sheet export (Campanhas + Países)
  const handleExportExcel = () => {
    if (!sortedData || sortedData.length === 0) {
      console.warn('Nenhum dado para exportar');
      return;
    }

    const countryRows = sortedData.flatMap((item) =>
      (item.countries || []).map((c) => ({
        campaignId: item.id,
        url: item.url,
        segment: item.segment,
        country: c.country,
        revenue: c.revenue,
        investment: c.investment,
        impressions: c.impressions,
        cpc: c.cpc,
        ctr: c.ctr,
        ecpm: c.ecpm,
        profit: c.profit,
        roi: c.roi,
      })),
    );

    exportToExcelSheets(
      [
        { name: 'Campanhas', data: sortedData, columns: exportColumns },
        { name: 'Países', data: countryRows, columns: countryExportColumns },
      ],
      {
        filename: 'relatorios.xlsx',
        includeTimestamp: true,
        useBrazilianFormat: true,
      },
    );
  };

  const toNumber = (value: unknown): number => {
    if (value === null || value === undefined) return 0;
    if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
    const normalized = String(value).replace(',', '.');
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  // Convert API data to ReportData format
  const convertApiDataToReportData = (
    apiData: CampaignMetric[],
  ): ReportData[] => {
    return apiData.map((campaign, index) => {
      // Calcula o total de activeViewValue dos países
      const totalActiveViewValue =
        typeof campaign.activeViewValue === 'number'
          ? campaign.activeViewValue
          : campaign.countries.reduce(
              (sum, country) => sum + toNumber(country.activeViewValue),
              0,
            );

      return {
        id: campaign.id,
        url: campaign.url,
        default_url: campaign.default_url,
        segment: campaign.segment,
        totalInvestment: campaign.totalInvestment,
        totalInvestmentCountries: campaign.totalInvestmentCountries,
        totalRevenue: campaign.totalRevenue,
        totalCtr: campaign.totalCtr,
        ctr: campaign.ctr,
        ecpm: campaign.ecpm,
        impressions: campaign.impressions,
        cpc: campaign.cpc,
        countriesTotals: campaign.countriesTotals,
        countries: campaign.countries,
        roi: campaign.roi,
        profit: campaign.profit,
        activeViewValue: totalActiveViewValue,
      };
    });
  };

  const reportData = convertApiDataToReportData(apiData);

  // Get unique projects from API data
  const uniqueProjects = Array.from(
    new Set(apiData.map((campaign) => campaign.url).filter(Boolean)),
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

  // Funções para edição do campo investimento
  const handleEditInvestment = (countryId: string, currentValue: number) => {
    setEditingCountryId(countryId);
    setEditingValue(currentValue.toString());
  };

  const handleCancelEdit = () => {
    setEditingCountryId(null);
    setEditingValue('');
  };

  const handleSaveInvestment = async (countryId: string) => {
    setIsSaving(true);
    try {
      const adsetId = '987654321'; // Você pode extrair isso do countryId ou passar como parâmetro
      const newValue = parseFloat(editingValue);

      if (isNaN(newValue) || newValue < 0) {
        alert('Por favor, insira um valor válido');
        setIsSaving(false);
        return;
      }

      await apiService.updateAdsetInvestment(adsetId, newValue);

      // Atualizar os dados locais
      await loadCampaignData(true);

      setEditingCountryId(null);
      setEditingValue('');
    } catch (error) {
      console.error('Erro ao salvar investimento:', error);
      alert('Erro ao salvar investimento. Tente novamente.');
    } finally {
      setIsSaving(false);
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
    countryName?: string,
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
    selectedRow: ReportData | CountryData,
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
        roi,
        receita,
        investimento,
        lucro,
        cpr,
        ecpm,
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

  // Função para calcular totais agregados dos países (deve estar antes de sortedData)
  const calcInfoCountriesTotal = (countries: any[]) => {
    if (!countries || countries.length === 0) {
      return {
        cpc: 0,
        ctr: 0,
        ecpm: 0,
        impressions: 0,
        profit: 0,
        roi: 0,
        activeViewValue: 0,
        totalRevenue: 0,
        totalInvestment: 0,
      };
    }

    let totalInfosCountries = {
      cpc: 0,
      ctr: 0,
      ecpm: 0,
      impressions: 0,
      profit: 0,
      roi: 0,
      activeViewValue: 0,
      totalRevenue: 0,
      totalInvestment: 0,
    };

    for (let country of countries) {
      totalInfosCountries.cpc += Number(country.cpc) || 0;
      totalInfosCountries.ctr += Number(country.ctr) || 0;
      totalInfosCountries.ecpm += Number(country.ecpm) || 0;
      totalInfosCountries.impressions += Number(country.impressions) || 0;
      totalInfosCountries.profit += Number(country.profit) || 0;
      totalInfosCountries.totalRevenue += Number(country.revenue) || 0;
      totalInfosCountries.totalInvestment += Number(country.investment) || 0;
      totalInfosCountries.activeViewValue += toNumber(country.activeViewValue);
    }

    if (countries.length > 0) {
      totalInfosCountries.cpc = totalInfosCountries.cpc / countries.length;
      totalInfosCountries.ctr = totalInfosCountries.ctr / countries.length;
      totalInfosCountries.ecpm = totalInfosCountries.ecpm / countries.length;
    }

    // Calcular ROI corretamente: (receita total - investimento total) / investimento total * 100
    if (totalInfosCountries.totalInvestment > 0) {
      totalInfosCountries.roi = ((totalInfosCountries.totalRevenue - totalInfosCountries.totalInvestment) / totalInfosCountries.totalInvestment) * 100;
    } else {
      totalInfosCountries.roi = 0;
    }

    return totalInfosCountries;
  };

  const sortedData = [...filteredData].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    // Handle special case for activeViewValue (calculated value)
    if (sortColumn === 'activeViewValue') {
      const calcActiveViewA =
        typeof a.activeViewValue === 'number'
          ? a.activeViewValue
          : calcInfoCountriesTotal(a.countries).activeViewValue;
      const calcActiveViewB =
        typeof b.activeViewValue === 'number'
          ? b.activeViewValue
          : calcInfoCountriesTotal(b.countries).activeViewValue;
      aValue = calcActiveViewA;
      bValue = calcActiveViewB;
    } else if (sortColumn === 'profit') {
      aValue = Number(a.profit) || 0;
      bValue = Number(b.profit) || 0;
    } else if (sortColumn === 'roi') {
      aValue = Number(a.roi) || 0;
      bValue = Number(b.roi) || 0;
    } else if (sortColumn === 'impressions') {
      aValue = Number(a.impressions) || 0;
      bValue = Number(b.impressions) || 0;
    } else if (sortColumn === 'cpc') {
      aValue = Number(a.cpc) || 0;
      bValue = Number(b.cpc) || 0;
    } else if (sortColumn === 'ctr') {
      aValue = Number(a.ctr) || 0;
      bValue = Number(b.ctr) || 0;
    } else if (sortColumn === 'ecpm') {
      aValue = Number(a.ecpm) || 0;
      bValue = Number(b.ecpm) || 0;
    } else {
      aValue = a[sortColumn as keyof ReportData];
      bValue = b[sortColumn as keyof ReportData];
    }

    // Handle string values
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      const comparison =
        sortOrder === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      // If values are equal, use ID as tiebreaker
      if (comparison === 0) {
        return sortOrder === 'asc'
          ? a.id.localeCompare(b.id)
          : b.id.localeCompare(a.id);
      }
      return comparison;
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
        const comparison =
          sortOrder === 'asc'
            ? (aValue.nome as string).localeCompare(bValue.nome as string)
            : (bValue.nome as string).localeCompare(aValue.nome as string);
        // If values are equal, use ID as tiebreaker
        if (comparison === 0) {
          return sortOrder === 'asc'
            ? a.id.localeCompare(b.id)
            : b.id.localeCompare(a.id);
        }
        return comparison;
      }
      // If objects are equal, use ID as tiebreaker
      return sortOrder === 'asc'
        ? a.id.localeCompare(b.id)
        : b.id.localeCompare(a.id);
    }

    // Default numeric comparison
    const aNum = Number(aValue) || 0;
    const bNum = Number(bValue) || 0;
    const comparison = sortOrder === 'asc' ? aNum - bNum : bNum - aNum;
    // If values are equal, use ID as tiebreaker for consistent ordering
    if (comparison === 0) {
      return sortOrder === 'asc'
        ? a.id.localeCompare(b.id)
        : b.id.localeCompare(a.id);
    }
    return comparison;
  });

  // Função para calcular totais dos países
  const calculateCountriesTotals = (countries: any[]) => {
    if (!countries || countries.length === 0) {
      return {
        totalRevenue: 0,
        totalInvestment: 0,
        avgCpc: 0,
        avgCtr: 0,
        avgEcpm: 0,
        totalImpressions: 0,
        totalProfit: 0,
        avgRoi: 0,
      };
    }

    const totals = countries.reduce(
      (acc, country) => {
        acc.totalRevenue += country.revenue || 0;
        acc.totalInvestment += country.investment || 0;
        acc.totalImpressions += country.impressions || 0;
        acc.totalProfit += country.profit || 0;
        // Para médias, vamos somar para calcular depois
        acc.cpcSum += country.cpc || 0;
        acc.ctrSum += country.ctr || 0;
        acc.ecpmSum += country.ecpm || 0;
        acc.roiSum += country.roi || 0;
        acc.count += 1;
        return acc;
      },
      {
        totalRevenue: 0,
        totalInvestment: 0,
        totalImpressions: 0,
        totalProfit: 0,
        cpcSum: 0,
        ctrSum: 0,
        ecpmSum: 0,
        roiSum: 0,
        count: 0,
      },
    );

    return {
      totalRevenue: totals.totalRevenue,
      totalInvestment: totals.totalInvestment,
      avgCpc: totals.count > 0 ? totals.cpcSum / totals.count : 0,
      avgCtr: totals.count > 0 ? totals.ctrSum / totals.count : 0,
      avgEcpm: totals.count > 0 ? totals.ecpmSum / totals.count : 0,
      totalImpressions: totals.totalImpressions,
      totalProfit: totals.totalProfit,
      avgRoi: totals.count > 0 ? totals.roiSum / totals.count : 0,
    };
  };

  // Calculate summary totals from filtered and sorted data
  // const summaryTotals = useMemo(() => {
  //   let totalRevenue = 0;
  //   let totalInvestment = 0;

  //   sortedData.forEach((item) => {
  //     // Calcular totais baseado nos countries de cada item
  //     const countriesTotals = calculateCountriesTotals(item.countries);
  //     totalRevenue += countriesTotals.totalRevenue || 0;
  //     totalInvestment += countriesTotals.totalInvestment || 0;
  //   });

  //   return {
  //     totalInvestment,
  //     totalRevenue,
  //     profiteManager: 0,
  //     profit: (totalRevenue - totalInvestment) - totalRevenue * 0.1, // Subtraindo 10% do totalRevenue
  //   };
  // }, [sortedData]);

  // Current data for display (infinite scroll)
  const currentData = sortedData.slice(0, displayedItems);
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

  // Infinite scroll observer
  useEffect(() => {
    if (!observerTarget.current) return;

    const observer = new IntersectionObserver(
        (entries) => {
          if (
            entries[0].isIntersecting &&
            displayedItems < sortedData.length &&
            !isLoadingMore
          ) {
            setIsLoadingMore(true);
            setDisplayedItems((prev) => {
              const next = Math.min(prev + 10, sortedData.length);
              // Se chegou ao fim, desativa o loading
              if (next === sortedData.length) {
                setIsLoadingMore(false);
              }
              return next;
            });
            // Desativa o loading após incremento
            setIsLoadingMore(false);
          }
        },
      {
        root: null,
        threshold: 0.1,
        rootMargin: '100px',
      },
    );

    const currentTarget = observerTarget.current;
    observer.observe(currentTarget);

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [displayedItems, sortedData.length, isLoadingMore]);

  useEffect(() => {
    fetchListSitesActiveView();
  }, []);

  // Reset displayed items when filters change
  useEffect(() => {
    setDisplayedItems(20);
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

  const handleSelectRange = async (range: any) => {
    if (!range?.from || !range?.to) return;

    const diff =
      (range.to.getTime() - range.from.getTime()) / (1000 * 60 * 60 * 24);
    if (diff > 30) {
      setErrorMessage('O intervalo máximo permitido é de 30 dias.');
      return;
    }

    setErrorMessage('');

    // Primeiro atualiza o filtro de data
    setDateRange(range);

    // Depois chama a função de busca se houver site selecionado
    if (siteSelected.trim() !== '') {
      setIsLoading(true);
      setDisplayedItems(20);
      setDataLoaded(false);

      try {
        const response = await apiService.getCampaignMetrics(
          siteSelected,
          range,
        );
        setApiData(response.data || []);
        setSummaryTotals({
          totalInvestment: response.summary?.totalInvestment || 0,
          totalRevenue: response.summary?.totalRevenue || 0,
          profitManager: response.summary?.profitManager || 0,
          profit: response.summary?.profit || 0,
        });
        setDataLoaded(true);
      } catch (err) {
        setError('Erro ao carregar dados das campanhas');
      } finally {
        setIsLoading(false);
      }
    }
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
    if (countryName === null || !countryName.trim()) return '';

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
      code: countryInput != null ? countryInput.toUpperCase().slice(0, 2) : '',
      name: countryInput != null ? countryInput : '',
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

  const handleSort = (column: keyof ReportData | 'activeViewValue' | 'countriesTotals') => {
    if (sortColumn === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column as keyof ReportData | 'activeViewValue' | 'countriesTotals');
      setSortOrder('desc');
    }
  };

  const getSortIcon = (column: keyof ReportData | 'activeViewValue' | 'countriesTotals') => {
    if (sortColumn === column) {
      return sortOrder === 'asc' ? (
        <ChevronUp className="w-3 h-3" />
      ) : (
        <ChevronDown className="w-3 h-3" />
      );
    }
    return <ArrowUpDown className="w-3 h-3" />;
  };

  const handleSortCountries = (column: 'profit' | 'roi') => {
    if (countrySortColumn === column) {
      setCountrySortOrder(countrySortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setCountrySortColumn(column);
      setCountrySortOrder('desc');
    }
  };

  const getCountrySortIcon = (column: 'profit' | 'roi') => {
    if (countrySortColumn === column) {
      return countrySortOrder === 'asc' ? (
        <ChevronUp className="w-3 h-3" />
      ) : (
        <ChevronDown className="w-3 h-3" />
      );
    }
    return <ArrowUpDown className="w-3 h-3 opacity-50" />;
  };

  const getSortedCountries = React.useCallback(
    (countries: CountryData[]) => {
      if (!countrySortColumn) return countries;

      return [...countries].sort((a, b) => {
        let aValue: number = 0;
        let bValue: number = 0;

        if (countrySortColumn === 'profit') {
          aValue = Number(a.profit) || 0;
          bValue = Number(b.profit) || 0;
        } else if (countrySortColumn === 'roi') {
          aValue = Number(a.roi) || 0;
          bValue = Number(b.roi) || 0;
        }

        const comparison =
          countrySortOrder === 'asc' ? aValue - bValue : bValue - aValue;

        // Critério secundário: país para ordenação estável
        if (comparison === 0) {
          return a.country.localeCompare(b.country);
        }

        return comparison;
      });
    },
    [countrySortColumn, countrySortOrder],
  );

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
    <div className="space-y-6 fade-in w-full overflow-x-hidden">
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
            variant={
              loading || refreshing || reportData.length === 0
                ? 'outline'
                : 'default'
            }
            onClick={handleExportExcel}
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
          <Button
            variant="outline"
            // onClick={handleRefresh}
            disabled={refreshing || loading}
          >
            <RefreshCw
              className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`}
            />
            {refreshing ? 'Atualizando...' : 'Atualizar cotação'}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="w-full overflow-hidden">
        <CardContent className="p-6 space-y-6 w-full overflow-hidden">
          {/* Linha principal de filtros */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5 items-end">
            <div className="space-y-2">
              <Label>Projeto</Label>
              <Select
                value={siteSelected}
                onValueChange={(v) => handleSelectFilter(v, 'site')}
                disabled={activeViewSites.length === 0}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione um site" />
                </SelectTrigger>
                <SelectContent>
                  {activeViewSites.map((s) => (
                    <SelectItem key={s.id} value={String(s.domain)}>
                      {s.domain}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* PostId */}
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
                  setDisplayedItems(20);
                }}
              />
            </div>

            {/* Data Início */}
            <div className="space-y-2">
              <Label>Data Início</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    disabled={siteSelected.length === 0}
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !dateRange.from && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange.from
                      ? format(dateRange.from, 'dd/MM/yyyy', { locale: ptBR })
                      : 'Selecionar data'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dateRange.from}
                    onSelect={(date) => {
                      if (date) {
                        setDateRange({ ...dateRange, from: date });
                      }
                    }}
                    locale={ptBR}
                    disabled={(date) => date > new Date()}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Data Final */}
            <div className="space-y-2">
              <Label>
                Data Final{' '}
                <span className="text-xs">*Intervalo máximo de 30 dias</span>
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    disabled={siteSelected.length === 0}
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !dateRange.to && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange.to
                      ? format(dateRange.to, 'dd/MM/yyyy', { locale: ptBR })
                      : 'Selecionar data'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dateRange.to}
                    onSelect={(date) => {
                      if (date) {
                        setDateRange({ ...dateRange, to: date });
                      }
                    }}
                    locale={ptBR}
                    disabled={(date) => {
                      if (date > new Date()) return true;

                      // Se existe data inicial, desabilita datas fora do range de 30 dias
                      if (dateRange.from) {
                        const maxDate = addDays(dateRange.from, 30);
                        return date < dateRange.from || date > maxDate;
                      }

                      return false;
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Botão Filtrar */}
            <div className="space-y-2">
              <Label className="invisible select-none">Filtrar</Label>
              <button
                onClick={handleSelectFilter}
                disabled={!!error || isLoading}
                className={cn(
                  'w-full px-4 py-2 bg-primary text-primary-foreground rounded-md',
                  error || isLoading
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:bg-primary/90',
                )}
              >
                {isLoading ? 'Buscando...' : 'Filtrar'}
              </button>
            </div>
          </div>

          {errorMessage?.length ? (
            <div className="col-span-5">
              <p className="text-red-500 text-sm">{errorMessage}</p>
            </div>
          ) : null}

          {/* Linha dos períodos padrão */}
          <div className="flex items-center gap-3">
            <Label className="text-sm">Períodos padrão</Label>
            <button
              disabled={siteSelected.length === 0 || isLoading}
              onClick={() => handleSelectRange(getTodayRange())}
              className={cn(
                'px-3 py-1 text-sm bg-secondary rounded-md hover:bg-secondary/80 disabled:opacity-40 flex items-center gap-2',
                isLoading && 'cursor-not-allowed',
              )}
            >
              {isLoading && <RefreshCw className="w-3 h-3 animate-spin" />}
              Hoje
            </button>
            <button
              disabled={siteSelected.length === 0 || isLoading}
              onClick={() => handleSelectRange(getYesterdayRange())}
              className={cn(
                'px-3 py-1 text-sm bg-secondary rounded-md hover:bg-secondary/80 disabled:opacity-40 flex items-center gap-2',
                isLoading && 'cursor-not-allowed',
              )}
            >
              {isLoading && <RefreshCw className="w-3 h-3 animate-spin" />}
              Ontem
            </button>

            <button
              disabled={siteSelected.length === 0 || isLoading}
              onClick={() => handleSelectRange(createRange(7))}
              className={cn(
                'px-3 py-1 text-sm bg-secondary rounded-md hover:bg-secondary/80 disabled:opacity-40 flex items-center gap-2',
                isLoading && 'cursor-not-allowed',
              )}
            >
              {isLoading && <RefreshCw className="w-3 h-3 animate-spin" />}
              Últimos 7 dias
            </button>

            <button
              disabled={siteSelected.length === 0 || isLoading}
              onClick={() => handleSelectRange(createRange(30))}
              className={cn(
                'px-3 py-1 text-sm bg-secondary rounded-md hover:bg-secondary/80 disabled:opacity-40 flex items-center gap-2',
                isLoading && 'cursor-not-allowed',
              )}
            >
              {isLoading && <RefreshCw className="w-3 h-3 animate-spin" />}
              Últimos 30 dias
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <fieldset disabled={loading} className="w-full">
        <Card className="w-full overflow-hidden mb-6">
          <CardHeader>
            <CardTitle>Resumo Geral</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <Card className="metric-card hover:shadow-lg transition-all duration-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Investimento Total
                  </CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    {loading ? (
                      <Skeleton className="h-8 w-24" />
                    ) : (
                      formatCurrency(Number(summaryTotals.totalInvestment))
                    )}
                  </div>
                </CardContent>
              </Card>
              <Card className="metric-card hover:shadow-lg transition-all duration-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Receita Total
                  </CardTitle>
                  <Receipt className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {loading ? (
                      <Skeleton className="h-8 w-24" />
                    ) : (
                      formatCurrency(Number(summaryTotals.totalRevenue))
                    )}
                  </div>
                </CardContent>
              </Card>
              <Card className="metric-card hover:shadow-lg transition-all duration-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Lucro
                  </CardTitle>
                  <Minus className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div
                    className={`text-2xl font-bold ${
                      Number(summaryTotals.profit) >= 0
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}
                  >
                    {loading ? (
                      <Skeleton className="h-8 w-24" />
                    ) : (
                      formatCurrency(Number(summaryTotals.profit))
                    )}
                  </div>
                </CardContent>
              </Card>
              <Card className="metric-card hover:shadow-lg transition-all duration-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Lucro do Gestor
                  </CardTitle>
                  <Receipt className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {loading ? (
                      <Skeleton className="h-8 w-24" />
                    ) : (
                      formatCurrency(Number(summaryTotals.profitManager))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </fieldset>

      {/* Column Selector */}
      <Card className="w-full overflow-hidden">
        <CardHeader
          className="cursor-pointer select-none flex flex-row items-center justify-between py-3 px-6"
          onClick={() => setShowColumnSelector((v) => !v)}
        >
          <CardTitle className="text-sm font-medium">Colunas visíveis</CardTitle>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{col.size} de {COLUMN_DEFS.length} selecionadas</span>
            {showColumnSelector ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </div>
        </CardHeader>
        {showColumnSelector && (
          <CardContent className="px-6 pb-4">
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              {COLUMN_DEFS.map((colDef) => (
                <label
                  key={colDef.key}
                  className="flex items-center gap-2 cursor-pointer text-sm select-none"
                >
                  <Checkbox
                    checked={col.has(colDef.key)}
                    onCheckedChange={() => toggleColumn(colDef.key)}
                  />
                  {colDef.label}
                </label>
              ))}
            </div>
            <div className="flex gap-2 mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setVisibleColumns(new Set(COLUMN_DEFS.map((c) => c.key)))}
              >
                Mostrar todas
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setVisibleColumns(new Set(['id'] as ColumnKey[]))}
              >
                Ocultar todas
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Reports Table */}
      <Card className="w-full overflow-hidden">
        <CardHeader>
          <CardTitle>Relatório de Performance</CardTitle>
        </CardHeader>

        <CardContent className="w-full overflow-hidden p-6">
          {/* CONTAINER DA TABELA */}
          <div className="w-full border rounded-md overflow-hidden">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="flex items-center space-x-2">
                  <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
                  <span className="text-muted-foreground">
                    Carregando dados...
                  </span>
                </div>
              </div>
            ) : apiData.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">
                {siteSelected.trim() === ''
                  ? 'Selecione uma conta'
                  : 'Sem resultado de campanhas na data selecionada'}
              </p>
            ) : (
              <>
                <Table className="w-full">
                  <TableHeader>
                    <TableRow>
                      {col.has('id') && (
                        <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('id')}>
                          <div className="flex items-center space-x-1"><span>PostID</span>{getSortIcon('id')}</div>
                        </TableHead>
                      )}
                      {col.has('url') && (
                        <TableHead className="cursor-pointer hover:bg-muted/50 min-w-[200px] max-w-[200px] w-[200px]" onClick={() => handleSort('url')}>
                          <div className="flex items-center space-x-1"><span>URL Meta/Facebook</span>{getSortIcon('url')}</div>
                        </TableHead>
                      )}
                      {col.has('default_url') && (
                        <TableHead className="cursor-pointer hover:bg-muted/50 min-w-[200px] max-w-[200px] w-[200px]" onClick={() => handleSort('default_url')}>
                          <div className="flex items-center space-x-1"><span>URL do Post</span>{getSortIcon('default_url')}</div>
                        </TableHead>
                      )}
                      {col.has('segment') && (
                        <TableHead className="cursor-pointer hover:bg-muted/50 max-w-[150px]" onClick={() => handleSort('segment')}>
                          <div className="flex items-center space-x-1"><span>Nicho</span>{getSortIcon('segment')}</div>
                        </TableHead>
                      )}
                      {col.has('countriesTotals') && (
                        <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('countriesTotals')}>
                          <div className="flex items-center space-x-1"><span>Países</span>{getSortIcon('countriesTotals')}</div>
                        </TableHead>
                      )}
                      {col.has('totalRevenue') && (
                        <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('totalRevenue')}>
                          <div className="flex items-center space-x-1"><span>Receita</span>{getSortIcon('totalRevenue')}</div>
                        </TableHead>
                      )}
                      {col.has('totalInvestment') && (
                        <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('totalInvestment')}>
                          <div className="flex items-center space-x-1"><span>Investimento</span>{getSortIcon('totalInvestment')}</div>
                        </TableHead>
                      )}
                      {col.has('cpc') && (
                        <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('cpc')}>
                          <div className="flex items-center space-x-1"><span>CPC</span>{getSortIcon('cpc')}</div>
                        </TableHead>
                      )}
                      {col.has('ctr') && (
                        <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('ctr')}>
                          <div className="flex items-center space-x-1"><span>CTR</span>{getSortIcon('ctr')}</div>
                        </TableHead>
                      )}
                      {col.has('ecpm') && (
                        <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('ecpm')}>
                          <div className="flex items-center space-x-1"><span>eCPM</span>{getSortIcon('ecpm')}</div>
                        </TableHead>
                      )}
                      {col.has('impressions') && (
                        <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('impressions')}>
                          <div className="flex items-center space-x-1"><span>Impressões</span>{getSortIcon('impressions')}</div>
                        </TableHead>
                      )}
                      {col.has('activeViewValue') && (
                        <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('activeViewValue')}>
                          <div className="flex items-center space-x-1"><span>Valor da ActiveView</span>{getSortIcon('activeViewValue')}</div>
                        </TableHead>
                      )}
                      {col.has('profit') && (
                        <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('profit')}>
                          <div className="flex items-center space-x-1"><span>Lucro</span>{getSortIcon('profit')}</div>
                        </TableHead>
                      )}
                      {col.has('roi') && (
                        <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('roi')}>
                          <div className="flex items-center space-x-1"><span>ROI</span>{getSortIcon('roi')}</div>
                        </TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentData.map((row, index) => {
                      const countriesTotals = calculateCountriesTotals(
                        row.countries,
                      );
                      const sumTotalCountries = calcInfoCountriesTotal(
                        row.countries,
                      );
                      // Create unique key combining id and index to avoid duplicate key errors
                      const uniqueKey = `${row.id}-${index}`;
                      return (
                        <React.Fragment key={uniqueKey}>
                          <TableRow
                            className={cn(
                              'hover:bg-muted/50 cursor-pointer transition-colors border-b',
                            )}
                            onClick={() => handleMainRowClick(Number(row.id))}
                          >
                            {col.has('id') && (
                              <TableCell className="font-medium">
                                <div className="flex items-center gap-2 min-w-0">
                                  {Number(expandedMainRowId) === Number(row.id) ? (
                                    <ChevronUp className="w-4 h-4 text-gray-500 flex-shrink-0" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0" />
                                  )}
                                  <span className="truncate">{row.id}</span>
                                </div>
                              </TableCell>
                            )}
                            {col.has('url') && (
                              <TableCell className="font-medium min-w-[200px] max-w-[200px] w-[200px]">
                                <div className="flex items-center gap-2">
                                  {isFacebookUrl(row.url) && row.url && (
                                    <button onClick={(e) => { e.stopPropagation(); window.open(row.url, '_blank'); }} className="flex-shrink-0 hover:opacity-80 transition-opacity" aria-label="Abrir URL do Facebook">
                                      <Facebook className="h-4 w-4 text-blue-600" />
                                    </button>
                                  )}
                                  {row.url ? (
                                    <a href={row.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="truncate text-blue-600 hover:underline" title={row.url}>{row.url}</a>
                                  ) : (
                                    <span className="text-muted-foreground">-</span>
                                  )}
                                </div>
                              </TableCell>
                            )}
                            {col.has('default_url') && (
                              <TableCell className="font-medium min-w-[200px] max-w-[200px] w-[200px]">
                                <div className="flex items-center gap-2">
                                  {row.default_url && row.default_url !== 'Falha ao gerar URL' ? (
                                    <><Globe className="h-4 w-4 text-blue-600 flex-shrink-0" /><a href={row.default_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="truncate text-blue-600 hover:underline" title={row.default_url}>{row.default_url}</a></>
                                  ) : row.default_url === 'Falha ao gerar URL' ? (
                                    <><AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" /><span className="text-red-600">Falha ao gerar URL</span></>
                                  ) : (
                                    <span className="text-muted-foreground">-</span>
                                  )}
                                </div>
                              </TableCell>
                            )}
                            {col.has('segment') && (
                              <TableCell className="font-medium max-w-[150px] min-w-0">
                                <span className="block truncate" title={row.segment}>{row.segment}</span>
                              </TableCell>
                            )}
                            {col.has('countriesTotals') && (
                              <TableCell className="font-mono text-sm font-medium">
                                <div className="flex items-center gap-2">
                                  <Globe className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                                  {row.countriesTotals}
                                </div>
                              </TableCell>
                            )}
                            {col.has('totalRevenue') && (
                              <TableCell className={getValueColor(row.totalRevenue || 0)}>
                                {formatCurrency(row.totalRevenue || 0)}
                              </TableCell>
                            )}
                            {col.has('totalInvestment') && (
                              <TableCell className={getValueColor(row.totalInvestment)}>
                                {formatCurrency(row.totalInvestment)}
                              </TableCell>
                            )}
                            {col.has('cpc') && <TableCell>{formatCurrency(row.cpc)}</TableCell>}
                            {col.has('ctr') && <TableCell>{formatPercentage(row.ctr)}</TableCell>}
                            {col.has('ecpm') && <TableCell>{formatCurrency(row.ecpm)}</TableCell>}
                            {col.has('impressions') && <TableCell>{formatNumber(row.impressions)}</TableCell>}
                            {col.has('activeViewValue') && (
                              <TableCell>{formatCurrency(row.activeViewValue)}</TableCell>
                            )}
                            {col.has('profit') && (
                              <TableCell>
                                <span className={getProfitColor(row.profit)}>{formatCurrency(row.profit)}</span>
                              </TableCell>
                            )}
                            {col.has('roi') && (
                              <TableCell>
                                <span className={getPercentageColor(row.roi)}>{Number(row.roi.toFixed(2))}%</span>
                              </TableCell>
                            )}
                          </TableRow>
                          {Number(expandedMainRowId) === Number(row.id) && (
                            <TableRow>
                              <TableCell colSpan={col.size} className="p-0">
                                <div className="border-t bg-muted/20 p-4 w-full overflow-hidden">
                                  <div className="mt-2 w-full overflow-hidden">
                                    <Table className="w-full">
                                      <TableHeader>
                                        <TableRow className="bg-muted/50">
                                          <TableHead className="text-left font-semibold">
                                            País
                                          </TableHead>
                                          <TableHead className="text-right font-semibold">
                                            Receita
                                          </TableHead>
                                          <TableHead className="text-right font-semibold">
                                            Investimento
                                          </TableHead>
                                          <TableHead className="text-right font-semibold">
                                            CPC
                                          </TableHead>
                                          <TableHead className="text-right font-semibold">
                                            CTR
                                          </TableHead>
                                          <TableHead className="text-right font-semibold">
                                            ECPM
                                          </TableHead>
                                          <TableHead className="text-right font-semibold">
                                            Impressões
                                          </TableHead>
                                          <TableHead className="text-right font-semibold">
                                            Valor da ActiveView
                                          </TableHead>
                                          <TableHead className="text-right font-semibold">
                                            <Button
                                              variant="ghost"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleSortCountries('profit');
                                              }}
                                              className="h-auto p-0 font-semibold hover:bg-transparent"
                                            >
                                              <div className="flex items-center gap-1">
                                                Lucro
                                                {getCountrySortIcon('profit')}
                                              </div>
                                            </Button>
                                          </TableHead>
                                          <TableHead className="text-right font-semibold">
                                            <Button
                                              variant="ghost"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleSortCountries('roi');
                                              }}
                                              className="h-auto p-0 font-semibold hover:bg-transparent"
                                            >
                                              <div className="flex items-center gap-1">
                                                ROI
                                                {getCountrySortIcon('roi')}
                                              </div>
                                            </Button>
                                          </TableHead>
                                        </TableRow>
                                      </TableHeader>
                                      <TableBody
                                        key={`countries-${countrySortColumn}-${countrySortOrder}`}
                                      >
                                        {getSortedCountries(row.countries).map(
                                          (data, index) => {
                                            const countryId = `${row.id}-${data.country}`;
                                            const isCountryExpanded =
                                              expandedCountryId === countryId;
                                            return (
                                              <React.Fragment
                                                key={`${countryId}-${countrySortColumn}-${countrySortOrder}`}
                                              >
                                                <TableRow
                                                  className="hover:bg-muted/30 cursor-pointer"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleCountryRowClick(
                                                      countryId,
                                                    );
                                                  }}
                                                >
                                                  <TableCell className="text-left font-medium bg-gray-50 dark:bg-gray-800/50">
                                                    <div className="flex items-center justify-start gap-2">
                                                      {isCountryExpanded ? (
                                                        <ChevronUp className="w-4 h-4 text-gray-500 flex-shrink-0" />
                                                      ) : (
                                                        <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0" />
                                                      )}
                                                      <span className="text-xl">
                                                        {getCountryFlag(
                                                          data.country,
                                                        )}
                                                      </span>
                                                      <span className="font-mono text-sm text-muted-foreground">
                                                        {getCountryCode(
                                                          data.country,
                                                        )}
                                                      </span>
                                                      <span>
                                                        {getCountryFullName(
                                                          data.country,
                                                        )}
                                                      </span>
                                                    </div>
                                                  </TableCell>
                                                  <TableCell className="text-right text-green-600 font-medium">
                                                    {formatCurrency(
                                                      data.revenue,
                                                    )}
                                                  </TableCell>
                                                  <TableCell className="text-right text-blue-600 font-medium">
                                                    <div className="flex items-center justify-end gap-2">
                                                      {editingCountryId ===
                                                      countryId ? (
                                                        <>
                                                          <Input
                                                            type="number"
                                                            value={editingValue}
                                                            onChange={(e) =>
                                                              setEditingValue(
                                                                e.target.value,
                                                              )
                                                            }
                                                            className="w-24 h-8 text-right"
                                                            disabled={isSaving}
                                                            onClick={(e) =>
                                                              e.stopPropagation()
                                                            }
                                                          />
                                                          <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            className="h-8 w-8"
                                                            onClick={(e) => {
                                                              e.stopPropagation();
                                                              handleSaveInvestment(
                                                                countryId,
                                                              );
                                                            }}
                                                            disabled={isSaving}
                                                          >
                                                            {isSaving ? (
                                                              <RefreshCw className="h-4 w-4 animate-spin" />
                                                            ) : (
                                                              <Save className="h-4 w-4 text-green-600" />
                                                            )}
                                                          </Button>
                                                          <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            className="h-8 w-8"
                                                            onClick={(e) => {
                                                              e.stopPropagation();
                                                              handleCancelEdit();
                                                            }}
                                                            disabled={isSaving}
                                                          >
                                                            <X className="h-4 w-4 text-red-600" />
                                                          </Button>
                                                        </>
                                                      ) : (
                                                        <>
                                                          <span>
                                                            {formatCurrency(
                                                              data.investment,
                                                            )}
                                                          </span>
                                                          <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            className="h-8 w-8"
                                                            onClick={(e) => {
                                                              e.stopPropagation();
                                                              handleEditInvestment(
                                                                countryId,
                                                                data.investment,
                                                              );
                                                            }}
                                                          >
                                                            <Edit className="h-4 w-4 text-blue-600" />
                                                          </Button>
                                                        </>
                                                      )}
                                                    </div>
                                                  </TableCell>
                                                  <TableCell className="text-right text-green-600 font-medium">
                                                    {formatCurrency(data.cpc)}
                                                  </TableCell>
                                                  <TableCell className="text-right text-orange-600 font-medium">
                                                    {formatPercentage(data.ctr)}
                                                  </TableCell>
                                                  <TableCell className="text-right text-orange-600 font-medium">
                                                    {formatCurrency(data.ecpm)}
                                                  </TableCell>
                                                  <TableCell className="text-right text-purple-600 font-medium">
                                                    {data.impressions}
                                                  </TableCell>
                                                  <TableCell className="text-right text-purple-600 font-medium">
                                                    {formatCurrency(
                                                      data.activeViewValue ?? 0,
                                                    )}
                                                  </TableCell>
                                                  <TableCell className="text-right font-bold">
                                                    <span
                                                      className={getProfitColor(
                                                        data.profit || 0,
                                                      )}
                                                    >
                                                      {formatCurrency(
                                                        data.profit || 0,
                                                      )}
                                                    </span>
                                                  </TableCell>
                                                  <TableCell className="text-right font-bold">
                                                    <span
                                                      className={getPercentageColor(
                                                        data.roi || 0,
                                                      )}
                                                    >
                                                      {Number(
                                                        data.roi || 0,
                                                      ).toFixed(2)}
                                                      %
                                                    </span>
                                                  </TableCell>
                                                </TableRow>
                                                {isCountryExpanded && (
                                                  <TableRow>
                                                    <TableCell
                                                      colSpan={9}
                                                      className="p-0 bg-muted/10"
                                                    >
                                                      <div className="p-4 border-t border-l border-r w-full">
                                                        {/* Gráfico */}
                                                        <div className="w-full">
                                                          <h4 className="text-lg font-semibold mb-4 text-center">
                                                            Indicadores de{' '}
                                                            {getCountryFullName(
                                                              data.country,
                                                            )}
                                                          </h4>
                                                          <div className="w-full">
                                                            <ResponsiveContainer
                                                              width="100%"
                                                              height={300}
                                                            >
                                                              <BarChart
                                                                data={generateCountryChartData(
                                                                  data,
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
                                                      </div>
                                                    </TableCell>
                                                  </TableRow>
                                                )}
                                              </React.Fragment>
                                            );
                                          },
                                        )}
                                      </TableBody>
                                    </Table>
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

                {/* Infinite scroll indicator and trigger */}
                {displayedItems < sortedData.length && (
                  <div
                    ref={observerTarget}
                    className="flex items-center justify-center py-4 bg-muted/20"
                  >
                    {isLoadingMore ? (
                      <div className="flex items-center space-x-2 text-muted-foreground">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Carregando mais resultados...</span>
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground">
                        Mostrando {displayedItems} de {sortedData.length}{' '}
                        resultados
                      </div>
                    )}
                  </div>
                )}
                {displayedItems >= sortedData.length &&
                  sortedData.length > 0 && (
                    <div className="text-center text-sm text-muted-foreground py-4 bg-muted/20">
                      Todos os {sortedData.length} resultados foram carregados
                    </div>
                  )}
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
