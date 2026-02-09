'use client';

import { useState, useEffect, useRef } from 'react';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { type CampaignMetric } from '@/lib/api';
import { useApi } from '@/hooks/use-api';
import {
  formatCurrency,
  formatNumber,
  formatPercentage,
  isFacebookUrl,
  getPercentageColor,
  getProfitColor,
} from '@/lib/utils';
import {
  Search,
  MoreHorizontal,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Eye,
  Edit,
  Trash,
  Facebook,
} from 'lucide-react';
import { toast } from 'sonner';
import CampaignDetails from './campaign-details';
import CampaignEdit from './campaign-edit';

export default function CampaignsTable() {
  const [campaignData, setCampaignData] = useState<CampaignMetric[]>([]);
  const [filteredData, setFilteredData] = useState<CampaignMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortColumn, setSortColumn] = useState<keyof CampaignMetric | 'activeViewValue'>('id');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    null
  );
  const [currentView, setCurrentView] = useState<'list' | 'details' | 'edit'>(
    'list'
  );
  const itemsPerPage = 10;
  const loadingRef = useRef(false);
  const { getCampaignMetrics, isAuthenticated } = useApi();

  // Helper function to calculate activeViewValue from countries
  const calculateActiveViewValue = (campaign: CampaignMetric): number => {
    if (typeof campaign.activeViewValue === 'number') {
      return campaign.activeViewValue;
    }
    if (!campaign.countries || campaign.countries.length === 0) return 0;
    return campaign.countries.reduce(
      (sum, country) => sum + (Number(country.activeViewValue) || 0),
      0
    );
  };

  // Helper function to calculate profit percentage
  const calculateProfitPercentage = (campaign: CampaignMetric): number => {
    if (!campaign.totalInvestment || campaign.totalInvestment === 0) return 0;
    return (campaign.profit / campaign.totalInvestment) * 100;
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const loadCampaignData = async () => {
      if (loadingRef.current) return;

      try {
        setLoading(true);
        setError(null);
        loadingRef.current = true;

        const response = await getCampaignMetrics();
        const data = response.data || [];
        setCampaignData(data);
        setFilteredData(data);
      } catch (err) {
        console.error('Error loading campaign data:', err);
        setError('Erro ao carregar dados das campanhas');
        toast.error('Erro ao carregar dados', {
          description: 'Não foi possível carregar os dados das campanhas',
        });
      } finally {
        setLoading(false);
        loadingRef.current = false;
      }
    };

    loadCampaignData();
  }, [isAuthenticated, getCampaignMetrics]);

  useEffect(() => {
    let filtered = campaignData.filter(
      (campaign) =>
        campaign.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (campaign.url?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
        campaign.segment.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Sort data
    filtered.sort((a, b) => {
      let aValue: string | number | undefined;
      let bValue: string | number | undefined;

      if (sortColumn === 'activeViewValue') {
        aValue = calculateActiveViewValue(a);
        bValue = calculateActiveViewValue(b);
      } else {
        const aRaw = a[sortColumn] as unknown;
        const bRaw = b[sortColumn] as unknown;
        // Only use values that are string or number (exclude arrays/objects)
        aValue = typeof aRaw === 'string' || typeof aRaw === 'number' ? aRaw : undefined;
        bValue = typeof bRaw === 'string' || typeof bRaw === 'number' ? bRaw : undefined;
      }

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

    setFilteredData(filtered);
    setCurrentPage(1);
  }, [campaignData, searchTerm, sortColumn, sortDirection]);

  const handleSort = (column: keyof CampaignMetric | 'activeViewValue') => {
    if (column === sortColumn) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (column: keyof CampaignMetric | 'activeViewValue') => {
    if (sortColumn !== column) return null;
    return sortDirection === 'asc' ? (
      <ArrowUp className="ml-2 h-4 w-4" />
    ) : (
      <ArrowDown className="ml-2 h-4 w-4" />
    );
  };

  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handleAction = (action: string, campaign: CampaignMetric) => {
    if (action === 'visualizar') {
      setSelectedCampaignId(campaign.id);
      setCurrentView('details');
    } else if (action === 'editar') {
      setSelectedCampaignId(campaign.id);
      setCurrentView('edit');
    } else {
      toast.success(`Ação "${action}" executada para ${campaign.id}`);
    }
  };

  const exportData = () => {
    toast.success('Dados exportados com sucesso!');
  };

  const handleBackToCampaigns = () => {
    setSelectedCampaignId(null);
    setCurrentView('list');
  };

  // If a campaign is selected for details view
  if (currentView === 'details' && selectedCampaignId) {
    return (
      <CampaignDetails
        campaignId={selectedCampaignId}
        onBack={handleBackToCampaigns}
        onEdit={() => setCurrentView('edit')}
      />
    );
  }

  // If a campaign is selected for edit view
  if (currentView === 'edit' && selectedCampaignId) {
    return (
      <CampaignEdit
        campaignId={selectedCampaignId}
        onBack={handleBackToCampaigns}
      />
    );
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Campanhas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 bg-muted rounded loading-skeleton" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Campanhas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-red-600">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campanhas</h1>
          <p className="text-muted-foreground">
            Gerencie e monitore todas as suas campanhas de marketing
          </p>
        </div>
        <Button onClick={exportData}>
          <Download className="w-4 h-4 mr-2" />
          Exportar
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Lista de Campanhas</CardTitle>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar campanhas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-[300px]"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Container com rolagem horizontal apenas para a tabela */}
          <div className="w-full overflow-x-auto">
            <div className="min-w-[1400px]">
              <Table className="table-zebra">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[150px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('id')}
                        className="h-auto p-0 font-medium"
                      >
                        Campanha
                        {getSortIcon('id')}
                      </Button>
                    </TableHead>
                    <TableHead className="w-[200px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('url')}
                        className="h-auto p-0 font-medium"
                      >
                        URL
                        {getSortIcon('url')}
                      </Button>
                    </TableHead>
                    <TableHead className="w-[140px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('segment')}
                        className="h-auto p-0 font-medium"
                      >
                        Nicho
                        {getSortIcon('segment')}
                      </Button>
                    </TableHead>
                    <TableHead className="text-right w-[120px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('impressions')}
                        className="h-auto p-0 font-medium"
                      >
                        Impressões
                        {getSortIcon('impressions')}
                      </Button>
                    </TableHead>
                    <TableHead className="text-right w-[140px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('activeViewValue')}
                        className="h-auto p-0 font-medium"
                      >
                        Valor da ActiveView
                        {getSortIcon('activeViewValue')}
                      </Button>
                    </TableHead>
                    <TableHead className="text-right w-[100px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('ctr')}
                        className="h-auto p-0 font-medium"
                      >
                        CTR
                        {getSortIcon('ctr')}
                      </Button>
                    </TableHead>
                    <TableHead className="text-right w-[100px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('totalInvestment')}
                        className="h-auto p-0 font-medium"
                      >
                        Investimento
                        {getSortIcon('totalInvestment')}
                      </Button>
                    </TableHead>
                    <TableHead className="text-right w-[100px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('profit')}
                        className="h-auto p-0 font-medium"
                      >
                        Lucro
                        {getSortIcon('profit')}
                      </Button>
                    </TableHead>
                    <TableHead className="text-right w-[80px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('roi')}
                        className="h-auto p-0 font-medium"
                      >
                        ROI
                        {getSortIcon('roi')}
                      </Button>
                    </TableHead>
                    <TableHead className="w-[60px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-8">
                        <p className="text-muted-foreground">
                          Nenhuma campanha encontrada
                        </p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedData.map((campaign) => {
                      const activeViewValue = calculateActiveViewValue(campaign);
                      const profitPercentage = calculateProfitPercentage(campaign);
                      const isFacebook = isFacebookUrl(campaign.url);

                      return (
                        <TableRow key={campaign.id}>
                          <TableCell className="font-medium">
                            <div className="min-w-0">
                              <div className="font-medium truncate">
                                {campaign.id}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="max-w-[200px] min-w-0">
                            <div className="flex items-center gap-2">
                              {isFacebook && campaign.url && (
                                <button
                                  onClick={() =>
                                    window.open(campaign.url, '_blank')
                                  }
                                  className="flex-shrink-0 hover:opacity-80 transition-opacity"
                                  aria-label="Abrir URL do Facebook"
                                >
                                  <Facebook className="h-4 w-4 text-blue-600" />
                                </button>
                              )}
                              {campaign.url ? (
                                <a
                                  href={campaign.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="truncate text-sm text-blue-600 hover:underline"
                                  title={campaign.url}
                                >
                                  {campaign.url}
                                </a>
                              ) : (
                                <span className="text-sm text-muted-foreground">
                                  -
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="truncate">
                            {campaign.segment || '-'}
                          </TableCell>
                          <TableCell className="text-right whitespace-nowrap">
                            {formatNumber(campaign.impressions)}
                          </TableCell>
                          <TableCell className="text-right whitespace-nowrap">
                            {formatCurrency(activeViewValue)}
                          </TableCell>
                          <TableCell className="text-right whitespace-nowrap">
                            {formatPercentage(campaign.ctr)}
                          </TableCell>
                          <TableCell className="text-right whitespace-nowrap">
                            {formatCurrency(campaign.totalInvestment)}
                          </TableCell>
                          <TableCell className="text-right whitespace-nowrap">
                            <span className={getProfitColor(campaign.profit)}>
                              {formatCurrency(campaign.profit)}
                            </span>
                          </TableCell>
                          <TableCell className="text-right whitespace-nowrap">
                            <span className={getPercentageColor(campaign.roi)}>
                              {formatPercentage(campaign.roi)}
                            </span>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleAction('visualizar', campaign)
                                  }
                                >
                                  <Eye className="mr-2 h-4 w-4" />
                                  Visualizar
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleAction('editar', campaign)}
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleAction('excluir', campaign)}
                                  className="text-red-600"
                                >
                                  <Trash className="mr-2 h-4 w-4" />
                                  Excluir
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between space-x-2 py-4">
            <div className="text-sm text-muted-foreground">
              Mostrando{' '}
              {Math.min(
                (currentPage - 1) * itemsPerPage + 1,
                filteredData.length
              )}{' '}
              a {Math.min(currentPage * itemsPerPage, filteredData.length)} de{' '}
              {filteredData.length} campanhas
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Anterior
              </Button>
              <div className="flex items-center space-x-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (page) =>
                      page === 1 ||
                      page === totalPages ||
                      Math.abs(page - currentPage) <= 1
                  )
                  .map((page) => (
                    <Button
                      key={page}
                      variant={currentPage === page ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </Button>
                  ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Próxima
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
