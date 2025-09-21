'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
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
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  ArrowLeft,
  Edit,
  Play,
  Pause,
  Copy,
  Download,
  Calendar,
  Target,
  Eye,
  MousePointer,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  Globe,
  Smartphone,
  Monitor,
  MapPin,
  Clock,
  BarChart3,
  Activity,
} from 'lucide-react';
import {
  formatCurrency,
  formatNumber,
  formatPercentage,
  getStatusColor,
  getChannelColor,
} from '@/lib/utils';
import { type CampaignData } from '@/lib/mock-data';
import { toast } from 'sonner';

interface CampaignDetailsProps {
  campaignId: string;
  onBack: () => void;
  onEdit?: () => void;
}

export default function CampaignDetails({
  campaignId,
  onBack,
  onEdit,
}: CampaignDetailsProps) {
  const [loading, setLoading] = useState(true);
  const [campaign, setCampaign] = useState<CampaignData | null>(null);

  // Mock detailed campaign data
  const [campaignDetails] = useState({
    id: campaignId,
    name: 'Google Search Brand 3',
    channel: 'google' as const,
    client: 'Empresa A',
    status: 'active' as const,
    impressions: 45230,
    clicks: 2156,
    conversions: 89,
    cost: 1250.75,
    date: '2024-12-15',
    ctr: 4.77,
    cpc: 0.58,
    cpa: 14.05,
    roi: 185.3,
    // Additional details
    startDate: '2024-12-01',
    endDate: '2024-12-31',
    budget: 2000,
    budgetUsed: 1250.75,
    objective: 'Conversões',
    targetAudience: 'Adultos 25-45 anos interessados em tecnologia',
    keywords: [
      'marketing digital',
      'agência marketing',
      'campanhas online',
      'google ads',
    ],
    locations: ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte'],
    devices: {
      desktop: 45,
      mobile: 40,
      tablet: 15,
    },
    ageGroups: {
      '18-24': 15,
      '25-34': 35,
      '35-44': 30,
      '45-54': 15,
      '55+': 5,
    },
    gender: {
      male: 55,
      female: 45,
    },
  });

  // Performance data for charts
  const [performanceData] = useState([
    {
      date: '01/12',
      impressions: 1200,
      clicks: 58,
      conversions: 3,
      cost: 35.5,
    },
    {
      date: '02/12',
      impressions: 1450,
      clicks: 72,
      conversions: 4,
      cost: 42.8,
    },
    {
      date: '03/12',
      impressions: 1680,
      clicks: 89,
      conversions: 5,
      cost: 51.2,
    },
    {
      date: '04/12',
      impressions: 1520,
      clicks: 76,
      conversions: 4,
      cost: 44.6,
    },
    {
      date: '05/12',
      impressions: 1890,
      clicks: 95,
      conversions: 6,
      cost: 55.3,
    },
    {
      date: '06/12',
      impressions: 2100,
      clicks: 105,
      conversions: 7,
      cost: 61.8,
    },
    {
      date: '07/12',
      impressions: 1950,
      clicks: 98,
      conversions: 6,
      cost: 57.4,
    },
    {
      date: '08/12',
      impressions: 2250,
      clicks: 112,
      conversions: 8,
      cost: 65.2,
    },
    {
      date: '09/12',
      impressions: 2180,
      clicks: 108,
      conversions: 7,
      cost: 63.1,
    },
    {
      date: '10/12',
      impressions: 2350,
      clicks: 118,
      conversions: 9,
      cost: 68.9,
    },
    {
      date: '11/12',
      impressions: 2420,
      clicks: 125,
      conversions: 8,
      cost: 72.5,
    },
    {
      date: '12/12',
      impressions: 2580,
      clicks: 135,
      conversions: 10,
      cost: 78.3,
    },
    {
      date: '13/12',
      impressions: 2650,
      clicks: 142,
      conversions: 11,
      cost: 82.6,
    },
    {
      date: '14/12',
      impressions: 2480,
      clicks: 128,
      conversions: 9,
      cost: 74.2,
    },
    {
      date: '15/12',
      impressions: 2720,
      clicks: 148,
      conversions: 12,
      cost: 86.4,
    },
  ]);

  const [keywordData] = useState([
    {
      keyword: 'marketing digital',
      impressions: 12500,
      clicks: 580,
      ctr: 4.64,
      cpc: 0.62,
      conversions: 25,
    },
    {
      keyword: 'agência marketing',
      impressions: 8900,
      clicks: 420,
      ctr: 4.72,
      cpc: 0.55,
      conversions: 18,
    },
    {
      keyword: 'campanhas online',
      impressions: 6800,
      clicks: 310,
      ctr: 4.56,
      cpc: 0.58,
      conversions: 14,
    },
    {
      keyword: 'google ads',
      impressions: 5200,
      clicks: 245,
      ctr: 4.71,
      cpc: 0.6,
      conversions: 12,
    },
    {
      keyword: 'publicidade digital',
      impressions: 4100,
      clicks: 195,
      ctr: 4.76,
      cpc: 0.57,
      conversions: 8,
    },
  ]);

  const deviceColors = ['#3b82f6', '#06b6d4', '#8b5cf6'];
  const ageColors = ['#f59e0b', '#ef4444', '#3b82f6', '#06b6d4', '#8b5cf6'];

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, []);

  const handleAction = (action: string) => {
    if (action === 'editar' && onEdit) {
      onEdit();
    } else {
      toast.success(`Ação "${action}" executada para a campanha`);
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="chart-tooltip">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}:{' '}
              {entry.dataKey === 'cost'
                ? formatCurrency(entry.value)
                : formatNumber(entry.value)}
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-bold tracking-tight">
                {campaignDetails.name}
              </h1>
              <Badge className={getChannelColor(campaignDetails.channel)}>
                {campaignDetails.channel === 'google'
                  ? 'Google Ads'
                  : 'Facebook Ads'}
              </Badge>
              <Badge className={getStatusColor(campaignDetails.status)}>
                {campaignDetails.status === 'active'
                  ? 'Ativo'
                  : campaignDetails.status === 'paused'
                  ? 'Pausado'
                  : 'Finalizado'}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1">
              Cliente: {campaignDetails.client} • {campaignDetails.objective}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={() => handleAction('duplicar')}>
            <Copy className="w-4 h-4 mr-2" />
            Duplicar
          </Button>
          <Button variant="outline" onClick={() => handleAction('exportar')}>
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          {campaignDetails.status === 'active' ? (
            <Button variant="outline" onClick={() => handleAction('pausar')}>
              <Pause className="w-4 h-4 mr-2" />
              Pausar
            </Button>
          ) : (
            <Button variant="outline" onClick={() => handleAction('ativar')}>
              <Play className="w-4 h-4 mr-2" />
              Ativar
            </Button>
          )}
          <Button onClick={() => handleAction('editar')}>
            <Edit className="w-4 h-4 mr-2" />
            Editar
          </Button>
        </div>
      </div>

      {/* Campaign Info Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Período
                </p>
                <div className="flex items-center space-x-1 mt-1">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">
                    {new Date(campaignDetails.startDate).toLocaleDateString(
                      'pt-BR'
                    )}{' '}
                    -{' '}
                    {new Date(campaignDetails.endDate).toLocaleDateString(
                      'pt-BR'
                    )}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Orçamento
                </p>
                <p className="text-2xl font-bold">
                  {formatCurrency(campaignDetails.budget)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Usado: {formatCurrency(campaignDetails.budgetUsed)} (
                  {(
                    (campaignDetails.budgetUsed / campaignDetails.budget) *
                    100
                  ).toFixed(1)}
                  %)
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Público-alvo
                </p>
                <p className="text-sm font-medium">
                  {campaignDetails.targetAudience}
                </p>
                <div className="flex items-center space-x-1 mt-1">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {campaignDetails.locations.length} localização(ões)
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">ROI</p>
                <div className="flex items-center space-x-2">
                  <p className="text-2xl font-bold text-green-600">
                    {formatPercentage(campaignDetails.roi)}
                  </p>
                  <TrendingUp className="w-5 h-5 text-green-500" />
                </div>
                <p className="text-xs text-muted-foreground">vs. meta: 150%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="metric-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Impressões
                </p>
                <p className="text-2xl font-bold">
                  {formatNumber(campaignDetails.impressions)}
                </p>
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+12.5% vs. período anterior</span>
                </div>
              </div>
              <Eye className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Cliques
                </p>
                <p className="text-2xl font-bold">
                  {formatNumber(campaignDetails.clicks)}
                </p>
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+8.2% vs. período anterior</span>
                </div>
              </div>
              <MousePointer className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Conversões
                </p>
                <p className="text-2xl font-bold">
                  {formatNumber(campaignDetails.conversions)}
                </p>
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+15.3% vs. período anterior</span>
                </div>
              </div>
              <Target className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">CTR</p>
                <p className="text-2xl font-bold">
                  {formatPercentage(campaignDetails.ctr)}
                </p>
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+0.8% vs. período anterior</span>
                </div>
              </div>
              <Activity className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="performance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="keywords">Palavras-chave</TabsTrigger>
          <TabsTrigger value="demographics">Demografia</TabsTrigger>
          <TabsTrigger value="locations">Localização</TabsTrigger>
          <TabsTrigger value="settings">Configurações</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Performance Diária</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="impressions"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      name="Impressões"
                    />
                    <Line
                      type="monotone"
                      dataKey="clicks"
                      stroke="#06b6d4"
                      strokeWidth={2}
                      name="Cliques"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Conversões e Custo</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="conversions"
                      stackId="1"
                      stroke="#8b5cf6"
                      fill="#8b5cf6"
                      fillOpacity={0.6}
                      name="Conversões"
                    />
                    <Area
                      type="monotone"
                      dataKey="cost"
                      stackId="2"
                      stroke="#f59e0b"
                      fill="#f59e0b"
                      fillOpacity={0.6}
                      name="Custo (R$)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Métricas Detalhadas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">CPC Médio</p>
                  <p className="text-2xl font-bold">
                    {formatCurrency(campaignDetails.cpc)}
                  </p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">CPA Médio</p>
                  <p className="text-2xl font-bold">
                    {formatCurrency(campaignDetails.cpa)}
                  </p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Taxa de Conversão
                  </p>
                  <p className="text-2xl font-bold">
                    {(
                      (campaignDetails.conversions / campaignDetails.clicks) *
                      100
                    ).toFixed(2)}
                    %
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="keywords" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance por Palavra-chave</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Palavra-chave</TableHead>
                    <TableHead className="text-right">Impressões</TableHead>
                    <TableHead className="text-right">Cliques</TableHead>
                    <TableHead className="text-right">CTR</TableHead>
                    <TableHead className="text-right">CPC</TableHead>
                    <TableHead className="text-right">Conversões</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {keywordData.map((keyword, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">
                        {keyword.keyword}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatNumber(keyword.impressions)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatNumber(keyword.clicks)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatPercentage(keyword.ctr)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(keyword.cpc)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatNumber(keyword.conversions)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="demographics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Dispositivos</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={[
                        {
                          name: 'Desktop',
                          value: campaignDetails.devices.desktop,
                        },
                        {
                          name: 'Mobile',
                          value: campaignDetails.devices.mobile,
                        },
                        {
                          name: 'Tablet',
                          value: campaignDetails.devices.tablet,
                        },
                      ]}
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
                      {Object.entries(campaignDetails.devices).map(
                        (entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={deviceColors[index % deviceColors.length]}
                          />
                        )
                      )}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Faixa Etária</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart
                    data={Object.entries(campaignDetails.ageGroups).map(
                      ([age, value]) => ({ age, value })
                    )}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="age" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip
                      formatter={(value) => [`${value}%`, 'Porcentagem']}
                    />
                    <Bar dataKey="value" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Gênero</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Masculino</span>
                    <span className="font-medium">
                      {campaignDetails.gender.male}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${campaignDetails.gender.male}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Feminino</span>
                    <span className="font-medium">
                      {campaignDetails.gender.female}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-pink-600 h-2 rounded-full"
                      style={{ width: `${campaignDetails.gender.female}%` }}
                    ></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="locations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Localizações Segmentadas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {campaignDetails.locations.map((location, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 p-4 border rounded-lg"
                  >
                    <MapPin className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{location}</p>
                      <p className="text-sm text-muted-foreground">Ativo</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Configurações da Campanha</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Objetivo</span>
                  <span className="text-sm">{campaignDetails.objective}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Tipo de Lance</span>
                  <span className="text-sm">CPC Manual</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Lance Máximo</span>
                  <span className="text-sm">R$ 1,50</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Orçamento Diário</span>
                  <span className="text-sm">
                    {formatCurrency(campaignDetails.budget / 30)}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Palavras-chave</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {campaignDetails.keywords.map((keyword, index) => (
                    <Badge key={index} variant="outline" className="mr-2 mb-2">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
