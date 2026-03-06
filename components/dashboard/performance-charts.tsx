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
  date?: string;
  data: any;
}

interface DashboardChart {
  key: string;
  title: string;
  type: string;
  labels: string[];
  series: DashboardChartSeries[];
}

const buildChartData = (chart?: DashboardChart) => {
  if (!chart) return [];

  if (Array.isArray(chart.series) && chart.series.length > 0 && chart.series[0].date) {
    const sites = Array.from(new Set(chart.series.map(s => s.name)));

    return chart.labels.map(label => {
      const row: Record<string, number | string> = { label };

      sites.forEach(site => {
        const serie = chart.series.find(s => s.name === site && s.date === label);
        row[site] = serie ? serie.data : 0;
      });

      return row;
    });
  }

  return chart.labels.map((label, index) => {
    const row: Record<string, number | string> = { label };

    chart.series.forEach((serie) => {
      row[serie.name] = Array.isArray(serie.data)
        ? serie.data[index] ?? 0
        : serie.data ?? 0;
    });

    return row;
  });
};



// 🆕 NOVA FUNÇÃO PARA O GRAFICO DE RECEITA/INVESTIMENTO
const buildCompareChartData = (chart?: DashboardChart) => {
  if (!chart) return [];

  const data: Record<string, any> = {};

  chart.series.forEach((serie: any) => {
    const label = serie.date;

    if (!data[label]) {
      data[label] = {
        label,
        revenue: 0,
        investment: 0,
      };
    }

    data[label].revenue += serie.data?.revenue ?? 0;
    data[label].investment += serie.data?.investment ?? 0;
  });

  return Object.values(data);
};





const formatLabelDate = (value: string) => {
  if (!value) return '';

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
    (chart) => chart.key === 'comparativo_sites_investimento_x_receita'
  );

  const lucroChart = charts.find(
    (chart) => chart.key === 'comparativo_sites_lucro'
  );


  const roiData = buildChartData(roiChart);

  // 🆕 usando função nova
  const compareData = buildCompareChartData(compareChart);

  const lucroData = buildChartData(lucroChart);


  const colors = ['#3b82f6', '#06b6d4', '#8b5cf6', '#f59e0b', '#ef4444'];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="chart-tooltip">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {formatNumber(entry.value)}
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

                  {roiChart &&
                    Array.from(new Set(roiChart.series.map(s => s.name))).map((site, index) => (
                      <Area
                        key={site}
                        type="monotone"
                        dataKey={site}
                        stackId="1"
                        stroke={colors[index % colors.length]}
                        fill={colors[index % colors.length]}
                        fillOpacity={0.6}
                        name={site}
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
              <CardTitle>
                Comparativos dos sites em receita e investimento
              </CardTitle>
            </CardHeader>

            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={compareData}>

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

                  <Bar dataKey="revenue" name="Receita" fill="#22c55e" />

                  <Bar dataKey="investment" name="Investimento" fill="#ef4444" />

                </BarChart>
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

                  {lucroChart &&
                    Array.from(new Set(lucroChart.series.map(s => s.name))).map((site, index) => (
                      <Line
                        key={site}
                        type="monotone"
                        dataKey={site}
                        stroke={colors[index % colors.length]}
                        strokeWidth={2}
                        name={site}
                      />
                    ))}

                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}