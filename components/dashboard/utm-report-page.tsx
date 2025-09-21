'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  Search,
  Filter,
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Hash,
  Facebook,
  Chrome,
  RotateCcw,
  FileText,
  Users,
  BarChart3,
  PieChart,
  TrendingUp,
  Settings,
  CheckCircle,
  Globe,
} from 'lucide-react';
import { format, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import { DateRange } from 'react-day-picker';

interface UTMReportPageProps {
  projectId: string;
  projectName: string;
  projectCover?: string;
  onBack: () => void;
}

interface UTMData {
  id: string;
  utm: string;
  country: string;
  account: string;
  niche: string;
  info: string;
  adSet: string;
  age: string;
  spent: number;
  cpr: number;
  revenue: number;
  ecpm: number;
  viewability: number;
  ctr: number;
  clicks: number;
  impressions: number;
  profit: number;
  roi: number;
  roiYesterday: number;
}

interface FilterState {
  idPost: string;
  utmCampaign: string;
  adAccount: string;
  niche: string;
  info: string;
  country: string;
  cprMin: string;
  cprMax: string;
  ecpmMin: string;
  ecpmMax: string;
  ctrMin: string;
  ctrMax: string;
  viewabilityMin: string;
  viewabilityMax: string;
  profitMin: string;
  profitMax: string;
  roiMin: string;
  roiMax: string;
  revenueMin: string;
  revenueMax: string;
  spentMin: string;
  spentMax: string;
}

export default function UTMReportPage({
  projectId,
  projectName,
  projectCover,
  onBack,
}: UTMReportPageProps) {
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [sortColumn, setSortColumn] = useState<string>('id');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [activeMenuItem, setActiveMenuItem] = useState('utm-campaign');
  const [dateRange, setDateRange] = useState<DateRange>({
    from: new Date(2024, 11, 1), // December 1, 2024
    to: new Date(2024, 11, 15), // December 15, 2024
  });

  const [filters, setFilters] = useState<FilterState>({
    idPost: '',
    utmCampaign: '',
    adAccount: '',
    niche: '',
    info: '',
    country: '',
    cprMin: '',
    cprMax: '',
    ecpmMin: '',
    ecpmMax: '',
    ctrMin: '',
    ctrMax: '',
    viewabilityMin: '',
    viewabilityMax: '',
    profitMin: '',
    profitMax: '',
    roiMin: '',
    roiMax: '',
    revenueMin: '',
    revenueMax: '',
    spentMin: '',
    spentMax: '',
  });

  // Mock UTM data
  const [utmData] = useState<UTMData[]>([
    {
      id: 'POST_001',
      utm: 'utm_campaign_blackfriday_2024',
      country: 'Brasil',
      account: 'Conta Principal BR',
      niche: 'E-commerce',
      info: 'Promoção Black Friday',
      adSet: 'Conjunto Conversão 18-35',
      age: '18-35',
      spent: 2500.0,
      cpr: 12.5,
      revenue: 8500.0,
      ecpm: 15.3,
      viewability: 85.2,
      ctr: 3.45,
      clicks: 680,
      impressions: 19700,
      profit: 6000.0,
      roi: 240.0,
      roiYesterday: 235.5,
    },
    {
      id: 'POST_002',
      utm: 'utm_campaign_natal_2024',
      country: 'Argentina',
      account: 'Conta LATAM',
      niche: 'Moda',
      info: 'Campanha Natal',
      adSet: 'Conjunto Interesse 25-45',
      age: '25-45',
      spent: 1800.0,
      cpr: 8.9,
      revenue: 5200.0,
      ecpm: 12.8,
      viewability: 78.5,
      ctr: 4.12,
      clicks: 520,
      impressions: 12600,
      profit: 3400.0,
      roi: 188.9,
      roiYesterday: 192.3,
    },
    {
      id: 'POST_003',
      utm: 'utm_campaign_tech_gadgets',
      country: 'Estados Unidos',
      account: 'Conta US Tech',
      niche: 'Tecnologia',
      info: 'Gadgets Inovadores',
      adSet: 'Conjunto Lookalike Tech',
      age: '22-50',
      spent: 3200.0,
      cpr: 18.75,
      revenue: 9800.0,
      ecpm: 22.4,
      viewability: 92.1,
      ctr: 2.89,
      clicks: 450,
      impressions: 15600,
      profit: 6600.0,
      roi: 206.3,
      roiYesterday: 201.8,
    },
    {
      id: 'POST_004',
      utm: 'utm_campaign_fitness_2024',
      country: 'México',
      account: 'Conta LATAM Fitness',
      niche: 'Fitness',
      info: 'Equipamentos Fitness',
      adSet: 'Conjunto Fitness Enthusiasts',
      age: '20-40',
      spent: 1500.0,
      cpr: 15.2,
      revenue: 4200.0,
      ecpm: 18.9,
      viewability: 81.7,
      ctr: 3.78,
      clicks: 380,
      impressions: 10050,
      profit: 2700.0,
      roi: 180.0,
      roiYesterday: 175.2,
    },
    {
      id: 'POST_005',
      utm: 'utm_campaign_beauty_premium',
      country: 'Canadá',
      account: 'Conta Beauty CA',
      niche: 'Beleza',
      info: 'Cosméticos Premium',
      adSet: 'Conjunto Beauty Premium',
      age: '25-55',
      spent: 2800.0,
      cpr: 22.3,
      revenue: 7500.0,
      ecpm: 28.5,
      viewability: 88.9,
      ctr: 2.65,
      clicks: 320,
      impressions: 12080,
      profit: 4700.0,
      roi: 167.9,
      roiYesterday: 170.1,
    },
    {
      id: 'POST_006',
      utm: 'utm_campaign_home_decor',
      country: 'Reino Unido',
      account: 'Conta EU Home',
      niche: 'Casa e Decoração',
      info: 'Decoração Moderna',
      adSet: 'Conjunto Home Lovers',
      age: '30-60',
      spent: 2100.0,
      cpr: 14.8,
      revenue: 6300.0,
      ecpm: 19.2,
      viewability: 83.4,
      ctr: 3.92,
      clicks: 470,
      impressions: 11990,
      profit: 4200.0,
      roi: 200.0,
      roiYesterday: 198.5,
    },
    {
      id: 'POST_007',
      utm: 'utm_campaign_automotive',
      country: 'Alemanha',
      account: 'Conta EU Auto',
      niche: 'Automotivo',
      info: 'Acessórios Automotivos',
      adSet: 'Conjunto Car Enthusiasts',
      age: '25-50',
      spent: 3500.0,
      cpr: 25.6,
      revenue: 10200.0,
      ecpm: 32.1,
      viewability: 90.5,
      ctr: 2.34,
      clicks: 290,
      impressions: 12400,
      profit: 6700.0,
      roi: 191.4,
      roiYesterday: 189.7,
    },
    {
      id: 'POST_008',
      utm: 'utm_campaign_food_delivery',
      country: 'França',
      account: 'Conta EU Food',
      niche: 'Alimentação',
      info: 'Delivery Gourmet',
      adSet: 'Conjunto Foodies',
      age: '18-45',
      spent: 1900.0,
      cpr: 11.4,
      revenue: 5800.0,
      ecpm: 16.7,
      viewability: 79.8,
      ctr: 4.25,
      clicks: 590,
      impressions: 13880,
      profit: 3900.0,
      roi: 205.3,
      roiYesterday: 208.1,
    },
  ]);

  const menuItems = [
    { id: 'projeto', label: 'Projeto', icon: FileText },
    { id: 'compliance', label: 'Compliance', icon: CheckCircle },
    { id: 'fechamento', label: 'Fechamento', icon: TrendingUp },
    {
      id: 'reports',
      label: 'Relatórios',
      icon: BarChart3,
      submenu: [
        { id: 'relatorio-diario', label: 'Relatório Diário' },
        { id: 'id-post-report', label: 'ID Post Report' },
        { id: 'uri-report', label: 'URI Report' },
        { id: 'utm-campaign', label: 'UTM Campaign' },
      ],
    },
    { id: 'team', label: 'Team', icon: Users },
  ];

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

  const filteredData = utmData.filter(
    (item) =>
      item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.utm.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort filtered data
  const sortedData = [...filteredData].sort((a, b) => {
    const aValue = a[sortColumn as keyof UTMData];
    const bValue = b[sortColumn as keyof UTMData];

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

  const resetFilters = () => {
    setFilters({
      idPost: '',
      utmCampaign: '',
      adAccount: '',
      niche: '',
      info: '',
      country: '',
      cprMin: '',
      cprMax: '',
      ecpmMin: '',
      ecpmMax: '',
      ctrMin: '',
      ctrMax: '',
      viewabilityMin: '',
      viewabilityMax: '',
      profitMin: '',
      profitMax: '',
      roiMin: '',
      roiMax: '',
      revenueMin: '',
      revenueMax: '',
      spentMin: '',
      spentMax: '',
    });
  };

  const applyFilters = () => {
    // Here you would apply the filters to the data
    setFilterModalOpen(false);
  };

  const generateDateRange = () => {
    if (!dateRange?.from || !dateRange?.to) return [];

    const dates = [];
    let currentDate = new Date(dateRange.from);
    const endDate = new Date(dateRange.to);

    while (currentDate <= endDate) {
      dates.push(new Date(currentDate));
      currentDate = addDays(currentDate, 1);
    }

    return dates;
  };

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <div className="h-10 w-10 bg-muted rounded loading-skeleton" />
          <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        </div>
        <div className="h-64 bg-muted rounded loading-skeleton" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <div className="flex items-center space-x-4">
            <Avatar className="h-16 w-16 ring-4 ring-primary/20">
              {projectCover ? (
                <img
                  src={projectCover}
                  alt={projectName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                  {projectName.charAt(0)}
                </AvatarFallback>
              )}
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {projectName}
              </h1>
              <p className="text-muted-foreground">
                Relatório UTM - Análise Detalhada
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Project Menu */}
      <Card>
        <CardContent className="p-4">
          <nav className="flex items-center justify-center space-x-1">
            {menuItems.map((item) => (
              <div key={item.id}>
                {item.submenu ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant={
                          activeMenuItem === item.id ||
                          item.submenu.some((sub) => sub.id === activeMenuItem)
                            ? 'default'
                            : 'ghost'
                        }
                        className="flex items-center space-x-2"
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.label}</span>
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="center">
                      {item.submenu.map((subItem) => (
                        <DropdownMenuItem
                          key={subItem.id}
                          onClick={() => setActiveMenuItem(subItem.id)}
                          className={
                            activeMenuItem === subItem.id
                              ? 'bg-primary text-primary-foreground'
                              : ''
                          }
                        >
                          {subItem.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button
                    variant={activeMenuItem === item.id ? 'default' : 'ghost'}
                    className="flex items-center space-x-2"
                    onClick={() => setActiveMenuItem(item.id)}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Button>
                )}
              </div>
            ))}
          </nav>
        </CardContent>
      </Card>

      {/* UTM Report Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5" />
            <span>UTM Report</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Pesquisar por ID Post ou UTM..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Dialog open={filterModalOpen} onOpenChange={setFilterModalOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Filter className="w-4 h-4 mr-2" />
                    Filtros
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Filtro Avançado</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="id-post">ID Post</Label>
                      <Input
                        id="id-post"
                        value={filters.idPost}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            idPost: e.target.value,
                          }))
                        }
                        placeholder="Ex: POST_001"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="utm-campaign">UTM Campaign</Label>
                      <Input
                        id="utm-campaign"
                        value={filters.utmCampaign}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            utmCampaign: e.target.value,
                          }))
                        }
                        placeholder="Ex: utm_campaign_blackfriday"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ad-account">Conta de Anúncio</Label>
                      <Input
                        id="ad-account"
                        value={filters.adAccount}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            adAccount: e.target.value,
                          }))
                        }
                        placeholder="Ex: Conta Principal BR"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="niche">Nicho</Label>
                      <Input
                        id="niche"
                        value={filters.niche}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            niche: e.target.value,
                          }))
                        }
                        placeholder="Ex: E-commerce"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="info">Informação</Label>
                      <Input
                        id="info"
                        value={filters.info}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            info: e.target.value,
                          }))
                        }
                        placeholder="Ex: Promoção Black Friday"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="country">País</Label>
                      <Input
                        id="country"
                        value={filters.country}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            country: e.target.value,
                          }))
                        }
                        placeholder="Ex: Brasil"
                      />
                    </div>

                    {/* Range Filters */}
                    <div className="space-y-2">
                      <Label>CPR (Min - Máx)</Label>
                      <div className="flex space-x-2">
                        <Input
                          value={filters.cprMin}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              cprMin: e.target.value,
                            }))
                          }
                          placeholder="Min"
                          type="number"
                        />
                        <Input
                          value={filters.cprMax}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              cprMax: e.target.value,
                            }))
                          }
                          placeholder="Máx"
                          type="number"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>eCPM (Min - Máx)</Label>
                      <div className="flex space-x-2">
                        <Input
                          value={filters.ecpmMin}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              ecpmMin: e.target.value,
                            }))
                          }
                          placeholder="Min"
                          type="number"
                        />
                        <Input
                          value={filters.ecpmMax}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              ecpmMax: e.target.value,
                            }))
                          }
                          placeholder="Máx"
                          type="number"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>CTR (Min - Máx)</Label>
                      <div className="flex space-x-2">
                        <Input
                          value={filters.ctrMin}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              ctrMin: e.target.value,
                            }))
                          }
                          placeholder="Min"
                          type="number"
                        />
                        <Input
                          value={filters.ctrMax}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              ctrMax: e.target.value,
                            }))
                          }
                          placeholder="Máx"
                          type="number"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Viewability (Min - Máx)</Label>
                      <div className="flex space-x-2">
                        <Input
                          value={filters.viewabilityMin}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              viewabilityMin: e.target.value,
                            }))
                          }
                          placeholder="Min"
                          type="number"
                        />
                        <Input
                          value={filters.viewabilityMax}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              viewabilityMax: e.target.value,
                            }))
                          }
                          placeholder="Máx"
                          type="number"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Lucro (Min - Máx)</Label>
                      <div className="flex space-x-2">
                        <Input
                          value={filters.profitMin}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              profitMin: e.target.value,
                            }))
                          }
                          placeholder="Min"
                          type="number"
                        />
                        <Input
                          value={filters.profitMax}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              profitMax: e.target.value,
                            }))
                          }
                          placeholder="Máx"
                          type="number"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>ROI (Min - Máx)</Label>
                      <div className="flex space-x-2">
                        <Input
                          value={filters.roiMin}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              roiMin: e.target.value,
                            }))
                          }
                          placeholder="Min"
                          type="number"
                        />
                        <Input
                          value={filters.roiMax}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              roiMax: e.target.value,
                            }))
                          }
                          placeholder="Máx"
                          type="number"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Receita (Min - Máx)</Label>
                      <div className="flex space-x-2">
                        <Input
                          value={filters.revenueMin}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              revenueMin: e.target.value,
                            }))
                          }
                          placeholder="Min"
                          type="number"
                        />
                        <Input
                          value={filters.revenueMax}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              revenueMax: e.target.value,
                            }))
                          }
                          placeholder="Máx"
                          type="number"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Gasto (Min - Máx)</Label>
                      <div className="flex space-x-2">
                        <Input
                          value={filters.spentMin}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              spentMin: e.target.value,
                            }))
                          }
                          placeholder="Min"
                          type="number"
                        />
                        <Input
                          value={filters.spentMax}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              spentMax: e.target.value,
                            }))
                          }
                          placeholder="Máx"
                          type="number"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button variant="outline" onClick={resetFilters}>
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Resetar
                    </Button>
                    <Button onClick={applyFilters}>
                      <Filter className="w-4 h-4 mr-2" />
                      Filtrar
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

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
                          {format(dateRange.from, 'dd/MM/yyyy', {
                            locale: ptBR,
                          })}{' '}
                          -{' '}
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
                <PopoverContent className="w-auto p-0" align="end">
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
            </div>
          </div>

          {/* Date Range Display */}
          {dateRange?.from && dateRange?.to && (
            <div className="p-4 bg-muted/30 rounded-lg">
              <h4 className="font-medium mb-2">Período Filtrado:</h4>
              <div className="flex flex-wrap gap-2">
                {generateDateRange().map((date, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {format(date, 'dd/MM/yyyy', { locale: ptBR })}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* UTM Data Table */}
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('id')}
                  >
                    <div className="flex items-center space-x-2">
                      <Hash className="w-4 h-4" />
                      <span>ID</span>
                      {getSortIcon('id')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('utm')}
                  >
                    <div className="flex items-center space-x-2">
                      <Facebook className="w-4 h-4" />
                      <span>UTM</span>
                      {getSortIcon('utm')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('country')}
                  >
                    <div className="flex items-center space-x-2">
                      <Facebook className="w-4 h-4" />
                      <span>País</span>
                      {getSortIcon('country')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('account')}
                  >
                    <div className="flex items-center space-x-2">
                      <Facebook className="w-4 h-4" />
                      <span>Conta</span>
                      {getSortIcon('account')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('niche')}
                  >
                    <div className="flex items-center space-x-2">
                      <Facebook className="w-4 h-4" />
                      <span>Nicho</span>
                      {getSortIcon('niche')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('info')}
                  >
                    <div className="flex items-center space-x-2">
                      <Facebook className="w-4 h-4" />
                      <span>Info</span>
                      {getSortIcon('info')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('adSet')}
                  >
                    <div className="flex items-center space-x-2">
                      <Facebook className="w-4 h-4" />
                      <span>Conjunto</span>
                      {getSortIcon('adSet')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('age')}
                  >
                    <div className="flex items-center space-x-2">
                      <Facebook className="w-4 h-4" />
                      <span>Idade</span>
                      {getSortIcon('age')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('spent')}
                  >
                    <div className="flex items-center space-x-2">
                      <Facebook className="w-4 h-4" />
                      <span>Gastos</span>
                      {getSortIcon('spent')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('cpr')}
                  >
                    <div className="flex items-center space-x-2">
                      <Facebook className="w-4 h-4" />
                      <span>CPR</span>
                      {getSortIcon('cpr')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('revenue')}
                  >
                    <div className="flex items-center space-x-2">
                      <Chrome className="w-4 h-4" />
                      <span>Receita</span>
                      {getSortIcon('revenue')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('ecpm')}
                  >
                    <div className="flex items-center space-x-2">
                      <Chrome className="w-4 h-4" />
                      <span>eCPM</span>
                      {getSortIcon('ecpm')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('viewability')}
                  >
                    <div className="flex items-center space-x-2">
                      <Chrome className="w-4 h-4" />
                      <span>Viewability</span>
                      {getSortIcon('viewability')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('ctr')}
                  >
                    <div className="flex items-center space-x-2">
                      <Chrome className="w-4 h-4" />
                      <span>CTR</span>
                      {getSortIcon('ctr')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('clicks')}
                  >
                    <div className="flex items-center space-x-2">
                      <Chrome className="w-4 h-4" />
                      <span>Cliques</span>
                      {getSortIcon('clicks')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('impressions')}
                  >
                    <div className="flex items-center space-x-2">
                      <Chrome className="w-4 h-4" />
                      <span>Imp</span>
                      {getSortIcon('impressions')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('profit')}
                  >
                    <div className="flex items-center space-x-2">
                      <Hash className="w-4 h-4" />
                      <span>Lucro</span>
                      {getSortIcon('profit')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('roi')}
                  >
                    <div className="flex items-center space-x-2">
                      <Hash className="w-4 h-4" />
                      <span>ROI</span>
                      {getSortIcon('roi')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('roiYesterday')}
                  >
                    <div className="flex items-center space-x-2">
                      <Hash className="w-4 h-4" />
                      <span>ROI Ontem</span>
                      {getSortIcon('roiYesterday')}
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedData.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.id}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {row.utm}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Globe className="w-4 h-4 text-muted-foreground" />
                        <span>{row.country}</span>
                      </div>
                    </TableCell>
                    <TableCell>{row.account}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{row.niche}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">{row.info}</TableCell>
                    <TableCell className="text-sm">{row.adSet}</TableCell>
                    <TableCell>{row.age}</TableCell>
                    <TableCell className="text-red-600 font-medium">
                      {formatCurrency(row.spent)}
                    </TableCell>
                    <TableCell className="font-medium">
                      R$ {row.cpr.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-green-600 font-medium">
                      {formatCurrency(row.revenue)}
                    </TableCell>
                    <TableCell className="font-medium">
                      R$ {row.ecpm.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          row.viewability >= 80
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }
                      >
                        {row.viewability.toFixed(1)}%
                      </Badge>
                    </TableCell>
                    <TableCell>{formatPercentage(row.ctr)}</TableCell>
                    <TableCell>{formatNumber(row.clicks)}</TableCell>
                    <TableCell>{formatNumber(row.impressions)}</TableCell>
                    <TableCell className="text-green-600 font-medium">
                      {formatCurrency(row.profit)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          row.roi >= 200
                            ? 'bg-green-100 text-green-800'
                            : row.roi >= 150
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }
                      >
                        {formatPercentage(row.roi)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <Badge
                          variant="outline"
                          className={
                            row.roiYesterday >= 200
                              ? 'border-green-500 text-green-700'
                              : row.roiYesterday >= 150
                              ? 'border-yellow-500 text-yellow-700'
                              : 'border-red-500 text-red-700'
                          }
                        >
                          {formatPercentage(row.roiYesterday)}
                        </Badge>
                        {row.roi > row.roiYesterday ? (
                          <TrendingUp className="w-3 h-3 text-green-500" />
                        ) : (
                          <TrendingUp className="w-3 h-3 text-red-500 rotate-180" />
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
