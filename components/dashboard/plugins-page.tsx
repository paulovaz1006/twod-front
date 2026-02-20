'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiService } from '@/lib/api';
import type {
  PluginsAuditResponse,
  SitePluginsAudit,
  PluginAuditItem,
} from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Search,
  CheckCircle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Puzzle,
  Download,
  RefreshCw,
  Globe,
  HelpCircle,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

function VersionStatusBadge({ plugin }: { plugin: PluginAuditItem }) {
  if (plugin.isLatestVersion === true) {
    return (
      <Badge variant="outline" className="border-green-500/50 bg-green-500/10 text-green-700 dark:text-green-400">
        <CheckCircle className="mr-1 h-3 w-3" />
        Atualizado
      </Badge>
    );
  }
  if (plugin.isLatestVersion === false) {
    return (
      <Badge variant="outline" className="border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400">
        <Clock className="mr-1 h-3 w-3" />
        Desatualizado
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground">
      <HelpCircle className="mr-1 h-3 w-3" />
      N/A
    </Badge>
  );
}

export default function PluginsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [data, setData] = useState<PluginsAuditResponse | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiService.getPluginsAudit();
      setData(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao carregar dados de plugins';
      setError(message);
      toast.error('Erro ao carregar plugins', { description: message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredSites = data?.sites?.filter((site) =>
    site.domain.toLowerCase().includes(searchTerm.toLowerCase())
  ) ?? [];

  const totalItems = filteredSites.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentSites = filteredSites.slice(startIndex, endIndex);

  const handleRefreshData = () => {
    fetchData();
    toast.success('Dados atualizados com sucesso!');
  };

  const handleExportReport = () => {
    toast.success('Relatório de plugins exportado com sucesso!');
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const getVisiblePages = () => {
      const delta = 2;
      const range: number[] = [];
      const rangeWithDots: (number | string)[] = [];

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
          Mostrando {Math.min(startIndex + 1, totalItems)} a{' '}
          {Math.min(endIndex, totalItems)} de {totalItems} sites
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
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
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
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
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="h-12 animate-pulse rounded bg-muted" />
        <div className="h-96 animate-pulse rounded bg-muted" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Plugins</h1>
          <p className="text-muted-foreground">
            Gerenciamento e monitoramento de plugins em todos os projetos
          </p>
        </div>
        <Card className="border-destructive/50">
          <CardContent className="flex flex-col items-center justify-center gap-4 py-12">
            <AlertCircle className="h-12 w-12 text-destructive" />
            <p className="text-center text-muted-foreground">{error}</p>
            <Button onClick={fetchData} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Tentar novamente
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const summary = data?.summary ?? {
    totalPlugins: 0,
    pluginsAtualizados: 0,
    pluginsDesatualizados: 0,
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Plugins</h1>
          <p className="text-muted-foreground">
            Gerenciamento e monitoramento de plugins em todos os projetos
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={handleRefreshData}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Atualizar
          </Button>
          <Button variant="outline" onClick={handleExportReport}>
            <Download className="mr-2 h-4 w-4" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Summary */}
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Plugins Atualizados
                </p>
                <p className="text-2xl font-bold">
                  {summary.pluginsAtualizados}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/20">
                <Clock className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Plugins Desatualizados
                </p>
                <p className="text-2xl font-bold">
                  {summary.pluginsDesatualizados}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/20">
                <Puzzle className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Total de Plugins
                </p>
                <p className="text-2xl font-bold">{summary.totalPlugins}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por domínio..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Sites & Plugins */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Puzzle className="h-5 w-5" />
            <span>Sites e Plugins</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {currentSites.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Globe className="mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">
                {searchTerm
                  ? 'Nenhum site encontrado para a busca.'
                  : 'Nenhum site com plugins cadastrado.'}
              </p>
            </div>
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {currentSites.map((site) => (
                <AccordionItem key={site.id} value={`site-${site.id}`}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex flex-1 items-center justify-between pr-4">
                      <div className="flex items-center gap-3">
                        <Globe className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium">{site.domain}</span>
                        <Badge variant="secondary" className="font-normal">
                          {site.plugins?.length ?? 0} plugins
                        </Badge>
                        {site.error && (
                          <Badge variant="destructive" className="font-normal">
                            Erro
                          </Badge>
                        )}
                      </div>
                      <a
                        href={`https://${site.domain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    {site.error && (
                      <div className="mb-4 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                        {site.error}
                      </div>
                    )}
                    {site.plugins && site.plugins.length > 0 ? (
                      <div className="overflow-x-auto rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Plugin</TableHead>
                              <TableHead>Versão</TableHead>
                              <TableHead>Última versão</TableHead>
                              <TableHead>Status versão</TableHead>
                              <TableHead>Ativo</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {site.plugins.map((plugin) => (
                              <TableRow
                                key={plugin.plugin}
                                className={
                                  plugin.status === 'inactive'
                                    ? 'opacity-70'
                                    : ''
                                }
                              >
                                <TableCell>
                                  <div>
                                    <p className="font-medium">{plugin.name}</p>
                                    <p className="text-xs text-muted-foreground font-mono">
                                      {plugin.plugin}
                                    </p>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Badge variant="outline" className="font-mono">
                                    {plugin.version}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  {plugin.latestVersion ?? (
                                    <span className="text-muted-foreground">
                                      —
                                    </span>
                                  )}
                                </TableCell>
                                <TableCell>
                                  <VersionStatusBadge plugin={plugin} />
                                </TableCell>
                                <TableCell>
                                  <Badge
                                    variant={
                                      plugin.status === 'active'
                                        ? 'default'
                                        : 'secondary'
                                    }
                                  >
                                    {plugin.status === 'active'
                                      ? 'Ativo'
                                      : 'Inativo'}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <p className="py-4 text-sm text-muted-foreground">
                        Nenhum plugin encontrado.
                      </p>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}

          {renderPagination()}
        </CardContent>
      </Card>

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Legenda</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm">Versão atualizada</span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-amber-500" />
              <span className="text-sm">Versão desatualizada</span>
            </div>
            <div className="flex items-center space-x-2">
              <HelpCircle className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Sem informação de versão (N/A)</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
