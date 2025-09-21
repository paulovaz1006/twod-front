'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  Crown,
  Mail,
  Phone,
  MapPin,
  Smartphone,
  Tablet,
  Monitor,
  Globe,
  Target,
  Award,
  Activity,
  BarChart3,
  PieChart as PieChartIcon,
  ChevronLeft,
  ChevronRight,
  Eye,
  ExternalLink,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Minus,
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import UTMReportPage from './utm-report-page';
import { DateRange } from 'react-day-picker';

interface TeamDetailsProps {
  teamId: string;
  onBack: () => void;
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
  const [dateRange, setDateRange] = useState<DateRange>({
    from: new Date(2024, 11, 1), // December 1, 2024
    to: new Date(2024, 11, 15), // December 15, 2024
  });

  // Mock team data
  const [teamData] = useState({
    id: teamId,
    name: 'Marketing Digital',
    manager: {
      id: 'm1',
      name: 'Ana Silva',
      position: 'Gerente de Marketing',
      email: 'ana.silva@empresa.com',
      phone: '+55 11 99999-0001',
      location: 'São Paulo, SP',
      avatar: '',
    },
    department: 'Marketing',
    description:
      'Equipe responsável por estratégias de marketing digital e campanhas online.',
    performance: 92,
    members: [
      {
        id: '1',
        name: 'Carlos Santos',
        role: 'Designer',
        email: 'carlos@empresa.com',
        phone: '+55 11 99999-1001',
        status: 'online' as const,
        joinDate: '2023-03-15',
        performance: 95,
      },
      {
        id: '2',
        name: 'Maria Oliveira',
        role: 'Copywriter',
        email: 'maria@empresa.com',
        phone: '+55 11 99999-1002',
        status: 'online' as const,
        joinDate: '2023-01-20',
        performance: 88,
      },
      {
        id: '3',
        name: 'João Costa',
        role: 'Social Media',
        email: 'joao@empresa.com',
        phone: '+55 11 99999-1003',
        status: 'away' as const,
        joinDate: '2023-06-10',
        performance: 92,
      },
      {
        id: '4',
        name: 'Lucia Ferreira',
        role: 'Analista',
        email: 'lucia@empresa.com',
        phone: '+55 11 99999-1004',
        status: 'offline' as const,
        joinDate: '2023-08-05',
        performance: 87,
      },
    ] as TeamMember[],
  });

  // Mock metrics data
  const [metrics] = useState({
    revenue: 125000,
    investment: 45000,
    profit: 80000,
    commission: 12500,
    roi: 177.8,
  });

  // Mock online users data
  const [onlineUsersData] = useState([
    { name: 'Mobile', value: 45, color: '#3b82f6' },
    { name: 'Desktop', value: 35, color: '#06b6d4' },
    { name: 'Tablet', value: 20, color: '#8b5cf6' },
  ]);

  // Mock top countries data
  const [topCountries] = useState([
    { country: 'Brasil', visits: 12500, flag: '🇧🇷', percentage: 45 },
    { country: 'Estados Unidos', visits: 8200, flag: '🇺🇸', percentage: 30 },
    { country: 'Argentina', visits: 3400, flag: '🇦🇷', percentage: 12 },
    { country: 'México', visits: 2100, flag: '🇲🇽', percentage: 8 },
    { country: 'Chile', visits: 1300, flag: '🇨🇱', percentage: 5 },
  ]);

  // Mock daily performance data
  const [dailyData] = useState<DailyData[]>([
    {
      date: '2024-12-01',
      day: 'Dom',
      revenue: 8500,
      investment: 3200,
      profit: 5300,
      commission: 850,
      roi: 165.6,
      variation: 12.5,
      accumulated: 8500,
    },
    {
      date: '2024-12-02',
      day: 'Seg',
      revenue: 9200,
      investment: 3400,
      profit: 5800,
      commission: 920,
      roi: 170.6,
      variation: 8.2,
      accumulated: 17700,
    },
    {
      date: '2024-12-03',
      day: 'Ter',
      revenue: 8800,
      investment: 3100,
      profit: 5700,
      commission: 880,
      roi: 183.9,
      variation: -4.3,
      accumulated: 26500,
    },
    {
      date: '2024-12-04',
      day: 'Qua',
      revenue: 9500,
      investment: 3600,
      profit: 5900,
      commission: 950,
      roi: 163.9,
      variation: 8.0,
      accumulated: 36000,
    },
    {
      date: '2024-12-05',
      day: 'Qui',
      revenue: 10200,
      investment: 3800,
      profit: 6400,
      commission: 1020,
      roi: 168.4,
      variation: 7.4,
      accumulated: 46200,
    },
    {
      date: '2024-12-06',
      day: 'Sex',
      revenue: 9800,
      investment: 3500,
      profit: 6300,
      commission: 980,
      roi: 180.0,
      variation: -3.9,
      accumulated: 56000,
    },
    {
      date: '2024-12-07',
      day: 'Sáb',
      revenue: 7200,
      investment: 2800,
      profit: 4400,
      commission: 720,
      roi: 157.1,
      variation: -26.5,
      accumulated: 63200,
    },
    {
      date: '2024-12-08',
      day: 'Dom',
      revenue: 8100,
      investment: 3000,
      profit: 5100,
      commission: 810,
      roi: 170.0,
      variation: 12.5,
      accumulated: 71300,
    },
    {
      date: '2024-12-09',
      day: 'Seg',
      revenue: 9600,
      investment: 3700,
      profit: 5900,
      commission: 960,
      roi: 159.5,
      variation: 18.5,
      accumulated: 80900,
    },
    {
      date: '2024-12-10',
      day: 'Ter',
      revenue: 10500,
      investment: 4000,
      profit: 6500,
      commission: 1050,
      roi: 162.5,
      variation: 9.4,
      accumulated: 91400,
    },
    {
      date: '2024-12-11',
      day: 'Qua',
      revenue: 9900,
      investment: 3600,
      profit: 6300,
      commission: 990,
      roi: 175.0,
      variation: -5.7,
      accumulated: 101300,
    },
    {
      date: '2024-12-12',
      day: 'Qui',
      revenue: 11200,
      investment: 4200,
      profit: 7000,
      commission: 1120,
      roi: 166.7,
      variation: 13.1,
      accumulated: 112500,
    },
    {
      date: '2024-12-13',
      day: 'Sex',
      revenue: 10800,
      investment: 4000,
      profit: 6800,
      commission: 1080,
      roi: 170.0,
      variation: -3.6,
      accumulated: 123300,
    },
    {
      date: '2024-12-14',
      day: 'Sáb',
      revenue: 8500,
      investment: 3200,
      profit: 5300,
      commission: 850,
      roi: 165.6,
      variation: -21.3,
      accumulated: 131800,
    },
    {
      date: '2024-12-15',
      day: 'Dom',
      revenue: 9200,
      investment: 3400,
      profit: 5800,
      commission: 920,
      roi: 170.6,
      variation: 8.2,
      accumulated: 141000,
    },
  ]);

  // Mock projects data with enhanced fields
  const [projects] = useState<Project[]>([
    {
      id: '1',
      name: 'Campanha Black Friday',
      status: 'active',
      revenue: 85000,
      spent: 42500,
      profit: 42500,
      roi: 100.0,
      commission: 8500,
      cpr: 2.35,
      deadline: '2024-12-30',
      priority: 'high',
      cover:
        'https://images.pexels.com/photos/5632402/pexels-photo-5632402.jpeg?auto=compress&cs=tinysrgb&w=400',
      description:
        'Campanha estratégica para o período de Black Friday com foco em conversões e ROI otimizado.',
    },
    {
      id: '2',
      name: 'Redesign Website',
      status: 'active',
      revenue: 45000,
      spent: 18000,
      profit: 27000,
      roi: 150.0,
      commission: 4500,
      cpr: 1.85,
      deadline: '2025-01-15',
      priority: 'medium',
      cover:
        'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=400',
      description:
        'Redesign completo do website com foco em UX/UI e otimização de conversões.',
    },
    {
      id: '3',
      name: 'SEO Optimization',
      status: 'completed',
      revenue: 32000,
      spent: 14500,
      profit: 17500,
      roi: 120.7,
      commission: 3200,
      cpr: 1.95,
      deadline: '2024-11-30',
      priority: 'medium',
      cover:
        'https://images.pexels.com/photos/270637/pexels-photo-270637.jpeg?auto=compress&cs=tinysrgb&w=400',
      description:
        'Otimização completa de SEO para melhorar o ranking nos motores de busca.',
    },
    {
      id: '4',
      name: 'Social Media Strategy',
      status: 'paused',
      revenue: 8000,
      spent: 6000,
      profit: 2000,
      roi: 33.3,
      commission: 800,
      cpr: 3.25,
      deadline: '2025-02-28',
      priority: 'low',
      cover:
        'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=400',
      description:
        'Estratégia abrangente para redes sociais com foco em engajamento e brand awareness.',
    },
    {
      id: '5',
      name: 'Email Marketing Campaign',
      status: 'active',
      revenue: 28000,
      spent: 12000,
      profit: 16000,
      roi: 133.3,
      commission: 2800,
      cpr: 1.75,
      deadline: '2025-01-20',
      priority: 'high',
      cover:
        'https://images.pexels.com/photos/4439901/pexels-photo-4439901.jpeg?auto=compress&cs=tinysrgb&w=400',
      description:
        'Campanha de email marketing automatizada com segmentação avançada.',
    },
    {
      id: '6',
      name: 'Influencer Partnership',
      status: 'active',
      revenue: 65000,
      spent: 35000,
      profit: 30000,
      roi: 85.7,
      commission: 6500,
      cpr: 2.15,
      deadline: '2025-02-15',
      priority: 'medium',
      cover:
        'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=400',
      description:
        'Parcerias estratégicas com influenciadores para ampliar o alcance da marca.',
    },
    {
      id: '7',
      name: 'Content Marketing',
      status: 'completed',
      revenue: 22000,
      spent: 8000,
      profit: 14000,
      roi: 175.0,
      commission: 2200,
      cpr: 1.45,
      deadline: '2024-12-01',
      priority: 'low',
      cover:
        'https://images.pexels.com/photos/590016/pexels-photo-590016.jpeg?auto=compress&cs=tinysrgb&w=400',
      description:
        'Estratégia de marketing de conteúdo para educação e engajamento do público.',
    },
    {
      id: '8',
      name: 'PPC Campaign Optimization',
      status: 'active',
      revenue: 95000,
      spent: 55000,
      profit: 40000,
      roi: 72.7,
      commission: 9500,
      cpr: 2.85,
      deadline: '2025-03-10',
      priority: 'high',
      cover:
        'https://images.pexels.com/photos/265087/pexels-photo-265087.jpeg?auto=compress&cs=tinysrgb&w=400',
      description:
        'Otimização avançada de campanhas PPC para maximizar ROI e reduzir custos.',
    },
  ]);

  // Generate mock project daily data with mixed positive, negative, and neutral values
  const generateProjectDailyData = (projectId: string): ProjectDailyData[] => {
    const baseData = dailyData.map((day, index) => {
      // Create more realistic variations with positive, negative, and neutral values
      const revenueVariation = (Math.random() - 0.3) * 0.6; // -0.48 to +0.42
      const investmentVariation = (Math.random() - 0.4) * 0.5; // -0.45 to +0.35
      const profitVariation = (Math.random() - 0.2) * 0.8; // -0.36 to +0.44
      const commissionVariation = (Math.random() - 0.25) * 0.7; // -0.425 to +0.375

      const revenue = Math.round(day.revenue * (1 + revenueVariation));
      const investment = Math.round(day.investment * (1 + investmentVariation));
      const profit = Math.round(day.profit * (1 + profitVariation));
      const commission = Math.round(day.commission * (1 + commissionVariation));

      // ROI calculation with possibility of negative values
      const roi =
        investment > 0 ? ((profit - investment) / investment) * 100 : 0;

      return {
        date: day.date,
        day: day.day,
        revenue,
        investment,
        profit,
        commission,
        roi: Math.round(roi * 100) / 100,
        variation: Math.round((Math.random() - 0.5) * 60 * 100) / 100, // -30% to +30%
        accumulated: 0, // Will be calculated below
      };
    });

    // Calculate accumulated values (can be negative if losses accumulate)
    let accumulated = 0;
    baseData.forEach((day) => {
      accumulated += day.profit - day.investment;
      day.accumulated = accumulated;
    });

    return baseData;
  };

  const projectsPerPage = 4;
  const totalPages = Math.ceil(projects.length / projectsPerPage);
  const currentProjects = projects.slice(
    currentProjectIndex * projectsPerPage,
    (currentProjectIndex + 1) * projectsPerPage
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

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, []);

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
    return name
      .split(' ')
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
              <AvatarImage
                src={teamData.manager.avatar}
                alt={teamData.manager.name}
              />
              <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                {getInitials(teamData.manager.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {teamData.name}
              </h1>
              <p className="text-muted-foreground">{teamData.description}</p>
              <Badge className="mt-2">{teamData.department}</Badge>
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
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+12.5% vs. período anterior</span>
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
                <div className="flex items-center space-x-1 text-xs text-red-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+8.2% vs. período anterior</span>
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
                <p className="text-2xl font-bold text-purple-600">
                  {formatCurrency(metrics.profit)}
                </p>
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+15.3% vs. período anterior</span>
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
                  Comissão
                </p>
                <p className="text-2xl font-bold text-orange-600">
                  {formatCurrency(metrics.commission)}
                </p>
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+10.1% vs. período anterior</span>
                </div>
              </div>
              <Award className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ROI Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5" />
            <span>ROI - Retorno sobre Investimento</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">ROI Atual</span>
              <span className="text-2xl font-bold text-green-600">
                {formatPercentage(metrics.roi)}
              </span>
            </div>
            <Progress value={Math.min(metrics.roi, 200)} className="h-3" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0%</span>
              <span>Meta: 150%</span>
              <span>200%</span>
            </div>
          </div>
        </CardContent>
      </Card>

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
                    src={teamData.manager.avatar}
                    alt={teamData.manager.name}
                  />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {getInitials(teamData.manager.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
                  <Crown className="h-2.5 w-2.5 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <p className="font-medium">{teamData.manager.name}</p>
                <p className="text-sm text-muted-foreground">
                  {teamData.manager.position}
                </p>
                <div className="flex items-center space-x-4 mt-1 text-xs text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <Mail className="w-3 h-3" />
                    <span>{teamData.manager.email}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Team Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <p className="text-2xl font-bold">{teamData.members.length}</p>
                <p className="text-sm text-muted-foreground">Membros</p>
              </div>
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <p className="text-2xl font-bold">{teamData.performance}%</p>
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
              {teamData.members.map((member) => (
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
                        member.status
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

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Online Users Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="w-5 h-5" />
              <span>Usuários Online</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={onlineUsersData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={60}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {onlineUsersData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center space-x-4 mt-4">
              <div className="flex items-center space-x-1">
                <Smartphone className="w-4 h-4 text-blue-600" />
                <span className="text-xs">Mobile</span>
              </div>
              <div className="flex items-center space-x-1">
                <Monitor className="w-4 h-4 text-cyan-600" />
                <span className="text-xs">Desktop</span>
              </div>
              <div className="flex items-center space-x-1">
                <Tablet className="w-4 h-4 text-purple-600" />
                <span className="text-xs">Tablet</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top Countries */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Globe className="w-5 h-5" />
              <span>Top Países</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topCountries.map((country, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{country.flag}</span>
                    <div>
                      <p className="font-medium">{country.country}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatNumber(country.visits)} visitas
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-24">
                      <Progress value={country.percentage} className="h-2" />
                    </div>
                    <span className="text-sm font-medium w-8">
                      {country.percentage}%
                    </span>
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

                  <div className="text-xs text-muted-foreground">
                    Prazo:{' '}
                    {format(new Date(project.deadline), 'dd/MM/yyyy', {
                      locale: ptBR,
                    })}
                  </div>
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
                      selectedProject.roi
                    )}`}
                  >
                    {selectedProject.roi >= 0 ? '+' : ''}
                    {formatPercentage(selectedProject.roi)}
                  </p>
                </div>
                <div className="p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">Prazo</p>
                  <p className="text-lg font-bold">
                    {format(new Date(selectedProject.deadline), 'dd/MM/yyyy', {
                      locale: ptBR,
                    })}
                  </p>
                </div>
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
                              row.accumulated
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
