'use client';

import { useState, useEffect } from 'react';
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
import { generateMockCampaignData, type CampaignData } from '@/lib/mock-data';
import {
  formatCurrency,
  formatNumber,
  formatPercentage,
  getStatusColor,
  getChannelColor,
} from '@/lib/utils';
import {
  Search,
  MoreHorizontal,
  ArrowUpDown,
  Download,
  Eye,
  Edit,
  Pause,
  Play,
  Trash,
} from 'lucide-react';
import { toast } from 'sonner';
import CampaignDetails from './campaign-details';
import CampaignEdit from './campaign-edit';

export default function CampaignsTable() {
  const [campaignData, setCampaignData] = useState<CampaignData[]>([]);
  const [filteredData, setFilteredData] = useState<CampaignData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortColumn, setSortColumn] = useState<keyof CampaignData>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    null
  );
  const [currentView, setCurrentView] = useState<'list' | 'details' | 'edit'>(
    'list'
  );
  const itemsPerPage = 10;

  useEffect(() => {
    setTimeout(() => {
      const data = generateMockCampaignData();
      setCampaignData(data);
      setFilteredData(data);
      setLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    let filtered = campaignData.filter(
      (campaign) =>
        campaign.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        campaign.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
        campaign.channel.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Sort data
    filtered.sort((a, b) => {
      const aValue = a[sortColumn];
      const bValue = b[sortColumn];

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

  const handleSort = (column: keyof CampaignData) => {
    if (column === sortColumn) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handleAction = (action: string, campaign: CampaignData) => {
    if (action === 'visualizar') {
      setSelectedCampaignId(campaign.id);
      setCurrentView('details');
    } else if (action === 'editar') {
      setSelectedCampaignId(campaign.id);
      setCurrentView('edit');
    } else {
      toast.success(`Ação "${action}" executada para ${campaign.name}`);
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
            <div className="min-w-[1200px]">
              <Table className="table-zebra">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[250px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('name')}
                        className="h-auto p-0 font-medium"
                      >
                        Campanha
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="w-[120px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('channel')}
                        className="h-auto p-0 font-medium"
                      >
                        Canal
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="w-[140px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('client')}
                        className="h-auto p-0 font-medium"
                      >
                        Cliente
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="w-[100px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('status')}
                        className="h-auto p-0 font-medium"
                      >
                        Status
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="text-right w-[120px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('impressions')}
                        className="h-auto p-0 font-medium"
                      >
                        Impressões
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="text-right w-[100px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('clicks')}
                        className="h-auto p-0 font-medium"
                      >
                        Cliques
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="text-right w-[80px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('ctr')}
                        className="h-auto p-0 font-medium"
                      >
                        CTR
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="text-right w-[100px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('cost')}
                        className="h-auto p-0 font-medium"
                      >
                        Custo
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="text-right w-[100px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('conversions')}
                        className="h-auto p-0 font-medium"
                      >
                        Conversões
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="text-right w-[80px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort('roi')}
                        className="h-auto p-0 font-medium"
                      >
                        ROI
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="w-[60px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedData.map((campaign) => (
                    <TableRow key={campaign.id}>
                      <TableCell className="font-medium">
                        <div className="min-w-0">
                          <div className="font-medium truncate">
                            {campaign.name}
                          </div>
                          <div className="text-sm text-muted-foreground whitespace-nowrap">
                            {new Date(campaign.date).toLocaleDateString(
                              'pt-BR'
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={`${getChannelColor(
                            campaign.channel
                          )} whitespace-nowrap`}
                        >
                          {campaign.channel === 'google'
                            ? 'Google Ads'
                            : 'Facebook Ads'}
                        </Badge>
                      </TableCell>
                      <TableCell className="truncate">
                        {campaign.client}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={`${getStatusColor(
                            campaign.status
                          )} whitespace-nowrap`}
                        >
                          {campaign.status === 'active'
                            ? 'Ativo'
                            : campaign.status === 'paused'
                            ? 'Pausado'
                            : 'Finalizado'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        {formatNumber(campaign.impressions)}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        {formatNumber(campaign.clicks)}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        {formatPercentage(campaign.ctr)}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        {formatCurrency(campaign.cost)}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        {formatNumber(campaign.conversions)}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <span
                          className={
                            campaign.roi >= 0
                              ? 'text-green-600'
                              : 'text-red-600'
                          }
                        >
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
                            {campaign.status === 'active' ? (
                              <DropdownMenuItem
                                onClick={() => handleAction('pausar', campaign)}
                              >
                                <Pause className="mr-2 h-4 w-4" />
                                Pausar
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                onClick={() => handleAction('ativar', campaign)}
                              >
                                <Play className="mr-2 h-4 w-4" />
                                Ativar
                              </DropdownMenuItem>
                            )}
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
                  ))}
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
