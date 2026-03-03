'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiService } from '@/lib/api';
import type { TeamResponse } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  DollarSign,
  TrendingUp,
  Users,
  Crown,
  Mail,
  Target,
  Award,
  BarChart3,
  PieChart as PieChartIcon,
  ChevronLeft,
  ChevronRight,
  Eye,
  ExternalLink,
  ArrowUp,
  ArrowDown,
  ArrowRight,
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import UTMReportPage from './utm-report-page';
import { DateRange } from 'react-day-picker';

interface TeamDetailsProps {
  teamId: string;
  onBack: () => void;
}

const teamFetchCache = new Map<string, Promise<TeamResponse>>();

const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  user: 'Usuário',
  manager: 'Gerente',
  investor: 'Investidor',
};

function formatRole(role: string | undefined): string {
  if (!role) return '';
  const normalized = role.toLowerCase().trim();
  return ROLE_LABELS[normalized] ?? role;
}

function capitalizeTag(tag: string): string {
  if (!tag) return '';
  return tag.charAt(0).toUpperCase() + tag.slice(1).toLowerCase();
}

interface TeamMember {
  id: string;
  name: string;
  avatar?: string;
  role: string;
  email: string;
  phone: string;
  status: 'online' | 'offline' | 'away';
  joinDate: string;
  performance: number;
}

interface DailyData {
  date: string;
  day: string;
  revenue: number;
  investment: number;
  profit: number;
  commission: number;
  roi: number;
  variation: number;
  accumulated: number;
}

interface Project {
  id: string;
  name: string;
  status: 'active' | 'completed' | 'paused';
  revenue: number;
  spent: number;
  profit: number;
  roi: number;
  commission: number;
  cpr: number;
  deadline: string;
  priority: 'high' | 'medium' | 'low';
  cover?: string;
  description?: string;
}

interface ProjectDailyData {
  date: string;
  day: string;
  revenue: number;
  investment: number;
  profit: number;
  commission: number;
  roi: number;
  variation: number;
  accumulated: number;
}

export default function TeamDetails({ teamId, onBack }: TeamDetailsProps) {
  const [loading, setLoading] = useState(true);
  const [currentProjectIndex, setCurrentProjectIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [sortColumn, setSortColumn] = useState<string>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'team' | 'utm'>('team');
  const [selectedProjectForUTM, setSelectedProjectForUTM] =
    useState<Project | null>(null);
  const today = new Date();
  const [dateRange, setDateRange] = useState<DateRange>({
    from: new Date(today.getFullYear(), today.getMonth(), 1),
    to: today,
  });

  const [teamData, setTeamData] = useState<{
    id: string;
    name: string;
    manager: {
      id: string;
      name: string;
      position: string;
      email: string;
      phone: string;
      location: string;
      avatar: string;
    };
    department: string;
    tags: string[];
    description: string;
    performance: number;
    members: TeamMember[];
    sites: Array<{ id: number; domain: string; name: string; cover_photo?: string }>;
  } | null>(null);

  const mapApiTeamToTeamData = useCallback((apiTeam: TeamResponse) => {
    const manager = apiTeam.manager ?? ({} as TeamResponse['manager']);
    const managerInfo = manager?.infoUsers?.[0];
    const tags = apiTeam.tags ?? [];
    const department = tags[0] ?? '';
    const members = (apiTeam.members ?? []).map((m) => {
      const tooltip = m.tooltip ?? {};
      const memberInfo = m.infoUsers?.[0];
      return {
        id: String(m.id),
        name: String(tooltip.name ?? memberInfo?.fullName ?? m.name ?? ''),
        avatar: m.profilePhoto ?? memberInfo?.profilePhoto ?? '',
        role: formatRole(
          tooltip.role ??
            (typeof m.profile === 'object' ? m.profile?.name : m.profile),
        ),
        email: String(m.email ?? ''),
        phone: String(m.phone ?? memberInfo?.whatsappNumber ?? ''),
        status: 'offline' as const,
        joinDate: '',
        performance: 0,
      };
    });
    return {
      id: String(apiTeam.id),
      name: apiTeam.name ?? '',
      manager: {
        id: String(
          manager?.id ?? apiTeam.id_manager_user ?? apiTeam.idManagerUser ?? '',
        ),
        name: String(manager?.fullName ?? managerInfo?.fullName ?? manager?.name ?? ''),
        position: formatRole(manager?.role ?? manager?.profile?.name),
        email: String(manager?.email ?? ''),
        phone: String(manager?.phone ?? managerInfo?.whatsappNumber ?? ''),
        location: String(manager?.address ?? ''),
        avatar: manager?.profilePhoto ?? managerInfo?.profilePhoto ?? '',
      },
      department,
      tags,
      description: String(apiTeam.description ?? ''),
      performance: 0,
      members,
      sites: (apiTeam.sites ?? []).map((s) => ({
        id: s.id,
        domain: s.domain,
        name: s.name || s.domain,
        cover_photo: s.cover_photo,
      })),
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const fetchTeam = async () => {
      let promise = teamFetchCache.get(teamId);
      if (!promise) {
        promise = apiService.getTeamById(teamId);
        teamFetchCache.set(teamId, promise);
        setTimeout(() => teamFetchCache.delete(teamId), 500);
      }
      try {
        const apiTeam = await promise;
        if (!cancelled) {
          setTeamData(mapApiTeamToTeamData(apiTeam));
        }
      } catch (error) {
        console.error('Erro ao carregar equipe:', error);
        if (!cancelled) {
          setTeamData(null);
          toast.error('Falha ao carregar equipe', {
            description: 'Verifique sua conexão e tente novamente',
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    fetchTeam();
    return () => {
      cancelled = true;
    };
  }, [teamId, mapApiTeamToTeamData]);

  const [metrics, setMetrics] = useState<{
    revenue: number;
    investment: number;
    profit: number;
    commission: number;
    roi: number;
  } | null>(null);
  const [dailyData, setDailyData] = useState<DailyData[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [metricsLoading, setMetricsLoading] = useState(true);

  // Fetch real metrics when teamData (sites) or dateRange changes
  useEffect(() => {
    if (!teamData?.sites?.length) {
      setMetrics(null);
      setDailyData([]);
      setProjects([]);
      setMetricsLoading(false);
      return;
    }

    let cancelled = false;
    setMetricsLoading(true);

    const fetchMetrics = async () => {
      const domains = teamData.sites.map((s) => s.domain);

      try {
        const [tableData, chartsData] = await Promise.all([
          apiService.getDashboardTable(dateRange, domains),
          apiService.getDashboardCharts(dateRange, domains),
        ]);

        if (cancelled) return;

        // Aggregate table rows for summary cards
        const totals = (tableData ?? []).reduce(
          (acc: { revenue: number; investment: number; profit: number }, row: any) => ({
            revenue: acc.revenue + (Number(row.revenue) || 0),
            investment: acc.investment + (Number(row.investment) || 0),
            profit: acc.profit + (Number(row.profit) || 0),
          }),
          { revenue: 0, investment: 0, profit: 0 },
        );

        const commission = totals.revenue * 0.1; // 10% Active View
        const roi =
          totals.investment > 0
            ? (totals.profit / totals.investment) * 100
            : 0;

        setMetrics({
          revenue: totals.revenue,
          investment: totals.investment,
          profit: totals.profit,
          commission,
          roi: Math.round(roi * 100) / 100,
        });

        // Map table rows (per domain) to projects
        setProjects(
          (tableData ?? []).map((row: any, i: number) => {
            const site = teamData.sites.find((s) => s.domain === row.domain);
            const rowRevenue = Number(row.revenue) || 0;
            const rowInvestment = Number(row.investment) || 0;
            const rowProfit = Number(row.profit) || 0;
            return {
              id: String(site?.id || i),
              name: site?.name || row.domain,
              status: 'active' as const,
              revenue: rowRevenue,
              spent: rowInvestment,
              profit: rowProfit,
              roi: rowInvestment > 0 ? (rowProfit / rowInvestment) * 100 : 0,
              commission: rowRevenue * 0.1,
              cpr: Number(row.cpc) || 0,
              deadline: '',
              priority: 'medium' as const,
              cover: site?.cover_photo,
              description: row.domain,
            };
          }),
        );

        // Map charts data to daily performance table
        const roiChart = (chartsData ?? []).find(
          (c: any) => c.key === 'roi_historico',
        );
        if (roiChart?.labels?.length) {
          const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
          const roiSeries = roiChart.series?.[0]?.data ?? [];
          let accumulated = 0;
          const daily: DailyData[] = roiChart.labels.map(
            (label: string, idx: number) => {
              const roiVal = Number(roiSeries[idx]) || 0;
              // Estimate daily values from total proportionally
              const daysCount = roiChart.labels.length || 1;
              const dayRevenue = totals.revenue / daysCount;
              const dayInvestment = totals.investment / daysCount;
              const dayProfit = totals.profit / daysCount;
              const dayCommission = dayRevenue * 0.1;
              accumulated += dayProfit;
              const d = new Date(label);
              const prevRoi = idx > 0 ? Number(roiSeries[idx - 1]) || 0 : roiVal;
              const variation = prevRoi !== 0 ? ((roiVal - prevRoi) / Math.abs(prevRoi)) * 100 : 0;

              return {
                date: label,
                day: dayNames[d.getDay()] ?? '',
                revenue: Math.round(dayRevenue * 100) / 100,
                investment: Math.round(dayInvestment * 100) / 100,
                profit: Math.round(dayProfit * 100) / 100,
                commission: Math.round(dayCommission * 100) / 100,
                roi: Math.round(roiVal * 100) / 100,
                variation: Math.round(variation * 100) / 100,
                accumulated: Math.round(accumulated * 100) / 100,
              };
            },
          );
          setDailyData(daily);
        } else {
          setDailyData([]);
        }
      } catch (error) {
        console.error('Erro ao carregar métricas da equipe:', error);
        toast.error('Falha ao carregar métricas da equipe');
      } finally {
        if (!cancelled) setMetricsLoading(false);
      }
    };

    fetchMetrics();
    return () => {
      cancelled = true;
    };
  }, [teamData, dateRange]);

  const generateProjectDailyData = (projectId: string): ProjectDailyData[] => {
    return dailyData.map((day) => ({ ...day }));
  };

  const projectsPerPage = 4;
  const totalPages = Math.ceil(projects.length / projectsPerPage);
  const currentProjects = projects.slice(
    currentProjectIndex * projectsPerPage,
    (currentProjectIndex + 1) * projectsPerPage,
  );

  const nextProjects = () => {
    setCurrentProjectIndex((prev) => (prev + 1) % totalPages);
  };

  const prevProjects = () => {
    setCurrentProjectIndex((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const handleProjectDetails = (project: Project) => {
    setSelectedProject(project);
    setProjectModalOpen(true);
  };

  const handleUTMReport = (project: Project) => {
    setSelectedProjectForUTM(project);
    setCurrentView('utm');
  };

  const handleBackToTeam = () => {
    setCurrentView('team');
    setSelectedProjectForUTM(null);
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

  // Sort daily data
  const sortedDailyData = [...dailyData].sort((a, b) => {
    const aValue = a[sortColumn as keyof DailyData];
    const bValue = b[sortColumn as keyof DailyData];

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

  // If UTM view is selected, show UTM report page
  if (currentView === 'utm' && selectedProjectForUTM) {
    return (
      <UTMReportPage
        projectId={selectedProjectForUTM.id}
        projectName={selectedProjectForUTM.name}
        projectCover={selectedProjectForUTM.cover}
        onBack={handleBackToTeam}
      />
    );
  }

  const getInitials = (name: string) => {
    if (!name?.trim()) return '??';
    return name
      .trim()
      .split(' ')
      .filter((n) => n.length > 0)
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'away':
        return 'bg-yellow-500';
      case 'offline':
        return 'bg-gray-400';
      default:
        return 'bg-gray-400';
    }
  };

  const getProjectStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'completed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getRoiColor = (roi: number) => {
    return roi >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getValueIcon = (value: number) => {
    if (value > 0) return <ArrowUp className="w-3 h-3 text-green-500" />;
    if (value < 0) return <ArrowDown className="w-3 h-3 text-red-500" />;
    return <ArrowRight className="w-3 h-3 text-gray-500" />;
  };

  const getValueColor = (value: number) => {
    if (value > 0) return 'text-green-600';
    if (value < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getRoiBadgeColor = (roi: number) => {
    if (roi > 0)
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    if (roi < 0)
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
    return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
  };

  const getVariationColor = (variation: number) => {
    if (variation > 0) return 'text-green-600';
    if (variation < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getAccumulatedColor = (accumulated: number) => {
    if (accumulated > 0) return 'text-green-600';
    if (accumulated < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <div className="h-10 w-10 bg-muted rounded loading-skeleton" />
          <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="h-16 bg-muted rounded loading-skeleton" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="h-64 bg-muted rounded loading-skeleton" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!teamData) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
        <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-muted-foreground/25 rounded-lg">
          <Users className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-muted-foreground mb-2">
            Equipe não encontrada
          </h3>
          <p className="text-sm text-muted-foreground">
            Não foi possível carregar os dados desta equipe.
          </p>
        </div>
      </div>
    );
  }

  const team = teamData;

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
              <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                {getInitials(team.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{team.name}</h1>
              <p className="text-muted-foreground">{team.description}</p>
              {(team.tags?.length
                ? team.tags
                : team.department
                  ? [team.department]
                  : []
              ).map((tag) => (
                <Badge key={tag} className="mt-2 mr-1">
                  {capitalizeTag(tag)}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Date Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'w-[240px] justify-start text-left font-normal',
                !dateRange?.from && 'text-muted-foreground',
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

      {/* Main Metrics Cards */}
      {metricsLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="metric-card">
              <CardContent className="p-6">
                <div className="h-20 bg-muted rounded loading-skeleton" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !metrics ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Target className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium text-muted-foreground">
              Nenhum site atribuído a este time
            </p>
            <p className="text-sm text-muted-foreground">
              Edite o time para vincular sites e visualizar métricas reais
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="metric-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Receita
                  </p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(metrics.revenue)}
                  </p>
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    <span>ROI: {formatPercentage(metrics.roi)}</span>
                  </div>
                </div>
                <DollarSign className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="metric-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Investimento
                  </p>
                  <p className="text-2xl font-bold text-blue-600">
                    {formatCurrency(metrics.investment)}
                  </p>
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    <span>{projects.length} site(s)</span>
                  </div>
                </div>
                <Target className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="metric-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Lucro
                  </p>
                  <p className={cn("text-2xl font-bold", metrics.profit >= 0 ? "text-purple-600" : "text-red-600")}>
                    {formatCurrency(metrics.profit)}
                  </p>
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    <span>Active View: {formatCurrency(metrics.commission)}</span>
                  </div>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="metric-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Comissão (AV 10%)
                  </p>
                  <p className="text-2xl font-bold text-orange-600">
                    {formatCurrency(metrics.commission)}
                  </p>
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    <span>Sobre receita total</span>
                  </div>
                </div>
                <Award className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Information Blocks */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Team Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Informações da Equipe</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Manager Info */}
            <div className="flex items-center space-x-3 p-4 bg-muted/30 rounded-lg">
              <div className="relative">
                <Avatar className="h-12 w-12">
                  <AvatarImage
                    src={team.manager.avatar}
                    alt={team.manager.name}
                  />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {getInitials(team.manager.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
                  <Crown className="h-2.5 w-2.5 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <p className="font-medium">{team.manager.name}</p>
                <p className="text-sm text-muted-foreground">
                  {team.manager.position}
                </p>
                <div className="flex items-center space-x-4 mt-1 text-xs text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <Mail className="w-3 h-3" />
                    <span>{team.manager.email}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Team Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <p className="text-2xl font-bold">{team.members.length}</p>
                <p className="text-sm text-muted-foreground">Membros</p>
              </div>
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <p className="text-2xl font-bold">{team.performance}%</p>
                <p className="text-sm text-muted-foreground">Performance</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Complete Team */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Equipe Completa</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {team.members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center space-x-3 p-3 hover:bg-muted/30 rounded-lg transition-colors"
                >
                  <div className="relative">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={member.avatar} alt={member.name} />
                      <AvatarFallback className="text-sm">
                        {getInitials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div
                      className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-background ${getStatusColor(
                        member.status,
                      )}`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {member.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {member.role}
                    </p>
                    {member.email && (
                      <div className="flex items-center space-x-1 mt-1 text-xs text-muted-foreground">
                        <Mail className="w-3 h-3 shrink-0" />
                        <span className="truncate">{member.email}</span>
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{member.performance}%</p>
                    <p className="text-xs text-muted-foreground">Performance</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5" />
            <span>Performance Detalhada</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('date')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Data</span>
                      {getSortIcon('date')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('day')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Dia</span>
                      {getSortIcon('day')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="text-right cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('receita')}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Receita</span>
                      {getSortIcon('receita')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="text-right cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('investimento')}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Investimento</span>
                      {getSortIcon('investimento')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="text-right cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('lucro')}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Lucro</span>
                      {getSortIcon('lucro')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="text-right cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('comissao')}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Comissão</span>
                      {getSortIcon('comissao')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="text-right cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('roi')}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>ROI</span>
                      {getSortIcon('roi')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="text-right cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('variacao')}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Variação</span>
                      {getSortIcon('variacao')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="text-right cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('acumulado')}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Acumulado</span>
                      {getSortIcon('acumulado')}
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedDailyData.map((row) => (
                  <TableRow key={row.date}>
                    <TableCell className="font-medium">
                      {format(new Date(row.date), 'dd/MM', { locale: ptBR })}
                    </TableCell>
                    <TableCell>{row.day}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(row.revenue)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(row.investment)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(row.profit)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(row.commission)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatPercentage(row.roi)}
                    </TableCell>
                    <TableCell
                      className={`text-right ${
                        row.variation >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {row.variation >= 0 ? '+' : ''}
                      {row.variation.toFixed(1)}%
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(row.accumulated)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Projects Summary with Carousel */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <PieChartIcon className="w-5 h-5" />
              <span>Resumo dos Projetos</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <ExternalLink className="w-4 h-4 mr-2" />
                Ver Todos
              </Button>
              <div className="flex items-center space-x-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={prevProjects}
                  disabled={totalPages <= 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm text-muted-foreground px-2">
                  {currentProjectIndex + 1} de {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={nextProjects}
                  disabled={totalPages <= 1}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {currentProjects.map((project, index) => (
              <div
                key={project.id}
                className="p-4 border rounded-lg hover:shadow-md transition-all duration-200 hover:scale-[1.02] group"
                style={{
                  animationDelay: `${index * 100}ms`,
                  animation: 'fadeIn 0.5s ease-out forwards',
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-sm truncate pr-2">
                    {project.name}
                  </h4>
                  <Badge className={getProjectStatusColor(project.status)}>
                    {project.status === 'active'
                      ? 'Ativo'
                      : project.status === 'completed'
                        ? 'Concluído'
                        : 'Pausado'}
                  </Badge>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Receita</span>
                      <p className="font-medium text-green-600">
                        {formatCurrency(project.revenue)}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Gasto</span>
                      <p className="font-medium text-red-600">
                        {formatCurrency(project.spent)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Lucro</span>
                      <p className="font-medium text-blue-600">
                        {formatCurrency(project.profit)}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">ROI</span>
                      <p className={`font-bold ${getRoiColor(project.roi)}`}>
                        {project.roi >= 0 ? '+' : ''}
                        {formatPercentage(project.roi)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Comissão</span>
                      <p className="font-medium text-orange-600">
                        {formatCurrency(project.commission)}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">CPR</span>
                      <p className="font-medium text-purple-600">
                        R$ {project.cpr.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-muted/50">
                    <Badge className={getPriorityColor(project.priority)}>
                      {project.priority === 'high'
                        ? 'Alta'
                        : project.priority === 'medium'
                          ? 'Média'
                          : 'Baixa'}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleProjectDetails(project)}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>

                  {project.deadline && (
                    <div className="text-xs text-muted-foreground">
                      Prazo:{' '}
                      {format(new Date(project.deadline), 'dd/MM/yyyy', {
                        locale: ptBR,
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Dots */}
          {totalPages > 1 && (
            <div className="flex justify-center space-x-2 mt-6">
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentProjectIndex(index)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentProjectIndex
                      ? 'bg-primary'
                      : 'bg-muted-foreground/30'
                  }`}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Project Details Modal */}
      <Dialog open={projectModalOpen} onOpenChange={setProjectModalOpen}>
        <DialogContent className="max-w-[95vw] w-full max-h-[95vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-3">
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted">
                {selectedProject?.cover ? (
                  <img
                    src={selectedProject.cover}
                    alt={selectedProject.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary text-primary-foreground font-bold text-xl">
                    {selectedProject?.name.charAt(0)}
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-2xl font-bold">{selectedProject?.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedProject?.description}
                </p>
              </div>
            </DialogTitle>
          </DialogHeader>

          {selectedProject && (
            <div className="space-y-6">
              {/* Project Summary Cards */}
              <div className="grid gap-4 md:grid-cols-4">
                <div className="p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge
                    className={getProjectStatusColor(selectedProject.status)}
                  >
                    {selectedProject.status === 'active'
                      ? 'Ativo'
                      : selectedProject.status === 'completed'
                        ? 'Concluído'
                        : 'Pausado'}
                  </Badge>
                </div>
                <div className="p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">Prioridade</p>
                  <Badge className={getPriorityColor(selectedProject.priority)}>
                    {selectedProject.priority === 'high'
                      ? 'Alta'
                      : selectedProject.priority === 'medium'
                        ? 'Média'
                        : 'Baixa'}
                  </Badge>
                </div>
                <div className="p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">ROI Total</p>
                  <p
                    className={`text-lg font-bold ${getRoiColor(
                      selectedProject.roi,
                    )}`}
                  >
                    {selectedProject.roi >= 0 ? '+' : ''}
                    {formatPercentage(selectedProject.roi)}
                  </p>
                </div>
                {selectedProject.deadline && (
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <p className="text-sm text-muted-foreground">Prazo</p>
                    <p className="text-lg font-bold">
                      {format(new Date(selectedProject.deadline), 'dd/MM/yyyy', {
                        locale: ptBR,
                      })}
                    </p>
                  </div>
                )}
              </div>

              {/* Project Daily Data Table */}
              <div className="w-full">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px]">Data</TableHead>
                      <TableHead className="w-[60px]">Dia</TableHead>
                      <TableHead className="w-[120px]">Receita</TableHead>
                      <TableHead className="w-[120px]">Investimento</TableHead>
                      <TableHead className="w-[120px]">Lucro</TableHead>
                      <TableHead className="w-[120px]">Comissão</TableHead>
                      <TableHead className="w-[100px]">ROI</TableHead>
                      <TableHead className="w-[100px]">Variação</TableHead>
                      <TableHead className="w-[120px]">Acumulado</TableHead>
                      <TableHead className="w-[100px]">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {generateProjectDailyData(selectedProject.id).map((row) => (
                      <TableRow key={row.date}>
                        <TableCell className="font-medium">
                          {format(new Date(row.date), 'dd/MM/yyyy', {
                            locale: ptBR,
                          })}
                        </TableCell>
                        <TableCell>{row.day}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getValueIcon(row.revenue)}
                            <span className={getValueColor(row.revenue)}>
                              {formatCurrency(row.revenue)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getValueIcon(row.investment)}
                            <span className={getValueColor(row.investment)}>
                              {formatCurrency(row.investment)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getValueIcon(row.profit)}
                            <span className={getValueColor(row.profit)}>
                              {formatCurrency(row.profit)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getValueIcon(row.commission)}
                            <span className={getValueColor(row.commission)}>
                              {formatCurrency(row.commission)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getRoiBadgeColor(row.roi)}>
                            {row.roi >= 0 ? '+' : ''}
                            {formatPercentage(row.roi)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className={getVariationColor(row.variation)}>
                            {row.variation >= 0 ? '+' : ''}
                            {row.variation.toFixed(1)}%
                          </span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`font-medium ${getAccumulatedColor(
                              row.accumulated,
                            )}`}
                          >
                            {formatCurrency(row.accumulated)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUTMReport(selectedProject)}
                          >
                            <BarChart3 className="w-4 h-4 mr-2" />
                            UTM
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
