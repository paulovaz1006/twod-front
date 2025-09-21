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

export default function TicketsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortColumn, setSortColumn] = useState<keyof TicketData>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [tickets, setTickets] = useState<TicketData[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<TicketData[]>([]);

  const [formData, setFormData] = useState<TicketFormData>({
    type: '',
    title: '',
    description: '',
  });

  // Mock tickets data
  const mockTickets: TicketData[] = [
    {
      id: 'TK001',
      date: '2024-12-15',
      reportedBy: {
        id: '1',
        name: 'João Silva',
        avatar: '',
      },
      responsible: {
        id: '2',
        name: 'Maria Santos',
        avatar: '',
      },
      type: 'problema',
      title: 'Erro no carregamento de relatórios',
      description:
        'Os relatórios não estão carregando corretamente na página principal.',
      status: 'pendente',
      priority: 'alta',
    },
    {
      id: 'TK002',
      date: '2024-12-14',
      reportedBy: {
        id: '3',
        name: 'Pedro Costa',
        avatar: '',
      },
      responsible: {
        id: '1',
        name: 'João Silva',
        avatar: '',
      },
      type: 'sugestao',
      title: 'Melhorar filtros de campanhas',
      description:
        'Seria interessante adicionar mais opções de filtro na página de campanhas.',
      status: 'finalizado',
      priority: 'normal',
    },
    {
      id: 'TK003',
      date: '2024-12-13',
      reportedBy: {
        id: '2',
        name: 'Maria Santos',
        avatar: '',
      },
      responsible: {
        id: '3',
        name: 'Pedro Costa',
        avatar: '',
      },
      type: 'novidade',
      title: 'Nova funcionalidade de exportação',
      description:
        'Implementar exportação de dados em formato Excel para todos os relatórios.',
      status: 'pendente',
      priority: 'baixa',
    },
    {
      id: 'TK004',
      date: '2024-12-12',
      reportedBy: {
        id: '1',
        name: 'João Silva',
        avatar: '',
      },
      responsible: {
        id: '2',
        name: 'Maria Santos',
        avatar: '',
      },
      type: 'problema',
      title: 'Dashboard lento para carregar',
      description:
        'O dashboard principal está demorando muito para carregar os dados.',
      status: 'finalizado',
      priority: 'alta',
    },
    {
      id: 'TK005',
      date: '2024-12-11',
      reportedBy: {
        id: '3',
        name: 'Pedro Costa',
        avatar: '',
      },
      responsible: {
        id: '1',
        name: 'João Silva',
        avatar: '',
      },
      type: 'sugestao',
      title: 'Adicionar tema escuro',
      description:
        'Implementar opção de tema escuro para melhor experiência do usuário.',
      status: 'pendente',
      priority: 'normal',
    },
    {
      id: 'TK006',
      date: '2024-12-10',
      reportedBy: {
        id: '2',
        name: 'Maria Santos',
        avatar: '',
      },
      responsible: {
        id: '3',
        name: 'Pedro Costa',
        avatar: '',
      },
      type: 'problema',
      title: 'Erro ao salvar configurações',
      description:
        'As configurações do usuário não estão sendo salvas corretamente.',
      status: 'finalizado',
      priority: 'alta',
    },
    {
      id: 'TK007',
      date: '2024-12-09',
      reportedBy: {
        id: '1',
        name: 'João Silva',
        avatar: '',
      },
      responsible: {
        id: '2',
        name: 'Maria Santos',
        avatar: '',
      },
      type: 'novidade',
      title: 'Integração com WhatsApp',
      description:
        'Adicionar integração com WhatsApp Business para notificações.',
      status: 'pendente',
      priority: 'baixa',
    },
    {
      id: 'TK008',
      date: '2024-12-08',
      reportedBy: {
        id: '3',
        name: 'Pedro Costa',
        avatar: '',
      },
      responsible: {
        id: '1',
        name: 'João Silva',
        avatar: '',
      },
      type: 'sugestao',
      title: 'Melhorar navegação mobile',
      description:
        'A navegação no mobile pode ser melhorada para facilitar o uso.',
      status: 'finalizado',
      priority: 'normal',
    },
  ];

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setTickets(mockTickets);
      setFilteredTickets(mockTickets);
      setLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    const filtered = tickets.filter(
      (ticket) =>
        ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.reportedBy.name
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        ticket.responsible.name.toLowerCase().includes(searchTerm.toLowerCase())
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.type || !formData.title || !formData.description) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    const newTicket: TicketData = {
      id: `TK${String(tickets.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
      reportedBy: {
        id: user?.id || '1',
        name: user?.name || 'Usuário',
        avatar: user?.avatar,
      },
      responsible: {
        id: '1',
        name: 'João Silva',
        avatar: '',
      },
      type: formData.type as 'problema' | 'sugestao' | 'novidade',
      title: formData.title,
      description: formData.description,
      status: 'pendente',
      priority: 'normal',
    };

    setTickets((prev) => [newTicket, ...prev]);
    setFormData({ type: '', title: '', description: '' });
    toast.success('Ticket criado com sucesso!');
  };

  const handleDelete = (ticketId: string) => {
    setTickets((prev) => prev.filter((ticket) => ticket.id !== ticketId));
    toast.success('Ticket excluído com sucesso!');
  };

  const handleEdit = (ticketId: string) => {
    toast.info(`Editando ticket ${ticketId}`);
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
      case 'novidade':
        return <Star className="w-4 h-4" />;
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
      case 'novidade':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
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
      case 'novidade':
        return 'Novidade';
      default:
        return type;
    }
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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'alta':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'normal':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'baixa':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'alta':
        return 'Alta';
      case 'normal':
        return 'Normal';
      case 'baixa':
        return 'Baixa';
      default:
        return priority;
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
                    <SelectItem value="problema">
                      <div className="flex items-center space-x-2">
                        <AlertCircle className="w-4 h-4 text-red-600" />
                        <span>Problema</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="sugestao">
                      <div className="flex items-center space-x-2">
                        <Lightbulb className="w-4 h-4 text-blue-600" />
                        <span>Sugestão</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="novidade">
                      <div className="flex items-center space-x-2">
                        <Star className="w-4 h-4 text-green-600" />
                        <span>Novidade</span>
                      </div>
                    </SelectItem>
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
                    onClick={() => handleSort('responsible')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Responsável</span>
                      {getSortIcon('responsible')}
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
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('priority')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Prioridade</span>
                      {getSortIcon('priority')}
                    </div>
                  </TableHead>
                  <TableHead className="w-[100px]">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentData.map((ticket) => (
                  <TableRow key={ticket.id}>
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
                      <div className="flex items-center space-x-2">
                        <Avatar className="h-8 w-8">
                          <AvatarImage
                            src={ticket.responsible.avatar}
                            alt={ticket.responsible.name}
                          />
                          <AvatarFallback className="text-xs">
                            {getInitials(ticket.responsible.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">
                          {ticket.responsible.name}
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
                    <TableCell>
                      <Badge className={getPriorityColor(ticket.priority)}>
                        {getPriorityLabel(ticket.priority)}
                      </Badge>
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
                            onClick={() => handleEdit(ticket.id)}
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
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
                                  Tem certeza que deseja excluir o ticket "
                                  {ticket.title}"? Esta ação não pode ser
                                  desfeita.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(ticket.id)}
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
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
    </div>
  );
}
