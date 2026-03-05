'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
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
import { formatNumber } from '@/lib/utils';

interface PerformanceChartsProps {
  charts: DashboardChart[];
}

interface DashboardChartSeries {
  name: string;
  data: number[];
}

interface DashboardChart {
  key: string;
  title: string;
  type: string;
  labels: string[];
  series: DashboardChartSeries[];
}

const buildChartData = (chart?: DashboardChart) => {
  if (!chart) {
    return [] as Array<Record<string, number | string>>;
  }

  return chart.labels.map((label, index) => {
    const row: Record<string, number | string> = { label };
    chart.series.forEach((serie) => {
      row[serie.name] = serie.data[index] ?? 0;
    });
    return row;
  });
};

const formatLabelDate = (value: string) => {
  if (!value) {
    return '';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const date = new Date(`${value}T12:00:00`);
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  });
};

export default function PerformanceCharts({ charts }: PerformanceChartsProps) {
  const roiChart = charts.find((chart) => chart.key === 'roi_historico');
  const compareChart = charts.find(
    (chart) => chart.key === 'comparativo_sites_faturamento'
  );
  const lucroChart = charts.find(
    (chart) => chart.key === 'comparativo_sites_lucro'
  );

  const roiData = buildChartData(roiChart);
  const compareData = buildChartData(compareChart);
  const lucroData = buildChartData(lucroChart);

  const colors = ['#3b82f6', '#06b6d4', '#8b5cf6', '#f59e0b', '#ef4444'];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="chart-tooltip">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}:{' '}
              {formatNumber(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="roi" className="space-y-4">
        <TabsList>
          <TabsTrigger value="roi">Histórico de ROI</TabsTrigger>
          <TabsTrigger value="receita">Receita e Investimento</TabsTrigger>
          <TabsTrigger value="lucro">Lucro</TabsTrigger>
        </TabsList>

        <TabsContent value="roi" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Histórico de ROI</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={roiData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12 }}
                    interval={0}
                    angle={-90}
                    textAnchor="end"
                    height={80}
                    tickFormatter={formatLabelDate}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  {(roiChart?.series ?? []).map((serie, index) => (
                    <Area
                      key={serie.name}
                      type="monotone"
                      dataKey={serie.name}
                      stackId="1"
                      stroke={colors[index % colors.length]}
                      fill={colors[index % colors.length]}
                      fillOpacity={0.6}
                      name={serie.name}
                    />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="receita" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Comparativos dos sites em receita e investimento</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={compareData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12 }}
                    interval={0}
                    angle={-90}
                    textAnchor="end"
                    height={80}
                    tickFormatter={formatLabelDate}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  {(compareChart?.series ?? []).map((serie, index) => (
                    <Line
                      key={serie.name}
                      type="monotone"
                      dataKey={serie.name}
                      stroke={colors[index % colors.length]}
                      strokeWidth={2}
                      name={serie.name}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lucro" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Comparativo dos sites em lucro</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={lucroData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12 }}
                    interval={0}
                    angle={-90}
                    textAnchor="end"
                    height={80}
                    tickFormatter={formatLabelDate}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  {(lucroChart?.series ?? []).map((serie, index) => (
                    <Line
                      key={serie.name}
                      type="monotone"
                      dataKey={serie.name}
                      stroke={colors[index % colors.length]}
                      strokeWidth={2}
                      name={serie.name}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* <TabsContent value="channel" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Performance por Canal</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={channelData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar
                      dataKey="impressions"
                      fill="#3b82f6"
                      name="Impressões"
                    />
                    <Bar dataKey="clicks" fill="#06b6d4" name="Cliques" />
                    <Bar
                      dataKey="conversions"
                      fill="#8b5cf6"
                      name="Conversões"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Distribuição de Custo por Canal</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={channelData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="cost"
                    >
                      {channelData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={colors[index % colors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value))}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="client" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance por Cliente</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={clientData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={100}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="impressions" fill="#3b82f6" name="Impressões" />
                  <Bar dataKey="clicks" fill="#06b6d4" name="Cliques" />
                  <Bar dataKey="conversions" fill="#8b5cf6" name="Conversões" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent> */}
      </Tabs>
    </div>
  );
}
