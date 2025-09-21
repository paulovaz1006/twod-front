'use client';

import { useState, useEffect, useRef } from 'react';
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
import { format, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import { DateRange } from 'react-day-picker';

interface CountryData {
  id: string;
  name: string;
  flag: string;
  receita: number;
  investimento: number;
  cpc: number;
  cpr: number;
  ctr: number;
  ecpm: number;
  cliques: number;
  resultados: number;
  impressoes: number;
  viewability: number;
  eficienciaTrafico: number;
  lucro: number;
  roi: number;
}

interface ReportData {
  id: number;
  projeto: {
    avatar?: string;
    nome: string;
    url: string;
  };
  gestor: {
    avatar?: string;
    nome: string;
  };
  idPost: number;
  paisesCount: number;
  receita: number;
  investimento: number;
  cpc: number;
  cpr: number;
  ctr: number;
  ecpm: number;
  cliques: number;
  resultados: number;
  impressoes: number;
  viewability: number;
  eficienciaTrafico: number;
  lucro: number;
  roi: number;
  link: string;
  countries: CountryData[];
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
  const [refreshing, setRefreshing] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({
    from: new Date(2024, 11, 1),
    to: new Date(2024, 11, 15),
  });
  const [apiData, setApiData] = useState<CampaignMetric[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const loadingRef = useRef(false);

  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [sortColumn, setSortColumn] = useState<keyof ReportData>('roi');
  const [hideZeros, setHideZeros] = useState(false);
  const [selectedRow, setSelectedRow] = useState<ReportData | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<string>('');
  const [expandedMainRowId, setExpandedMainRowId] = useState<number | null>(
    null
  );
  const [expandedCountryId, setExpandedCountryId] = useState<string | null>(
    null
  );

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50);

  // Export columns configuration
  const exportColumns = [
    { key: 'id', label: 'ID' },
    { key: 'projeto.nome', label: 'Projeto', formatter: formatters.text },
    { key: 'gestor.nome', label: 'Gestor', formatter: formatters.text },
    { key: 'idPost', label: 'ID Post' },
    { key: 'paisesCount', label: 'Países' },
    { key: 'receita', label: 'Receita (R$)', formatter: formatters.currency },
    {
      key: 'investimento',
      label: 'Investimento (R$)',
      formatter: formatters.currency,
    },
    { key: 'cpc', label: 'CPC (R$)', formatter: formatters.currency },
    { key: 'cpr', label: 'CPR (R$)', formatter: formatters.currency },
    { key: 'ctr', label: 'CTR (%)', formatter: formatters.percentage },
    { key: 'ecpm', label: 'eCPM (R$)', formatter: formatters.currency },
    { key: 'cliques', label: 'Cliques', formatter: formatters.integer },
    { key: 'resultados', label: 'Resultados', formatter: formatters.integer },
    { key: 'impressoes', label: 'Impressões', formatter: formatters.integer },
    {
      key: 'viewability',
      label: 'Viewability (%)',
      formatter: formatters.percentage,
    },
    {
      key: 'eficienciaTrafico',
      label: 'Eficiência de Tráfego',
      formatter: formatters.number,
    },
    { key: 'lucro', label: 'Lucro (R$)', formatter: formatters.currency },
    { key: 'roi', label: 'ROI (%)', formatter: formatters.percentage },
    { key: 'link', label: 'Link', formatter: formatters.text },
  ];

  // Country flags for mock data
  const countryFlags: Record<string, string> = {
    Brasil: '🇧🇷',
    Argentina: '🇦🇷',
    México: '🇲🇽',
    'Estados Unidos': '🇺🇸',
    Canadá: '🇨🇦',
    Espanha: '🇪🇸',
    Portugal: '🇵🇹',
    França: '🇫🇷',
    Alemanha: '🇩🇪',
    Itália: '🇮🇹',
    'Reino Unido': '🇬🇧',
    Japão: '🇯🇵',
    China: '🇨🇳',
    Índia: '🇮🇳',
    Austrália: '🇦🇺',
  };

  // Generate mock country data
  const generateMockCountryData = (
    baseData: Partial<ReportData>,
    countryCount: number
  ): CountryData[] => {
    const countries = [
      'Brasil',
      'Argentina',
      'México',
      'Estados Unidos',
      'Canadá',
      'Espanha',
      'Portugal',
      'França',
      'Alemanha',
      'Itália',
      'Reino Unido',
      'Japão',
      'China',
      'Índia',
      'Austrália',
    ];
    const result: CountryData[] = [];

    // Use a subset of countries based on the countryCount
    const selectedCountries = countries.slice(0, countryCount);

    for (const country of selectedCountries) {
      // Create variation for each country (70-130% of base values)
      const variation = 0.7 + Math.random() * 0.6;

      result.push({
        id: `${baseData.id}-${country.toLowerCase().replace(/\s+/g, '-')}`,
        name: country,
        flag: countryFlags[country] || '🌎',
        receita: Math.round(
          ((baseData.receita || 0) * variation) / countryCount
        ),
        investimento: Math.round(
          ((baseData.investimento || 0) * variation) / countryCount
        ),
        cpc: Number(((baseData.cpc || 0) * variation).toFixed(2)),
        cpr: Number(((baseData.cpr || 0) * variation).toFixed(2)),
        ctr: Number(((baseData.ctr || 0) * variation).toFixed(2)),
        ecpm: Number(((baseData.ecpm || 0) * variation).toFixed(2)),
        cliques: Math.round(
          ((baseData.cliques || 0) * variation) / countryCount
        ),
        resultados: Math.round(
          ((baseData.resultados || 0) * variation) / countryCount
        ),
        impressoes: Math.round(
          ((baseData.impressoes || 0) * variation) / countryCount
        ),
        viewability: Number(
          ((baseData.viewability || 0) * variation).toFixed(1)
        ),
        eficienciaTrafico: Number(
          ((baseData.eficienciaTrafico || 0) * variation).toFixed(1)
        ),
        lucro: Math.round(((baseData.lucro || 0) * variation) / countryCount),
        roi: Number(((baseData.roi || 0) * variation).toFixed(1)),
      });
    }

    return result;
  };

  // Generate more mock data to demonstrate pagination
  const generateMockData = (): ReportData[] => {
    const baseData: ReportData[] = [
      {
        id: 1,
        projeto: {
          avatar:
            'https://images.pexels.com/photos/5632402/pexels-photo-5632402.jpeg?auto=compress&cs=tinysrgb&w=100',
          nome: 'Campanha Black Friday',
          url: 'https://blackfriday.exemplo.com',
        },
        gestor: {
          avatar: '',
          nome: 'Ana Silva',
        },
        idPost: 10001,
        paisesCount: 2,
        receita: 125000,
        investimento: 45000,
        cpc: 2.35,
        cpr: 12.5,
        ctr: 3.45,
        ecpm: 15.3,
        cliques: 19150,
        resultados: 3600,
        impressoes: 555000,
        viewability: 85.2,
        eficienciaTrafico: 4.2,
        lucro: 80000,
        roi: 177.8,
        link: 'https://example.com/campaign1',
        countries: [],
      },
      {
        id: 2,
        projeto: {
          avatar:
            'https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg?auto=compress&cs=tinysrgb&w=100',
          nome: 'Campanha Natal',
          url: 'https://natal.exemplo.com',
        },
        gestor: {
          avatar: '',
          nome: 'Pedro Almeida',
        },
        idPost: 10002,
        paisesCount: 1,
        receita: 89000,
        investimento: 32000,
        cpc: 1.85,
        cpr: 8.9,
        ctr: 4.12,
        ecpm: 12.8,
        cliques: 17300,
        resultados: 3600,
        impressoes: 420000,
        viewability: 78.5,
        eficienciaTrafico: 3.8,
        lucro: 57000,
        roi: 178.1,
        link: 'https://example.com/campaign2',
        countries: [],
      },
      {
        id: 3,
        projeto: {
          avatar:
            'https://images.pexels.com/photos/356056/pexels-photo-356056.jpeg?auto=compress&cs=tinysrgb&w=100',
          nome: 'Tech Gadgets',
          url: 'https://techgadgets.exemplo.com',
        },
        gestor: {
          avatar: '',
          nome: 'Juliana Mendes',
        },
        idPost: 10003,
        paisesCount: 2,
        receita: 156000,
        investimento: 68000,
        cpc: 3.75,
        cpr: 18.75,
        ctr: 2.89,
        ecpm: 22.4,
        cliques: 18130,
        resultados: 3630,
        impressoes: 627000,
        viewability: 92.1,
        eficienciaTrafico: 4.7,
        lucro: 88000,
        roi: 129.4,
        link: 'https://example.com/campaign3',
        countries: [],
      },
      {
        id: 4,
        projeto: {
          avatar:
            'https://images.pexels.com/photos/416778/pexels-photo-416778.jpeg?auto=compress&cs=tinysrgb&w=100',
          nome: 'Fitness Equipment',
          url: 'https://fitness.exemplo.com',
        },
        gestor: {
          avatar: '',
          nome: 'Carlos Santos',
        },
        idPost: 10004,
        paisesCount: 2,
        receita: 67000,
        investimento: 28000,
        cpc: 2.2,
        cpr: 15.2,
        ctr: 3.78,
        ecpm: 18.9,
        cliques: 12730,
        resultados: 1840,
        impressoes: 337000,
        viewability: 81.7,
        eficienciaTrafico: 3.5,
        lucro: 39000,
        roi: 139.3,
        link: 'https://example.com/campaign4',
        countries: [],
      },
      {
        id: 5,
        projeto: {
          avatar:
            'https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg?auto=compress&cs=tinysrgb&w=100',
          nome: 'Beauty Premium',
          url: 'https://beauty.exemplo.com',
        },
        gestor: {
          avatar: '',
          nome: 'Maria Oliveira',
        },
        idPost: 10005,
        paisesCount: 2,
        receita: 98000,
        investimento: 42000,
        cpc: 4.3,
        cpr: 22.3,
        ctr: 2.65,
        ecpm: 28.5,
        cliques: 9770,
        resultados: 1880,
        impressoes: 368000,
        viewability: 88.9,
        eficienciaTrafico: 4.1,
        lucro: 56000,
        roi: 133.3,
        link: 'https://example.com/campaign5',
        countries: [],
      },
      {
        id: 6,
        projeto: {
          avatar:
            'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=100',
          nome: 'Home Decor',
          url: 'https://homedecor.exemplo.com',
        },
        gestor: {
          avatar: '',
          nome: 'Rafael Lima',
        },
        idPost: 10006,
        paisesCount: 2,
        receita: 0,
        investimento: 15000,
        cpc: 0,
        cpr: 0,
        ctr: 0,
        ecpm: 0,
        cliques: 0,
        resultados: 0,
        impressoes: 0,
        viewability: 0,
        eficienciaTrafico: 0,
        lucro: -15000,
        roi: -100,
        link: 'https://example.com/campaign6',
        countries: [],
      },
    ];

    // Add countries to base data
    baseData[0].countries = generateMockCountryData(baseData[0], 4);
    baseData[1].countries = generateMockCountryData(baseData[1], 3);
    baseData[2].countries = generateMockCountryData(baseData[2], 5);
    baseData[3].countries = generateMockCountryData(baseData[3], 2);
    baseData[4].countries = generateMockCountryData(baseData[4], 3);
    baseData[5].countries = generateMockCountryData(baseData[5], 0); // No countries for this one

    // Generate additional data to reach 4350 items (87 pages of 50 items)
    const extendedData: ReportData[] = [];
    const gestores = [
      'Ana Silva',
      'Pedro Almeida',
      'Juliana Mendes',
      'Carlos Santos',
      'Maria Oliveira',
      'Rafael Lima',
      'Fernanda Costa',
      'Bruno Martins',
      'Carla Rodrigues',
      'Leonardo Campos',
    ];
    const projetos = [
      'Black Friday',
      'Natal',
      'Tech Gadgets',
      'Fitness Equipment',
      'Beauty Premium',
      'Home Decor',
      'Fashion Week',
      'Summer Sale',
      'Back to School',
      "Valentine's Day",
      "Mother's Day",
      "Father's Day",
      'Halloween',
      'Cyber Monday',
      'Spring Collection',
      'Winter Sale',
      'New Year',
      'Easter Campaign',
      'Sports Equipment',
      'Gaming Gear',
      'Kitchen Appliances',
      'Travel Deals',
      'Pet Products',
      'Books & Education',
    ];

    // Generate extended data with countries
    for (let i = 0; i < 4350; i++) {
      const baseItem = baseData[i % baseData.length];
      const variation = Math.random() * 0.5 + 0.75; // 75% to 125% variation
      const countryCount = Math.floor(Math.random() * 5) + 1; // 1 to 5 countries

      // Skip generating countries for items with zero or negative values
      const shouldHaveCountries = baseItem.receita > 0 && baseItem.lucro > 0;

      const newItem: ReportData = {
        ...baseItem,
        id: i + 1,
        countries: [],
        projeto: {
          ...baseItem.projeto,
          nome: `${projetos[i % projetos.length]} ${
            Math.floor(i / projetos.length) + 1
          }`,
        },
        gestor: {
          ...baseItem.gestor,
          nome: gestores[i % gestores.length],
        },
        idPost: 10001 + i,
        paisesCount: Math.floor(Math.random() * 5) + 1,
        receita: Math.floor(baseItem.receita * variation),
        investimento: Math.floor(baseItem.investimento * variation),
        cpc: Number((baseItem.cpc * variation).toFixed(2)),
        cpr: Number((baseItem.cpr * variation).toFixed(2)),
        ctr: Number((baseItem.ctr * variation).toFixed(2)),
        ecpm: Number((baseItem.ecpm * variation).toFixed(2)),
        cliques: Math.floor(baseItem.cliques * variation),
        resultados: Math.floor(baseItem.resultados * variation),
        impressoes: Math.floor(baseItem.impressoes * variation),
        viewability: Number((baseItem.viewability * variation).toFixed(1)),
        eficienciaTrafico: Number(
          (baseItem.eficienciaTrafico * variation).toFixed(1)
        ),
        lucro: Math.floor(baseItem.lucro * variation),
        roi: Number((baseItem.roi * variation).toFixed(1)),
        link: `https://example.com/campaign${i + 1}`,
      };

      // Add countries data if appropriate
      if (shouldHaveCountries) {
        newItem.countries = generateMockCountryData(newItem, countryCount);
      }

      extendedData.push(newItem);
    }

    return extendedData;
  };

  // Load data from API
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

      const data = await apiService.getCampaignMetrics();

      setApiData(data);
      setDataLoaded(true);
    } catch (err) {
      console.error('Error loading campaign data:', err);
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
      loadCampaignData();
    }
  }, [isAuthenticated, dataLoaded]);

  // Handle refresh button click
  const handleRefresh = () => {
    loadCampaignData(true);
  };

  // Handle export button click
  const handleExport = () => {
    // Export filtered data (what user sees in the table)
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
      projeto: {
        avatar: `https://images.pexels.com/photos/${
          5632402 + index
        }/pexels-photo-${5632402 + index}.jpeg?auto=compress&cs=tinysrgb&w=100`,
        nome: campaign.project || 'Projeto sem nome',
        url: `https://example.com/campaign${campaign.id}`,
      },
      gestor: {
        avatar: '',
        nome: campaign.manager || 'Gestor não definido',
      },
      idPost:
        typeof campaign.idPost === 'string'
          ? parseInt(campaign.idPost) || 0
          : campaign.idPost || 0,
      paisesCount: 0, // Always 0 as requested
      receita: campaign.revenue || 0,
      investimento: campaign.investment || 0,
      cpc: campaign.cpc || 0,
      cpr: campaign.cpr || 0,
      ctr: campaign.ctr || 0,
      ecpm: campaign.ecpm || 0,
      cliques: campaign.clicks || 0,
      resultados: campaign.resultCampaign || 0,
      impressoes: campaign.impressions || 0,
      viewability: campaign.viewability || 0,
      eficienciaTrafico: campaign.efficient_traffic || 0,
      lucro: campaign.profit || 0,
      roi: campaign.roi || 0,
      link: `https://example.com/campaign${campaign.id}`,
      countries: [], // Empty countries array as requested
    }));
  };

  const reportData = convertApiDataToReportData(apiData);

  // Get unique projects from API data
  const uniqueProjects = Array.from(
    new Set(apiData.map((campaign) => campaign.project).filter(Boolean))
  ).sort();

  const generateChartData = (
    metric: string,
    value: number,
    countryName?: string
  ): ChartData[] => {
    const data: ChartData[] = [];
    const baseValue = value;

    for (let i = 0; i < 15; i++) {
      const variation = (Math.random() - 0.5) * 0.4;
      const dayValue = baseValue * (1 + variation);

      data.push({
        date: format(addDays(dateRange.from || new Date(), i), 'dd/MM', {
          locale: ptBR,
        }),
        value: Math.max(0, dayValue),
        label: countryName ? `${metric} (${countryName})` : metric,
      });
    }

    return data;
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

      const receita = (selectedRow.receita * (1 + variation)) / 15;
      const investimento = (selectedRow.investimento * (1 + variation)) / 15;
      const lucro = receita - investimento;
      const roi = investimento > 0 ? (lucro / investimento) * 100 : 0;
      const cpr = selectedRow.cpr * (1 + variation * 0.5);
      const ecpm = selectedRow.ecpm * (1 + variation * 0.5);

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
    if (hideZeros && (item.receita === 0 || item.lucro <= 0)) return false;
    if (
      projectFilter !== 'all' &&
      !item.projeto.nome.toLowerCase().includes(projectFilter.toLowerCase())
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
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = sortedData.slice(startIndex, endIndex);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [projectFilter, typeFilter, hideZeros, sortOrder]);

  const handleMainRowClick = (row: ReportData) => {
    if (expandedMainRowId === row.id) {
      // If already expanded, collapse it
      setExpandedMainRowId(null);
      setExpandedCountryId(null);
    } else {
      // If not expanded, expand it
      setExpandedMainRowId(row.id);
      setExpandedCountryId(null);
    }
  };

  const handleCountryRowClick = (
    row: ReportData,
    countryId: string,
    metric: string
  ) => {
    if (expandedCountryId === countryId) {
      // If already expanded, collapse it
      setExpandedCountryId(null);
      setSelectedMetric('');
    } else {
      // If not expanded, expand it and set the selected metric
      setExpandedCountryId(countryId);
      setSelectedRow(row);
      setSelectedMetric(metric);
    }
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
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.payload.label}:{' '}
              {selectedMetric.includes('receita') ||
              selectedMetric.includes('investimento') ||
              selectedMetric.includes('lucro')
                ? formatCurrency(entry.value)
                : selectedMetric.includes('cpc') ||
                  selectedMetric.includes('cpr') ||
                  selectedMetric.includes('ecpm')
                ? `R$ ${entry.value.toFixed(2)}`
                : selectedMetric.includes('ctr') ||
                  selectedMetric.includes('viewability') ||
                  selectedMetric.includes('roi')
                ? `${entry.value.toFixed(2)}%`
                : formatNumber(entry.value)}
            </p>
          ))}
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
      <div className="flex items-center justify-between space-x-2 py-4">
        <div className="text-sm text-muted-foreground">
          Mostrando {itemsPerPage} resultados. Página atual {currentPage} de{' '}
          {totalPages}
        </div>

        <div className="flex items-center space-x-2">
          {/* First Page */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>

          {/* Previous Page */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage - 1)}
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
                    onClick={() => setCurrentPage(page as number)}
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
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          {/* Last Page */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(totalPages)}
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

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-muted-foreground">
            Análise detalhada de performance e resultados
          </p>
        </div>
        <div className="flex items-center space-x-4">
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
          <div className="flex items-center space-x-2">
            {/* USD Rate */}
            <div className="flex items-center space-x-2 px-3 py-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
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
            <div className="flex items-center space-x-2 px-3 py-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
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
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {/* Date Range */}
              <div className="space-y-2">
                <Label>Período</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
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
                        setDateRange(
                          range || { from: undefined, to: undefined }
                        )
                      }
                      numberOfMonths={2}
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Project Filter */}
              <div className="space-y-2">
                <Label>Projeto</Label>
                <Select value={projectFilter} onValueChange={setProjectFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos os projetos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os projetos</SelectItem>
                    {uniqueProjects.map((project) => (
                      <SelectItem key={project} value={project.toLowerCase()}>
                        {project}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Type Filter */}
              <div className="space-y-2">
                <Label>Tipo</Label>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos os tipos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os tipos</SelectItem>
                    <SelectItem value="conversion">Conversão</SelectItem>
                    <SelectItem value="traffic">Tráfego</SelectItem>
                    <SelectItem value="awareness">Awareness</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Hide Zeros Switch */}
            <div className="flex items-center space-x-2">
              <Switch
                id="hide-zeros"
                checked={hideZeros}
                onCheckedChange={setHideZeros}
              />
              <Label htmlFor="hide-zeros">Ocultar zerados</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card>
        <CardHeader>
          <CardTitle>Relatório de Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('id')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>ID</span>
                      {getSortIcon('id')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('projeto')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Projeto</span>
                      {getSortIcon('projeto')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('gestor')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Gestor</span>
                      {getSortIcon('gestor')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('idPost')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>ID Post</span>
                      {getSortIcon('idPost')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('paisesCount')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Países</span>
                      {getSortIcon('paisesCount')}
                    </div>
                  </TableHead>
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
                    onClick={() => handleSort('cpc')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>CPC</span>
                      {getSortIcon('cpc')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('cpr')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>CPR</span>
                      {getSortIcon('cpr')}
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
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('cliques')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Cliques</span>
                      {getSortIcon('cliques')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('resultados')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Resultados</span>
                      {getSortIcon('resultados')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('impressoes')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Impressões</span>
                      {getSortIcon('impressoes')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('viewability')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Viewability</span>
                      {getSortIcon('viewability')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('eficienciaTrafico')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Eficiência de Tráfego</span>
                      {getSortIcon('eficienciaTrafico')}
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
                    onClick={() => handleSort('roi')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>ROI</span>
                      {getSortIcon('roi')}
                    </div>
                  </TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentData.map((row) => (
                  <>
                    <TableRow
                      key={row.id}
                      className={cn(
                        'hover:bg-muted/50 cursor-pointer transition-colors border-b',
                        expandedMainRowId === row.id && 'bg-muted/30'
                      )}
                      onClick={() => handleMainRowClick(row)}
                    >
                      <TableCell className="font-medium">{row.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage
                              src={row.projeto.avatar}
                              alt={row.projeto.nome}
                            />
                            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                              {getInitials(row.projeto.nome)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-sm truncate">
                              {row.projeto.nome}
                            </p>
                            <a
                              href={row.projeto.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-600 hover:text-blue-800 truncate block"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {row.projeto.url}
                            </a>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage
                              src={row.gestor.avatar}
                              alt={row.gestor.nome}
                            />
                            <AvatarFallback className="bg-muted text-xs">
                              {getInitials(row.gestor.nome)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium">
                            {row.gestor.nome}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm font-medium">
                        {row.idPost}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Globe className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">
                            {row.countries.length || row.paisesCount}
                          </span>
                          {row.countries.length > 0 && (
                            <span className="text-xs text-muted-foreground">
                              {expandedMainRowId === row.id ? (
                                <ChevronUp className="w-3 h-3" />
                              ) : (
                                <ChevronDown className="w-3 h-3" />
                              )}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell
                        className={`font-medium ${getValueColor(row.receita)}`}
                      >
                        {formatCurrency(row.receita)}
                      </TableCell>
                      <TableCell
                        className={`font-medium ${getValueColor(
                          row.investimento,
                          false
                        )}`}
                      >
                        {formatCurrency(row.investimento)}
                      </TableCell>
                      <TableCell className={`${getValueColor(row.cpc, false)}`}>
                        R$ {row.cpc.toFixed(2)}
                      </TableCell>
                      <TableCell className={`${getValueColor(row.cpr, false)}`}>
                        R$ {row.cpr.toFixed(2)}
                      </TableCell>
                      <TableCell className={`${getValueColor(row.ctr)}`}>
                        {formatPercentage(row.ctr)}
                      </TableCell>
                      <TableCell className={`${getValueColor(row.ecpm)}`}>
                        R$ {row.ecpm.toFixed(2)}
                      </TableCell>
                      <TableCell className={`${getValueColor(row.cliques)}`}>
                        {formatNumber(row.cliques)}
                      </TableCell>
                      <TableCell className={`${getValueColor(row.resultados)}`}>
                        {formatNumber(row.resultados)}
                      </TableCell>
                      <TableCell className={`${getValueColor(row.impressoes)}`}>
                        {formatNumber(row.impressoes)}
                      </TableCell>
                      <TableCell
                        className={`${getValueColor(row.viewability)}`}
                      >
                        {formatPercentage(row.viewability)}
                      </TableCell>
                      <TableCell>
                        {renderEfficiencyRating(row.eficienciaTrafico)}
                      </TableCell>
                      <TableCell
                        className={`font-medium ${getValueColor(row.lucro)}`}
                      >
                        {formatCurrency(row.lucro)}
                      </TableCell>
                      <TableCell
                        className={`font-medium ${getValueColor(row.roi)}`}
                      >
                        {formatPercentage(row.roi)}
                      </TableCell>
                      <TableCell>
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
                      </TableCell>
                    </TableRow>

                    {/* Country Rows - Only shown when main row is expanded */}
                    {expandedMainRowId === row.id &&
                      row.countries.map((country) => (
                        <TableRow
                          key={`${row.id}-${country.id}`}
                          className={cn(
                            'hover:bg-muted/50 cursor-pointer transition-colors',
                            expandedCountryId === country.id && 'bg-muted/20'
                          )}
                          onClick={() =>
                            handleCountryRowClick(row, country.id, 'receita')
                          }
                        >
                          <TableCell className="pl-8 font-medium">
                            <div className="flex items-center space-x-2">
                              <span className="text-lg">{country.flag}</span>
                              <span>{country.name}</span>
                              {expandedCountryId === country.id ? (
                                <ChevronUp className="w-3 h-3" />
                              ) : (
                                <ChevronDown className="w-3 h-3" />
                              )}
                            </div>
                          </TableCell>
                          <TableCell></TableCell>
                          <TableCell></TableCell>
                          <TableCell></TableCell>
                          <TableCell></TableCell>
                          <TableCell
                            className={`font-medium ${getValueColor(
                              country.receita
                            )}`}
                          >
                            {formatCurrency(country.receita)}
                          </TableCell>
                          <TableCell
                            className={`font-medium ${getValueColor(
                              country.investimento,
                              false
                            )}`}
                          >
                            {formatCurrency(country.investimento)}
                          </TableCell>
                          <TableCell
                            className={`${getValueColor(country.cpc, false)}`}
                          >
                            R$ {country.cpc.toFixed(2)}
                          </TableCell>
                          <TableCell
                            className={`${getValueColor(country.cpr, false)}`}
                          >
                            R$ {country.cpr.toFixed(2)}
                          </TableCell>
                          <TableCell
                            className={`${getValueColor(country.ctr)}`}
                          >
                            {formatPercentage(country.ctr)}
                          </TableCell>
                          <TableCell
                            className={`${getValueColor(country.ecpm)}`}
                          >
                            R$ {country.ecpm.toFixed(2)}
                          </TableCell>
                          <TableCell
                            className={`${getValueColor(country.cliques)}`}
                          >
                            {formatNumber(country.cliques)}
                          </TableCell>
                          <TableCell
                            className={`${getValueColor(country.resultados)}`}
                          >
                            {formatNumber(country.resultados)}
                          </TableCell>
                          <TableCell
                            className={`${getValueColor(country.impressoes)}`}
                          >
                            {formatNumber(country.impressoes)}
                          </TableCell>
                          <TableCell
                            className={`${getValueColor(country.viewability)}`}
                          >
                            {formatPercentage(country.viewability)}
                          </TableCell>
                          <TableCell>
                            {renderEfficiencyRating(country.eficienciaTrafico)}
                          </TableCell>
                          <TableCell
                            className={`font-medium ${getValueColor(
                              country.lucro
                            )}`}
                          >
                            {formatCurrency(country.lucro)}
                          </TableCell>
                          <TableCell
                            className={`font-medium ${getValueColor(
                              country.roi
                            )}`}
                          >
                            {formatPercentage(country.roi)}
                          </TableCell>
                          <TableCell></TableCell>
                        </TableRow>
                      ))}

                    {/* Expandable Chart Row for Country */}
                    {expandedMainRowId === row.id &&
                      expandedCountryId &&
                      selectedRow &&
                      selectedMetric && (
                        <TableRow>
                          <TableCell colSpan={14} className="p-0">
                            <div className="border-t bg-muted/20 p-6">
                              <div className="flex items-center justify-between mb-4">
                                <h4 className="text-lg font-semibold">
                                  Performance de{' '}
                                  {selectedMetric.charAt(0).toUpperCase() +
                                    selectedMetric.slice(1)}{' '}
                                  - {selectedRow.projeto.nome} (
                                  {
                                    row.countries.find(
                                      (c) => c.id === expandedCountryId
                                    )?.name
                                  }
                                  )
                                </h4>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setExpandedCountryId(null)}
                                >
                                  <ChevronUp className="w-4 h-4" />
                                </Button>
                              </div>

                              {/* Chart */}
                              <ResponsiveContainer width="100%" height={300}>
                                <AreaChart
                                  data={generateChartData(
                                    selectedMetric,
                                    row.countries.find(
                                      (c) => c.id === expandedCountryId
                                    )?.[
                                      selectedMetric as keyof CountryData
                                    ] as number,
                                    row.countries.find(
                                      (c) => c.id === expandedCountryId
                                    )?.name
                                  )}
                                >
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 12 }}
                                  />
                                  <YAxis tick={{ fontSize: 12 }} />
                                  <Tooltip content={<CustomTooltip />} />
                                  <Legend />
                                  <Area
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#3b82f6"
                                    fill="#3b82f6"
                                    fillOpacity={0.6}
                                    name={
                                      selectedMetric.charAt(0).toUpperCase() +
                                      selectedMetric.slice(1)
                                    }
                                  />
                                </AreaChart>
                              </ResponsiveContainer>

                              {/* Detailed Table */}
                              <div className="mt-6">
                                <div className="w-full overflow-x-auto">
                                  <Table>
                                    <TableHeader>
                                      <TableRow className="bg-muted/50">
                                        <TableHead className="text-center font-semibold">
                                          Data
                                        </TableHead>
                                        {generateDetailedTableData(
                                          row.countries.find(
                                            (c) => c.id === expandedCountryId
                                          ) || selectedRow
                                        ).length > 0 && (
                                          <>
                                            <TableHead className="text-center font-semibold bg-blue-50 dark:bg-blue-900/20">
                                              ROI
                                            </TableHead>
                                            <TableHead className="text-center font-semibold">
                                              Receita
                                            </TableHead>
                                            <TableHead className="text-center font-semibold">
                                              Investimento
                                            </TableHead>
                                            <TableHead className="text-center font-semibold">
                                              Lucro
                                            </TableHead>
                                            <TableHead className="text-center font-semibold">
                                              CPR
                                            </TableHead>
                                            <TableHead className="text-center font-semibold">
                                              eCPM
                                            </TableHead>
                                          </>
                                        )}
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {generateDetailedTableData(
                                        row.countries.find(
                                          (c) => c.id === expandedCountryId
                                        ) || selectedRow
                                      ).map((data, index) => (
                                        <TableRow
                                          key={index}
                                          className="hover:bg-muted/30"
                                        >
                                          <TableCell className="text-center font-medium bg-gray-50 dark:bg-gray-800/50">
                                            {data.date}
                                          </TableCell>
                                          <TableCell
                                            className={`text-center font-bold ${
                                              data.roi > 50
                                                ? 'text-blue-600'
                                                : data.roi > 30
                                                ? 'text-orange-600'
                                                : data.roi > 20
                                                ? 'text-red-600'
                                                : 'text-gray-600'
                                            } bg-blue-50 dark:bg-blue-900/20`}
                                          >
                                            {data.roi.toFixed(2)}%
                                          </TableCell>
                                          <TableCell className="text-center text-green-600 font-medium">
                                            {formatCurrency(data.receita)}
                                          </TableCell>
                                          <TableCell className="text-center text-blue-600 font-medium">
                                            {formatCurrency(data.investimento)}
                                          </TableCell>
                                          <TableCell className="text-center text-green-600 font-medium">
                                            {formatCurrency(data.lucro)}
                                          </TableCell>
                                          <TableCell className="text-center text-orange-600 font-medium">
                                            $ {data.cpr.toFixed(2)}
                                          </TableCell>
                                          <TableCell className="text-center text-purple-600 font-medium">
                                            $ {data.ecpm.toFixed(2)}
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                  </>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {renderPagination()}
        </CardContent>
      </Card>
    </div>
  );
}
