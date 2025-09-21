'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Search,
  Filter,
  LayoutGrid,
  List,
  Settings,
  FileText,
  Edit,
  Download,
  DollarSign,
  Euro,
  TrendingUp,
  TrendingDown,
  Eye,
  EyeOff,
  Globe,
  BarChart3,
  Hash,
  LogIn,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import { toast } from 'sonner';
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

interface Site {
  id: string;
  name: string;
  url: string;
  banner: string;
  manager: {
    id: string;
    name: string;
    avatar?: string;
  };
  revenue: number;
  investment: number;
  profit: number;
  commission: number;
  roi: number;
  pricingRule: 'hybrid' | 'automatic' | 'none';
  translation: 'gtranslate' | 'translatepress' | 'none';
  language: 'portuguese' | 'english' | 'spanish';
  status: 'active' | 'inactive' | 'maintenance';
}

export default function SitesPage() {
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [hideValues, setHideValues] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({
    from: new Date(2024, 11, 1), // December 1, 2024
    to: new Date(2024, 11, 15), // December 15, 2024
  });
  const [currencyRates, setCurrencyRates] = useState<CurrencyRates>({
    usd: { rate: 5.42, change: 0.12, trend: 'up' as const },
    eur: { rate: 5.89, change: -0.08, trend: 'down' as const },
  });

  // Mock sites data
  const [sites, setSites] = useState<Site[]>([
    {
      id: '1',
      name: 'Blog Corporativo',
      url: 'https://blog.empresa.com',
      banner:
        'https://images.pexels.com/photos/265087/pexels-photo-265087.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      manager: {
        id: '1',
        name: 'Ana Silva',
        avatar: '',
      },
      revenue: 125000,
      investment: 45000,
      profit: 80000,
      commission: 12500,
      roi: 177.8,
      pricingRule: 'hybrid',
      translation: 'gtranslate',
      language: 'portuguese',
      status: 'active',
    },
    {
      id: '2',
      name: 'E-commerce Principal',
      url: 'https://loja.empresa.com',
      banner:
        'https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      manager: {
        id: '2',
        name: 'Pedro Almeida',
        avatar: '',
      },
      revenue: 89000,
      investment: 32000,
      profit: 57000,
      commission: 8900,
      roi: 178.1,
      pricingRule: 'automatic',
      translation: 'translatepress',
      language: 'english',
      status: 'active',
    },
    {
      id: '3',
      name: 'Site Institucional',
      url: 'https://empresa.com',
      banner:
        'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      manager: {
        id: '3',
        name: 'Juliana Mendes',
        avatar: '',
      },
      revenue: 156000,
      investment: 68000,
      profit: 88000,
      commission: 15600,
      roi: 129.4,
      pricingRule: 'hybrid',
      translation: 'gtranslate',
      language: 'spanish',
      status: 'active',
    },
    {
      id: '4',
      name: 'Landing Page Produto',
      url: 'https://produto.empresa.com',
      banner:
        'https://images.pexels.com/photos/5632402/pexels-photo-5632402.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      manager: {
        id: '4',
        name: 'Carlos Santos',
        avatar: '',
      },
      revenue: 67000,
      investment: 28000,
      profit: 39000,
      commission: 6700,
      roi: 139.3,
      pricingRule: 'none',
      translation: 'none',
      language: 'portuguese',
      status: 'active',
    },
    {
      id: '5',
      name: 'Blog de Notícias',
      url: 'https://noticias.empresa.com',
      banner:
        'https://images.pexels.com/photos/518543/pexels-photo-518543.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      manager: {
        id: '5',
        name: 'Maria Oliveira',
        avatar: '',
      },
      revenue: 98000,
      investment: 42000,
      profit: 56000,
      commission: 9800,
      roi: 133.3,
      pricingRule: 'automatic',
      translation: 'translatepress',
      language: 'english',
      status: 'maintenance',
    },
    {
      id: '6',
      name: 'Portal de Suporte',
      url: 'https://suporte.empresa.com',
      banner:
        'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      manager: {
        id: '6',
        name: 'Rafael Lima',
        avatar: '',
      },
      revenue: 45000,
      investment: 18000,
      profit: 27000,
      commission: 4500,
      roi: 150.0,
      pricingRule: 'hybrid',
      translation: 'gtranslate',
      language: 'portuguese',
      status: 'active',
    },
    {
      id: '7',
      name: 'Área de Membros',
      url: 'https://membros.empresa.com',
      banner:
        'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      manager: {
        id: '7',
        name: 'Fernanda Costa',
        avatar: '',
      },
      revenue: 135000,
      investment: 52000,
      profit: 83000,
      commission: 13500,
      roi: 159.6,
      pricingRule: 'automatic',
      translation: 'translatepress',
      language: 'spanish',
      status: 'active',
    },
    {
      id: '8',
      name: 'Marketplace',
      url: 'https://marketplace.empresa.com',
      banner:
        'https://images.pexels.com/photos/264507/pexels-photo-264507.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      manager: {
        id: '8',
        name: 'Bruno Martins',
        avatar: '',
      },
      revenue: 105000,
      investment: 40000,
      profit: 65000,
      commission: 10500,
      roi: 162.5,
      pricingRule: 'hybrid',
      translation: 'gtranslate',
      language: 'portuguese',
      status: 'inactive',
    },
    {
      id: '9',
      name: 'Fórum da Comunidade',
      url: 'https://forum.empresa.com',
      banner:
        'https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      manager: {
        id: '9',
        name: 'Camila Souza',
        avatar: '',
      },
      revenue: 78000,
      investment: 28000,
      profit: 50000,
      commission: 7800,
      roi: 178.6,
      pricingRule: 'none',
      translation: 'none',
      language: 'portuguese',
      status: 'active',
    },
  ]);

  const filteredSites = sites.filter(
    (site) =>
      site.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      site.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
      site.manager.name.toLowerCase().includes(searchTerm.toLowerCase())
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

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const getPricingRuleLabel = (rule: string) => {
    switch (rule) {
      case 'hybrid':
        return 'Híbrida';
      case 'automatic':
        return 'Automática';
      case 'none':
        return 'Nenhuma';
      default:
        return rule;
    }
  };

  const getTranslationLabel = (translation: string) => {
    switch (translation) {
      case 'gtranslate':
        return 'GTranslate';
      case 'translatepress':
        return 'TranslatePress';
      case 'none':
        return 'Nenhuma';
      default:
        return translation;
    }
  };

  const getLanguageLabel = (language: string) => {
    switch (language) {
      case 'portuguese':
        return 'Português';
      case 'english':
        return 'Inglês';
      case 'spanish':
        return 'Espanhol';
      default:
        return language;
    }
  };

  const getLanguageFlag = (language: string) => {
    switch (language) {
      case 'portuguese':
        return '🇧🇷';
      case 'english':
        return '🇺🇸';
      case 'spanish':
        return '🇪🇸';
      default:
        return '🌐';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'inactive':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Ativo';
      case 'inactive':
        return 'Inativo';
      case 'maintenance':
        return 'Manutenção';
      default:
        return status;
    }
  };

  const handleSiteAction = (action: string, site: Site) => {
    toast.success(`Ação "${action}" executada para ${site.name}`);
  };

  const toggleHideValues = () => {
    setHideValues(!hideValues);
    toast.success(
      hideValues
        ? 'Valores monetários exibidos'
        : 'Valores monetários ocultados'
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        <div className="h-12 bg-muted rounded loading-skeleton" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-96 bg-muted rounded-lg loading-skeleton"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sites</h1>
          <p className="text-muted-foreground">
            Gerenciamento e monitoramento de sites e projetos
          </p>
        </div>
      </div>

      {/* Filters and Currency */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        {/* Date Range Filter - Fixed to match other pages */}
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

      {/* Search and View Mode */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-auto md:flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar sites, gestores ou URLs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-muted-foreground">Visualizar:</span>
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('grid')}
            className="h-9 w-9 p-0 flex items-center justify-center"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
            className="h-9 w-9 p-0 flex items-center justify-center"
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleHideValues}
            className="ml-2"
          >
            {hideValues ? (
              <>
                <Eye className="h-4 w-4 mr-2" />
                <span>Mostrar Valores</span>
              </>
            ) : (
              <>
                <EyeOff className="h-4 w-4 mr-2" />
                <span>Ocultar Valores</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Sites Grid/List View */}
      <div
        className={cn(
          'grid gap-6',
          viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
        )}
      >
        {filteredSites.map((site) => (
          <Card
            key={site.id}
            className={cn(
              'overflow-hidden hover:shadow-lg transition-all duration-300',
              viewMode === 'list' ? 'flex flex-col md:flex-row' : ''
            )}
          >
            {/* Banner and Settings */}
            <div
              className={cn('relative', viewMode === 'list' ? 'md:w-1/3' : '')}
            >
              <div
                className="h-48 bg-cover bg-center"
                style={{ backgroundImage: `url(${site.banner})` }}
              >
                <div className="absolute top-2 right-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 bg-black/20 hover:bg-black/40 text-white"
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => handleSiteAction('detalhes', site)}
                      >
                        <FileText className="mr-2 h-4 w-4" />
                        Detalhes
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleSiteAction('editar', site)}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleSiteAction('exportar', site)}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Exportar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {/* Manager Avatar - Positioned at the bottom of the banner */}
              <div className="absolute -bottom-6 left-6">
                <Avatar className="h-12 w-12 ring-4 ring-background">
                  <AvatarImage
                    src={site.manager.avatar}
                    alt={site.manager.name}
                  />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {getInitials(site.manager.name)}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>

            {/* Content */}
            <CardContent
              className={cn(
                'pt-8',
                viewMode === 'list' ? 'md:w-2/3 md:pt-6' : ''
              )}
            >
              {/* Site and Manager Info */}
              <div className="mb-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg">{site.name}</h3>
                  <Badge className={getStatusColor(site.status)}>
                    {getStatusLabel(site.status)}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {site.manager.name}
                </p>
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:underline flex items-center mt-1"
                >
                  {site.url}
                  <Globe className="ml-1 h-3 w-3" />
                </a>
              </div>

              {/* Site Metrics */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Receita</span>
                  <span className="font-medium text-green-600">
                    {hideValues ? '••••••' : formatCurrency(site.revenue)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Investimento
                  </span>
                  <span className="font-medium text-red-600">
                    {hideValues ? '••••••' : formatCurrency(site.investment)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Lucro</span>
                  <span className="font-medium text-blue-600">
                    {hideValues ? '••••••' : formatCurrency(site.profit)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Comissão
                  </span>
                  <span className="font-medium text-purple-600">
                    {hideValues ? '••••••' : formatCurrency(site.commission)}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">ROI</span>
                    <span className="font-medium">
                      {hideValues ? '••••••' : formatPercentage(site.roi)}
                    </span>
                  </div>
                  <Progress
                    value={hideValues ? 0 : site.roi > 200 ? 100 : site.roi / 2}
                    className="h-2"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Regra de preço
                  </span>
                  <Badge variant="outline">
                    {getPricingRuleLabel(site.pricingRule)}
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Tradução
                  </span>
                  <Badge variant="outline">
                    {getTranslationLabel(site.translation)}
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Idioma</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">
                      {getLanguageFlag(site.language)}
                    </span>
                    <span className="text-sm">
                      {getLanguageLabel(site.language)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer with Buttons */}
              <div className="mt-6 pt-4 border-t">
                <Button variant="outline" className="w-full mb-3">
                  <LogIn className="w-4 h-4 mr-2" />
                  OnePress Login
                </Button>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSiteAction('id-post-report', site)}
                  >
                    <Hash className="w-3 h-3 mr-2" />
                    ID Post Report
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSiteAction('utm-report', site)}
                  >
                    <BarChart3 className="w-3 h-3 mr-2" />
                    UTM Report
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredSites.length === 0 && (
        <div className="flex items-center justify-center h-64 border-2 border-dashed border-muted-foreground/25 rounded-lg">
          <div className="text-center">
            <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              Nenhum site encontrado
            </h3>
            <p className="text-sm text-muted-foreground">
              Tente ajustar os filtros de busca ou adicione novos sites.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
