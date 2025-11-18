'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Pencil, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { apiService, MetaAccounts, MetaCampaignsResponse, MetaIsLogged } from '@/lib/api';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Search,
  Plus,
  MoreHorizontal,
  Edit,
  Trash,
  Ticket,
  AlertCircle,
  Lightbulb,
  Star,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '@/hooks/use-api';

interface TicketData {
  id: string;
  date: string;
  reportedBy: {
    id: string;
    name: string;
    avatar?: string;
  };
  responsible: {
    id: string;
    name: string;
    avatar?: string;
  };
  type: 'problema' | 'sugestao' | 'novidade';
  title: string;
  description: string;
  status: 'finalizado' | 'pendente';
  priority: 'normal' | 'alta' | 'baixa';
}

interface TicketFormData {
  type: string;
  title: string;
  description: string;
}

export interface CampaignMetrics {
  id: string;
  projeto: string;
  gestor: string;
  idPost: string | null;
  paises: string[];
  receita: number;
  investimento: number;
  cpc: number;
  cpr: number | null;
  ctr: number;
  eCPM: number;
  cliques: number;
  resultados: any[];
  impressoes: number;
  viewability: any;
  eficienciaDeTrafego: any;
  lucro: number;
  roi: number;
}

export default function MetaPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [metaAccounts, setMetaAccounts] = useState<MetaAccounts[]>([]);
  const [metaCampaigns, setMetaCampaigns] = useState<MetaCampaignsResponse[]>([]);
  const [metaIsLogged, setMetaIsLogged] = useState<MetaIsLogged>();
  const [selectedAccount, setSelectedAccount] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedData, setEditedData] = useState<any>({});


  const fetchMetaAccounts = async () => {
    const response = await apiService.getMetaAccounts();
    setMetaAccounts(response)
  }

  const fetchMetaIsLogged = async () => {
    const response = await apiService.metaIsLogged();
    setMetaIsLogged(response)
     setLoading(false);
  }

  const fetchMetaCampaigns = async () => {
    const response = await apiService.getMetaCampaigns();
    setMetaCampaigns(response)
  }

//   const handleEdit = (account: any) => {
//   setEditingId(account.account_id);
//   setEditedData({ ...account });
// };

// const handleChange = (field: string, value: string) => {
//   setEditedData((prev: any) => ({ ...prev, [field]: value }));
// };

// const handleSave = async () => {
//   // Chame sua API para salvar aqui
//   // await updateAccount(editedData);

//   // Após salvar:
//   setEditingId(null);
// };


  const fetchAll = async () => {
    setLoading(true);

    try {
      await fetchMetaIsLogged()
      await fetchMetaAccounts()
      //await fetchMetaCampaigns()      
    } catch (error) {
      console.error('Erro ao buscar dados do Meta:', error);
    } finally {
      setLoading(false);
    }
  };

  const requestCampaign = async (accountId: string) => {
    const response = await apiService.fetchMetaCampaignByAccountId('act_'+accountId);
    setMetaCampaigns(response)
  }

  const handleEdit = (campaign: any) => {
  setEditingId(campaign.id);
  setEditedData({ ...campaign });
};

  const handleChange = (field: string, value: string) => {
    setEditedData((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    await apiService.updateCampaign(selectedAccount, editedData); 
    setEditingId(null);
  };

  const handleDelete = async (campaignId: string) => {
    await apiService.deleteCampaign(campaignId); 
  };


  useEffect(() => {
    fetchAll();
  }, []);

  const totalItems = metaAccounts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = metaAccounts.slice(startIndex, endIndex);

  // Pagination component
  const renderPagination = () => {
    const getVisiblePages = () => {
      const delta = 2;
      const range = [];
      const rangeWithDots = [];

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
        <div className="flex items-center space-x-2">
          <span className="text-sm text-muted-foreground">
            Itens por página:
          </span>
          <Select
            value={itemsPerPage.toString()}
            onValueChange={(value) => setItemsPerPage(Number(value))}
          >
            <SelectTrigger className="w-[70px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="text-sm text-muted-foreground">
          Mostrando {Math.min(startIndex + 1, totalItems)} a{' '}
          {Math.min(endIndex, totalItems)} de {totalItems} contas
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
        <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        <div className="h-32 bg-muted rounded loading-skeleton" />
        <div className="h-96 bg-muted rounded loading-skeleton" />
      </div>
    );
  }

  const renderTable = () => {
    if (!metaIsLogged?.valid) {
      return (
         <p>Acesse a aba de configuração dentro do perfil para se logar no meta(facebook) e ver seus dados de campanhas</p>
      )
    }

    if(!metaIsLogged?.valid && metaIsLogged?.status === "unauthorized") {
      return (
         <p>Token expirado, revalide seu token no perfil na parte configurações</p>
      )
    }
    
    if (metaIsLogged?.valid) {
      return (
       <Tabs defaultValue="campaigns" className="space-y-4">
        <TabsList className="flex gap-2">
          <TabsTrigger value="accounts" disabled={metaAccounts.length === 0} className="flex-1">
            Contas
          </TabsTrigger>
          <TabsTrigger value="campaigns" disabled={metaAccounts.length === 0} className="flex-1">
            Campanhas
          </TabsTrigger>
          <Select
            value={selectedAccount}
            disabled={metaAccounts.length === 0}
            onValueChange={(value) => {

              setSelectedAccount(value);
              if (value !== "all") {
                requestCampaign(value);
              } else {
                setMetaCampaigns([]); // limpa a lista
              }
            }}
          >
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Selecione uma conta" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">Selecione uma conta</SelectItem>

              {metaAccounts.map(item => (
                <SelectItem key={item.id} value={item.account_id}>
                  {item.name}
      </SelectItem>
    ))}
  </SelectContent>
</Select>
        </TabsList>


        <TabsContent value="accounts" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Contas</CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar tickets..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-[300px]"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="w-full overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead
                        className="cursor-pointer hover:bg-muted/50"
                      >
                        <div className="flex items-center space-x-1">
                          <span>ID da conta</span>
                        </div>
                      </TableHead>
                      <TableHead
                        className="cursor-pointer hover:bg-muted/50"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Nome</span>
                        </div>
                      </TableHead>
                      <TableHead
                        className="cursor-pointer hover:bg-muted/50"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Status</span>
                        </div>
                      </TableHead>
                      <TableHead
                        className="cursor-pointer hover:bg-muted/50"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Balanço</span>
                        </div>
                      </TableHead>
                      <TableHead className="w-[200px]">Moeda</TableHead>
                      <TableHead className="w-[300px]">Timezone</TableHead>
                      {/* <TableHead className="w-[100px]">Ação</TableHead> */}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                  {metaAccounts
                      .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                      .map((account) => (
                      <TableRow key={account.account_id}>
                        <TableCell className="font-medium">
                          {account.account_id}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium">
                              {account.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium">
                              {account.status}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium">
                              {account.balance}
                            </span>
                          </div>
                        </TableCell>
                          <TableCell>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium">
                              {account.currency}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium">
                              {account.timezone_name}
                            </span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {renderPagination()}
            </CardContent>
          </Card>
        </TabsContent>
          <TabsContent value="campaigns" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Campanhas</CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar tickets..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-[300px]"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="w-full overflow-x-auto">
                {metaCampaigns.length > 0 ? (
                   <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                        >
                          <div className="flex items-center space-x-1">
                            <span>ID da campanha</span>
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                        >
                          <div className="flex items-center space-x-1">
                            <span>Nome</span>
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                        >
                          <div className="flex items-center space-x-1">
                            <span>Status</span>
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                        >
                          <div className="flex items-center space-x-1">
                            <span>Objetivo</span>
                          </div>
                        </TableHead>
                        <TableHead
                          className="cursor-pointer hover:bg-muted/50"
                        >
                          <div className="flex items-center space-x-1">
                            <span>Data de inicio</span>
                          </div>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                    {metaCampaigns
                      .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                      .map((campaign) => (
                        <TableRow key={campaign.id}>
  {/* ID */}
  <TableCell className="font-medium">{campaign.id}</TableCell>

  {/* Name */}
  <TableCell className="font-medium">
    {editingId === campaign.id ? (
      <input
        className="border px-2 py-1 rounded w-full"
        value={editedData.name}
        onChange={(e) => handleChange("name", e.target.value)}
      />
    ) : (
      campaign.name
    )}
  </TableCell>

  {/* Status */}
  <TableCell className="font-medium">
    {editingId === campaign.id ? (
      <select
        className="border px-2 py-1 rounded w-full"
        value={editedData.status}
        onChange={(e) => handleChange("status", e.target.value)}
      >
        <option value="ACTIVE">ACTIVE</option>
        <option value="PAUSED">PAUSED</option>
        <option value="DELETED">DELETED</option>
      </select>
    ) : (
      campaign.status
    )}
  </TableCell>

  {/* Objective */}
  <TableCell className="font-medium">
    {editingId === campaign.id ? (
      <input
        className="border px-2 py-1 rounded w-full"
        value={editedData.objective}
        onChange={(e) => handleChange("objective", e.target.value)}
      />
    ) : (
      campaign.objective
    )}
  </TableCell>

  {/* Start time */}
  <TableCell className="font-medium">
    {editingId === campaign.id ? (
      <input
        type="datetime-local"
        className="border px-2 py-1 rounded w-full"
        value={editedData.start_time}
        onChange={(e) => handleChange("start_time", e.target.value)}
      />
    ) : (
      campaign.start_time
    )}
  </TableCell>

  {/* Actions */}
  <TableCell>
    {editingId === campaign.id ? (
      <>
        <Button size="sm" variant="default" onClick={handleSave}>
          <Save className="h-4 w-4 mr-1" /> Salvar
        </Button>
        <Button size="sm" variant="default" onClick={() => setEditingId(null)}>
          <Save className="h-4 w-4 mr-1" /> Cancelar
        </Button>
      </>
    ) : (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => handleEdit(campaign)}>
            <Edit className="mr-2 h-4 w-4" />
            Editar
          </DropdownMenuItem>
           <DropdownMenuItem onClick={() => handleDelete(campaign.id)}>
            <Edit className="mr-2 h-4 w-4" />
            Pausar Campanha
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )}
  </TableCell>
</TableRow>

                      ))}
                    </TableBody>
                  </Table>
                )
                : (<p>Nenhuma campanha encontrada,selecione uma conta</p>)}
              </div>

              {/* Pagination */}
              {renderPagination()}
            </CardContent>
          </Card>
        </TabsContent>
       </Tabs>
      )
    }
  }

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gerenciamento Meta</h1>
          {/* <p className="text-muted-foreground">
            Gerencie casos, problemas, sugestões e novidades
          </p> */}
        </div>
      </div>
    {renderTable()}
    </div>
  );
}
