'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Download,
  FileText,
  Calendar,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';

export default function ReportsPage() {
  const [generating, setGenerating] = useState(false);

  const handleGenerateReport = async (type: string) => {
    setGenerating(true);

    // Simulate report generation
    await new Promise((resolve) => setTimeout(resolve, 2000));

    toast.success(`Relatório ${type} gerado com sucesso!`, {
      description: 'O arquivo foi salvo em sua pasta de downloads',
    });

    setGenerating(false);
  };

  const recentReports = [
    {
      id: 1,
      name: 'Relatório Mensal - Dezembro 2024',
      type: 'PDF',
      date: '2024-12-15',
      size: '2.3 MB',
      status: 'completed',
    },
    {
      id: 2,
      name: 'Análise de Performance - Q4 2024',
      type: 'Excel',
      date: '2024-12-10',
      size: '1.8 MB',
      status: 'completed',
    },
    {
      id: 3,
      name: 'Relatório Semanal - Semana 50',
      type: 'PDF',
      date: '2024-12-08',
      size: '1.2 MB',
      status: 'completed',
    },
    {
      id: 4,
      name: 'Comparativo de Canais - Novembro',
      type: 'Excel',
      date: '2024-11-30',
      size: '3.1 MB',
      status: 'completed',
    },
  ];

  const alerts = [
    {
      id: 1,
      type: 'warning',
      title: 'CTR abaixo da média',
      description:
        'Campanha "Facebook Awareness 3" está com CTR 40% abaixo da média dos últimos 30 dias',
      date: '2024-12-15',
      campaign: 'Facebook Awareness 3',
    },
    {
      id: 2,
      type: 'danger',
      title: 'Orçamento próximo ao limite',
      description: 'Cliente "Empresa A" utilizou 85% do orçamento mensal',
      date: '2024-12-14',
      campaign: 'Múltiplas campanhas',
    },
    {
      id: 3,
      type: 'info',
      title: 'ROI acima da meta',
      description:
        'Campanha "Google Search Brand" superou a meta de ROI em 23%',
      date: '2024-12-13',
      campaign: 'Google Search Brand',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-muted-foreground">
            Gere relatórios detalhados e acompanhe alertas de performance
          </p>
        </div>
      </div>

      <Tabs defaultValue="generate" className="space-y-4">
        <TabsList>
          <TabsTrigger value="generate">Gerar Relatórios</TabsTrigger>
          <TabsTrigger value="recent">Relatórios Recentes</TabsTrigger>
          <TabsTrigger value="alerts">Alertas</TabsTrigger>
        </TabsList>

        <TabsContent value="generate" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <span>Relatório Executivo</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Visão geral das principais métricas com insights estratégicos
                  para tomada de decisão.
                </p>
                <div className="space-y-2 text-xs text-muted-foreground mb-4">
                  <div>• KPIs principais</div>
                  <div>• Comparativo com período anterior</div>
                  <div>• Recomendações estratégicas</div>
                </div>
                <Button
                  onClick={() => handleGenerateReport('executivo')}
                  disabled={generating}
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Gerar PDF
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <span>Análise de Performance</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Relatório detalhado com métricas específicas de cada campanha
                  e canal.
                </p>
                <div className="space-y-2 text-xs text-muted-foreground mb-4">
                  <div>• Dados por campanha</div>
                  <div>• Métricas detalhadas</div>
                  <div>• Gráficos de performance</div>
                </div>
                <Button
                  onClick={() => handleGenerateReport('performance')}
                  disabled={generating}
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Gerar Excel
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <span>Relatório Personalizado</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Configure período, métricas e formato do relatório de acordo
                  com suas necessidades.
                </p>
                <div className="space-y-2 text-xs text-muted-foreground mb-4">
                  <div>• Período customizável</div>
                  <div>• Métricas selecionáveis</div>
                  <div>• Múltiplos formatos</div>
                </div>
                <Button
                  onClick={() => handleGenerateReport('personalizado')}
                  disabled={generating}
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Configurar
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="recent" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Relatórios Gerados Recentemente</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentReports.map((report) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium">{report.name}</h4>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span>
                            {new Date(report.date).toLocaleDateString('pt-BR')}
                          </span>
                          <span>{report.size}</span>
                          <Badge variant="secondary">{report.type}</Badge>
                        </div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Alertas de Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="flex items-start space-x-4 p-4 border rounded-lg"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        alert.type === 'danger'
                          ? 'bg-red-100 text-red-600'
                          : alert.type === 'warning'
                          ? 'bg-yellow-100 text-yellow-600'
                          : 'bg-blue-100 text-blue-600'
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{alert.title}</h4>
                        <span className="text-sm text-muted-foreground">
                          {new Date(alert.date).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {alert.description}
                      </p>
                      <Badge variant="outline" className="mt-2">
                        {alert.campaign}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
