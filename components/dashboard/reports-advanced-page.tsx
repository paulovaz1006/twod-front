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
import { format, addDays } from 'date-fns';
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
}

interface Site {
  id: string,
  user_id: string,
  site: string,
  in_active_view: boolean,
  created_at: string,
  updated_at: string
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
  const [postIdSelected, setPostIdSelected] = useState("");

  const [expandedRowId, setExpandedRowId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  // const [currentPage, setCurrentPage] = useState(1);
const itemsPerPage = 10;
  const [dateRange, setDateRange] = useState<DateRange>({
    from: new Date(2024, 11, 1),
    to: new Date(2024, 11, 15),
  });
  const [apiData, setApiData] = useState<CampaignMetric[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const loadingRef = useRef(false);
  const [siteSelected, setSiteSelected] = useState("");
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

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  // const [itemsPerPage] = useState(1000);
  const [activeViewSites, setActiveViewSites] = useState<Site[]>([]);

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

  const handleSelectSite = (newSite: string) => {
    setSiteSelected(() => newSite);
    setCurrentPage(1); 
    setDataLoaded(false); 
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
      console.log("dateRange: ", dateRange)
      if (siteSelected.trim() !== "") {
        console.log(dateRange, postIdSelected)
        const data = await apiService.getCampaignMetrics(siteSelected);
        setApiData(data);
      }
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

  useEffect(() => {
  if (siteSelected !== "") {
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
    console.log(apiData)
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
      countries: campaign.countries, // Empty countries array as requested
    }));
  };

  const reportData = convertApiDataToReportData(apiData);

  // Get unique projects from API data
  const uniqueProjects = Array.from(
    new Set(apiData.map((campaign) => campaign.url).filter(Boolean))
  ).sort();

  const mockCountries = [
  { id: 1, name: "Brasil", value: 1200 },
  { id: 2, name: "México", value: 850 },
  { id: 3, name: "Argentina", value: 420 },
];

  const handleMainRowClick = (rowId: number) => {
    setExpandedRowId(prev => (prev === rowId ? null : rowId));
  }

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
    "01/01",
    "02/01",
    "03/01",
    "04/01",
    "05/01",
    "06/01",
    "07/01",
    "08/01",
    "09/01",
    "10/01",
    "11/01",
    "12/01",
    "13/01",
    "14/01",
    "15/01",
  ];

  return mockDates.map((date, index) => ({
    date,
    value: 10 + index * 5, // crescimento previsível
    label: countryName ? `${metric} (${countryName})` : "Brazil",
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
    if (hideZeros && (item.totalRevenue === 0 || item.totalInvestment <= 0)) return false;
    if (
      projectFilter !== 'all' &&
      !item.segment.toLowerCase().includes(projectFilter.toLowerCase())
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

  const totalPages = Math.ceil(apiData.length / itemsPerPage);
const currentData = apiData.slice(
  (currentPage - 1) * itemsPerPage,
  currentPage * itemsPerPage
);
  const { hasPermission } = usePermissions();
 const isAdmin = hasPermission("dashboard", "create", "admin");
  const fetchListSitesActiveView = async () => {
    let response = await apiService.getListSitesForUser() as Site[];

    if (isAdmin) {
response = await apiService.getListSitesActiveView() as Site[];
    } else {
response = await apiService.getListSitesForUser() as Site[];
    }

    setActiveViewSites(response)
  }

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
    console.log("Selected account ID:", id);
    loadCampaignData(true)
    
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campanhas</h1>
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
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 items-end">
              <div className="space-y-2">
                <Label>Projeto</Label>
                 <Select onValueChange={(v) => handleSelectSite(v)}>
                    <SelectTrigger className="w-[220px]">
                      <SelectValue placeholder="Selecione um site" />
                    </SelectTrigger>
                    <SelectContent>
                      {activeViewSites.map((s) => (
                        <SelectItem key={s.id} value={s.site}>{s.site}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
              </div>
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
                      onSelect={(range) => {
                        const safeRange = range ?? { from: undefined, to: undefined }
                        console.log("to: ",range?.to, "from: ", range?.from)
                        setDateRange(() => safeRange)
                      }}
                      numberOfMonths={2}
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* <div className="space-y-2">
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
              </div> */}
               <div className="space-y-2">
                <Label>PostId</Label>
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
               <div className="space-y-2">
              <button
              onClick={() => handleFilterCampaigns()}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
              >
                Filtrar
              </button>
              </div>
            </div>

            {/* Hide Zeros Switch */}
            {/* <div className="flex items-center space-x-2">
              <Switch
                id="hide-zeros"
                checked={hideZeros}
                onCheckedChange={setHideZeros}
              />
              <Label htmlFor="hide-zeros">Ocultar zerados</Label>
            </div> */}
          </div>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card>
        <CardHeader>
          <CardTitle>Relatório de Performance</CardTitle>
        </CardHeader>
        <CardContent>
        <div className="w-full overflow-x-auto scrollbar-thin scrollbar-thumb-gray-400" style={{maxWidth: '980px'}}>
            <div className="min-w-max">
              {apiData.length === 0 ? (
                <p>Selecione uma conta</p>
              ): (
              <>
              <Table>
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
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('url')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>URL</span>
                        {getSortIcon('url')}
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50"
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
                    <>
                      <TableRow
                        key={row.id}
                        className={cn(
                          "hover:bg-muted/50 cursor-pointer transition-colors border-b"
                        )}
                        onClick={() => handleMainRowClick(Number(row.id)
                        )}
                      >
                      <TableCell className="font-medium flex items-center gap-2">
                          {Number(expandedRowId) === Number(row.id) ? (
                          <ChevronUp className="w-4 h-4 text-gray-500" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-500" />
                        )}
                        <span>{row.id}</span>
                      </TableCell>
                      <TableCell className="font-medium"><a href={row.url} target='_blank'>{row.url}</a></TableCell>
                        <TableCell className="font-medium">{row.segment}</TableCell>
                        <TableCell className="font-mono text-sm font-medium">
                          {row.countries.length}
                        </TableCell>
                        <TableCell className={`${getValueColor(row.totalInvestment)}`}>
                          {formatCurrency(row.totalInvestment)}
                        </TableCell>                    
                        {/* <TableCell className={`${getValueColor(row.countries)}`}>
                          {formatNumber(row.impressoes)}
                        </TableCell> */}
                        <TableCell
                          className={`${getValueColor(row.totalInvestment)}`}
                        >
                          {formatCurrency(row.totalInvestment)}
                        </TableCell>
                        <TableCell>
                          {formatCurrency(row.cpc)}
                        </TableCell>
                        <TableCell>
                          {formatCurrency(row.ctr)}
                        </TableCell>
                        <TableCell>
                          {formatCurrency(row.ecpm)}
                        </TableCell>
                        {/* <TableCell>
                        {row.profit}
                        </TableCell>
                        <TableCell>
                        {row.roi}
                        </TableCell> */}
                        <TableCell>
                        {row.impressions}
                        </TableCell>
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
                      {Number(expandedRowId) === Number(row.id) && (
                        <TableRow>
                          <TableCell colSpan={14} className="p-0">
                            <div className="border-t bg-muted/20 p-6">
                              <div className="mt-6">
                                <div className="w-full overflow-x-auto">
                                  <Table>
                                    <TableHeader>
                                      <TableRow className="bg-muted/50">
                                        <TableHead className="text-center font-semibold">
                                          País
                                        </TableHead>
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
                                      {row.countries.map((data, index) => (
                                        <TableRow
                                          key={index}
                                          className="hover:bg-muted/30"
                                        >
                                          <TableCell className="text-center font-medium bg-gray-50 dark:bg-gray-800/50">
                                            {data.country}
                                          </TableCell>
                                          <TableCell className="text-center text-green-600 font-medium">
                                            {formatCurrency(data.revenue)}
                                          </TableCell>
                                          <TableCell className="text-center text-blue-600 font-medium">
                                            {formatCurrency(data.investment)}
                                          </TableCell>
                                          <TableCell className="text-center text-green-600 font-medium">
                                            {formatCurrency(data.cpc)}
                                          </TableCell>
                                          <TableCell className="text-center text-orange-600 font-medium">
                                            {formatCurrency(data.ctr)}
                                          </TableCell>
                                          <TableCell className="text-center text-orange-600 font-medium">
                                            {formatCurrency(data.ecpm)}
                                          </TableCell>
                                          <TableCell className="text-center text-purple-600 font-medium">
                                            {data.impressions}
                                          </TableCell>
                                           <TableCell
                                            className={`text-center font-bold ${
                                              data.profit > 50
                                                ? 'text-blue-600'
                                                : data.profit > 30
                                                ? 'text-orange-600'
                                                : data.profit > 20
                                                ? 'text-red-600'
                                                : 'text-gray-600'
                                            } bg-blue-50 dark:bg-blue-900/20`}
                                          >
                                            {data.profit.toFixed(2)}%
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
                                        </TableRow>
                                      ))}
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
                    </>
                  ))}
                </TableBody>
              </Table>
              </>
            )}
            </div>
          </div>
          {/* Pagination */}
          {renderPagination()}
        </CardContent>
      </Card>
    </div>
  );
}
