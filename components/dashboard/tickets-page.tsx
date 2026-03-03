'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { apiService, type TicketItem } from '@/lib/api';
import { usePermissions } from '@/hooks/user-permissions';

interface TicketData {
  id: string;
  date: string;
  reportedBy: {
    id: string;
    name: string;
    avatar?: string;
  };
  type:
    | 'problema'
    | 'sugestao'
    | 'Em progresso'
    | 'Agurdando análise'
    | 'Fechado'
    | 'Nao identificado';
  typeId: number;
  title: string;
  description: string;
  status: 'finalizado' | 'pendente';
  statusId: number;
}

interface TicketFormData {
  type: string;
  title: string;
  description: string;
}

interface TicketEditFormData {
  typeId: string;
  statusId: string;
  title: string;
  description: string;
}

interface TicketTypeItem {
  id: number | string;
  name: string;
}

export default function TicketsPage() {
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  const isAdmin = hasPermission('tickets', 'update', 'admin');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortColumn, setSortColumn] = useState<keyof TicketData>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [tickets, setTickets] = useState<TicketData[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<TicketData[]>([]);
  const [ticketTypes, setTicketTypes] = useState<TicketTypeItem[]>([]);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingTicketId, setEditingTicketId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<TicketEditFormData>({
    typeId: '',
    statusId: '1',
    title: '',
    description: '',
  });

  const [formData, setFormData] = useState<TicketFormData>({
    type: '',
    title: '',
    description: '',
  });
  const [selectedTicket, setSelectedTicket] = useState<TicketData | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const mapTypeIdToType = (typeId: number): TicketData['type'] => {
    console.log(typeId)
    if (typeId === 1) return 'problema';
    if (typeId === 2) return 'sugestao';
    if (typeId === 3) return 'Em progresso';
    if (typeId === 4) return 'Agurdando análise';
    if (typeId === 5) return 'Fechado';
    return 'Nao identificado';
  };

  const mapStatusIdToStatus = (statusId: number): TicketData['status'] => {
    if (statusId === 2) return 'finalizado';
    return 'pendente';
  };

  const mapApiTicketToUi = (ticket: TicketItem): TicketData => {
    return {
    id: ticket.id,
    date: ticket.created_at,
    reportedBy: {
      id: ticket.user_id_created,
      name: ticket.user_name || `Usuario ${ticket.user_id_created}`,
    },
    type: mapTypeIdToType(ticket.type_id),
    typeId: ticket.type_id,
    title: ticket.title,
    description: ticket.description,
    status: mapStatusIdToStatus(ticket.status_id),
    statusId: ticket.status_id,
  }};

  useEffect(() => {
    const loadTickets = async () => {
      try {
        setLoading(true);
        const [ticketsResponse, typesResponse] = await Promise.all([
          apiService.getTickets(),
          apiService.getTicketTypes(),
        ]);
        const mapped = ticketsResponse.map(mapApiTicketToUi);
        setTickets(mapped);
        setFilteredTickets(mapped);
        setTicketTypes(typesResponse as TicketTypeItem[]);
      } catch (error) {
        console.error('Erro ao buscar tickets:', error);
        toast.error('Erro ao carregar tickets');
      } finally {
        setLoading(false);
      }
    };

    loadTickets();
  }, []);

  useEffect(() => {
    const filtered = tickets.filter(
      (ticket) =>
        ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.reportedBy.name
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
    );

    // Sort the filtered tickets
    const sorted = [...filtered].sort((a, b) => {
      const aValue = a[sortColumn];
      const bValue = b[sortColumn];

      // Handle string values
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      // Handle object values (like reportedBy, responsible)
      if (
        typeof aValue === 'object' &&
        aValue !== null &&
        typeof bValue === 'object' &&
        bValue !== null
      ) {
        // Use name property if available
        if ('name' in aValue && 'name' in bValue) {
          return sortDirection === 'asc'
            ? (aValue.name as string).localeCompare(bValue.name as string)
            : (bValue.name as string).localeCompare(aValue.name as string);
        }
        return 0;
      }

      // Default comparison (should not reach here for this component)
      return 0;
    });

    setFilteredTickets(sorted);
    setCurrentPage(1);
  }, [tickets, searchTerm, sortColumn, sortDirection]);

  const handleSort = (column: keyof TicketData) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('desc');
    }
  };

  const getSortIcon = (column: keyof TicketData) => {
    if (sortColumn === column) {
      return sortDirection === 'asc' ? (
        <ChevronUp className="w-3 h-3" />
      ) : (
        <ChevronDown className="w-3 h-3" />
      );
    }
    return <ArrowUpDown className="w-3 h-3" />;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.type || !formData.title || !formData.description) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    try {
      const newTicket = await apiService.createTicket({
        title: formData.title,
        description: formData.description,
        statusId: '1',
        typeId: formData.type,
      });

      const mappedTicket = mapApiTicketToUi(newTicket as TicketItem);
      setTickets((prev) => [mappedTicket, ...prev]);
      setFormData({ type: '', title: '', description: '' });
      toast.success('Ticket criado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar ticket:', error);
      toast.error('Erro ao criar ticket');
    }
  };

  const handleDelete = (ticketId: string) => {
    const deleteTicket = async () => {
      try {
        await apiService.deleteTicket(ticketId);
        setTickets((prev) => prev.filter((ticket) => ticket.id !== ticketId));
        toast.success('Ticket excluído com sucesso!');
      } catch (error) {
        console.error('Erro ao excluir ticket:', error);
        toast.error('Erro ao excluir ticket');
      }
    };

    deleteTicket();
  };

  const handleEdit = (ticketId: string) => {
    if (!isAdmin) return;
    const ticket = tickets.find((item) => item.id === ticketId);
    if (!ticket) return;

    setEditingTicketId(ticketId);
    setEditForm({
      typeId: String(ticket.typeId),
      statusId: String(ticket.statusId),
      title: ticket.title,
      description: ticket.description,
    });
    setIsEditOpen(true);
  };

  const handleOpenDetails = (ticket: TicketData) => {
    setSelectedTicket(ticket);
    setIsDetailsOpen(true);
  };

  const handleUpdateTicket = async () => {
    if (!editingTicketId) return;
    if (!editForm.typeId || !editForm.title || !editForm.description) {
      toast.error('Preencha todos os campos obrigatorios');
      return;
    }

    try {
      const updated = await apiService.updateTicket(editingTicketId, {
        title: editForm.title,
        description: editForm.description,
        statusId: editForm.statusId,
        typeId: editForm.typeId,
      });

      const mapped = mapApiTicketToUi(updated as TicketItem);
      setTickets((prev) =>
        prev.map((item) => (item.id === mapped.id ? mapped : item))
      );
      setIsEditOpen(false);
      setEditingTicketId(null);
      toast.success('Ticket atualizado com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar ticket:', error);
      toast.error('Erro ao atualizar ticket');
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'problema':
        return <AlertCircle className="w-4 h-4" />;
      case 'sugestao':
        return <Lightbulb className="w-4 h-4" />;
      default:
        return <Ticket className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'problema':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'sugestao':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'problema':
        return 'Problema';
      case 'sugestao':
        return 'Sugestão';
      default:
        return type;
    }
  };

  const getTypeLabelById = (typeId: string) => {
    if (typeId === '1') return 'Problema';
    if (typeId === '2') return 'Sugestao';
    const type = ticketTypes.find((item) => String(item.id) === typeId);
    return type?.name || 'Tipo';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'finalizado':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'pendente':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'finalizado':
        return 'Finalizado';
      case 'pendente':
        return 'Pendente';
      default:
        return status;
    }
  };


  // Pagination calculations
  const totalItems = filteredTickets.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = filteredTickets.slice(startIndex, endIndex);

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
          {Math.min(endIndex, totalItems)} de {totalItems} tickets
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

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tickets</h1>
          <p className="text-muted-foreground">
            Gerencie casos, problemas, sugestões e novidades
          </p>
        </div>
      </div>

      {/* Form Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>Inserir Caso</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="type">Tipo *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, type: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {ticketTypes.map((type) => (
                      <SelectItem key={type.id} value={String(type.id)}>
                        <div className="flex items-center space-x-2">
                          {String(type.id) === '1' ? (
                            <AlertCircle className="w-4 h-4 text-red-600" />
                          ) : String(type.id) === '2' ? (
                            <Lightbulb className="w-4 h-4 text-blue-600" />
                          ) : (
                            <Star className="w-4 h-4 text-green-600" />
                          )}
                          <span>{type.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Título *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Digite o título do caso"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Descreva detalhadamente o caso"
                rows={4}
              />
            </div>

            <Button type="submit" className="w-full md:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Enviar
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Tickets Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Casos Criados</CardTitle>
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
                    onClick={() => handleSort('date')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Data</span>
                      {getSortIcon('date')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('reportedBy')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Reportado por</span>
                      {getSortIcon('reportedBy')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('type')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Tipo</span>
                      {getSortIcon('type')}
                    </div>
                  </TableHead>
                  <TableHead className="w-[200px]">Título</TableHead>
                  <TableHead className="w-[300px]">Descrição</TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Status</span>
                      {getSortIcon('status')}
                    </div>
                  </TableHead>
                  <TableHead className="w-[100px]">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentData.map((ticket) => (
                  <TableRow 
                    key={ticket.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleOpenDetails(ticket)}
                  >
                    <TableCell className="font-medium">
                      {new Date(ticket.date).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Avatar className="h-8 w-8">
                          <AvatarImage
                            src={ticket.reportedBy.avatar}
                            alt={ticket.reportedBy.name}
                          />
                          <AvatarFallback className="text-xs">
                            {getInitials(ticket.reportedBy.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">
                          {ticket.reportedBy.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getTypeColor(ticket.type)}>
                        <div className="flex items-center space-x-1">
                          {getTypeIcon(ticket.type)}
                          <span>{getTypeLabel(ticket.type)}</span>
                        </div>
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {ticket.title}
                    </TableCell>
                    <TableCell>
                      <div
                        className="max-w-xs truncate"
                        title={ticket.description}
                      >
                        {ticket.description}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(ticket.status)}>
                        {getStatusLabel(ticket.status)}
                      </Badge>
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {isAdmin ? (
                            <DropdownMenuItem
                              onClick={() => handleEdit(ticket.id)}
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Editar
                            </DropdownMenuItem>
                          ) : null}
                          {!isAdmin ? (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem
                                  onSelect={(e) => e.preventDefault()}
                                  className="text-red-600"
                                >
                                  <Trash className="mr-2 h-4 w-4" />
                                  Excluir
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Excluir Ticket
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Tem certeza que deseja excluir o ticket{' '}
                                    {ticket.title}? Esta ação não pode ser
                                    desfeita.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>
                                    Cancelar
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(ticket.id)}
                                  >
                                    Excluir
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          ) : null}
                        </DropdownMenuContent>
                      </DropdownMenu>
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

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedTicket?.title || "Detalhes do Ticket"}</DialogTitle>
          </DialogHeader>
          {selectedTicket && (
            <div className="space-y-6">
              {/* Data e Status */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-muted-foreground">
                    Data de Criação
                  </Label>
                  <p className="text-sm font-medium">
                    {new Date(selectedTicket.date).toLocaleDateString('pt-BR', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
               <div className="grid grid-cols-2 gap-4">
              
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-muted-foreground">
                    Status
                  </Label>
                  <Badge className={getStatusColor(selectedTicket.status)}>
                    {getStatusLabel(selectedTicket.status)}
                  </Badge>
                </div>
              </div>

              {/* Tipo e Reportado por */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-muted-foreground">
                    Tipo
                  </Label>
                  <Badge className={getTypeColor(selectedTicket.type)}>
                    <div className="flex items-center space-x-1">
                      {getTypeIcon(selectedTicket.type)}
                      <span>{getTypeLabel(selectedTicket.type)}</span>
                    </div>
                  </Badge>
                </div>
              </div>
               <div className="grid grid-cols-2 gap-4">
            
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-muted-foreground">
                    Reportado por
                  </Label>
                  <div className="flex items-center space-x-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={selectedTicket.reportedBy.avatar}
                        alt={selectedTicket.reportedBy.name}
                      />
                      <AvatarFallback className="text-xs">
                        {getInitials(selectedTicket.reportedBy.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">
                      {selectedTicket.reportedBy.name}
                    </span>
                  </div>
                </div>
              </div>
              {/* Descrição */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground">
                  Descrição
                </Label>
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-sm whitespace-pre-wrap">
                    {selectedTicket.description}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Ticket</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* <div className="space-y-2">
              <Label>Tipo</Label>
              <Select
                value={editForm.typeId}
                onValueChange={(value) =>
                  setEditForm((prev) => ({ ...prev, typeId: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo">
                    {editForm.typeId
                      ? getTypeLabelById(editForm.typeId)
                      : 'Selecione o tipo'}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {ticketTypes.map((type) => (
                    <SelectItem key={type.id} value={String(type.id)}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div> */}

            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={editForm.statusId}
                onValueChange={(value) =>
                  setEditForm((prev) => ({ ...prev, statusId: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Pendente</SelectItem>
                  <SelectItem value="2">Finalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* <div className="space-y-2">
              <Label>Titulo</Label>
              <Input
                value={editForm.title}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, title: e.target.value }))
                }
              />
            </div> */}

            {/* <div className="space-y-2">
              <Label>Descricao</Label>
              <Textarea
                value={editForm.description}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                rows={4}
              />
            </div> */}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleUpdateTicket}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
