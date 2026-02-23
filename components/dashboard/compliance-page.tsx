'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
  DropdownMenuTrigger,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Calendar,
  Globe,
  FileText,
  AlertTriangle,
  CheckSquare,
  X,
  Plus,
  MoreHorizontal,
  Edit,
  Trash2,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';
import {
  apiService,
  type ComplianceItem,
  type ComplianceIndices,
  type ComplianceCreatePayload,
} from '@/lib/api';

type SortableKey = 'created_at' | 'severity' | 'title' | 'project_domain' | 'reference' | 'status';

interface UserListItem {
  id: number;
  name?: string;
  nome?: string;
  fullName?: string;
  full_name?: string;
  profile?: { user?: { name?: string } };
}

const SEVERITY_OPTIONS = [
  { value: 'critico', label: 'Crítico' },
  { value: 'urgente', label: 'Urgente' },
  { value: 'mediano', label: 'Mediano' },
  { value: 'simples', label: 'Simples' },
];

const STATUS_OPTIONS = [
  { value: 'em_aberto', label: 'Em Aberto' },
  { value: 'em_analise', label: 'Em Análise' },
  { value: 'concluido', label: 'Concluído' },
];

const emptyForm = (): ComplianceCreatePayload => ({
  title: '',
  severity: '',
  project_domain: '',
  destination_url: '',
  reference: '',
  description: '',
  status: 'em_aberto',
  responsible_id: undefined,
});

export default function CompliancePage() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [items, setItems] = useState<ComplianceItem[]>([]);
  const [indices, setIndices] = useState<ComplianceIndices>({
    total: 0,
    concluidos: 0,
    abertos: 0,
    urgentes: 0,
    resumo_compliance: { criticos: 0, medianos: 0, simples: 0 },
  });
  const [users, setUsers] = useState<UserListItem[]>([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');

  const [sortColumn, setSortColumn] = useState<SortableKey>('created_at');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ComplianceItem | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  const [form, setForm] = useState<ComplianceCreatePayload>(emptyForm());

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [complianceRes, usersRes] = await Promise.all([
        apiService.getCompliances(),
        apiService.getUserList().catch(() => []),
      ]);
      setItems(complianceRes.items ?? []);
      setIndices(complianceRes.indices);
      const rawUsers = Array.isArray(usersRes) ? usersRes : (usersRes?.data ?? []);
      const mappedUsers = rawUsers.map((u: Record<string, unknown>) => ({
        id: Number(u.id ?? u.user_id ?? u.userId ?? 0),
        fullName: String(u.fullName ?? u.full_name ?? u.name ?? u.nome ?? ''),
        name: String(u.fullName ?? u.full_name ?? u.name ?? u.nome ?? ''),
        email: String(u.email ?? ''),
      }));
      setUsers(mappedUsers);
    } catch {
      toast.error('Erro ao carregar dados de compliance.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getUserDisplayName = (user: UserListItem) =>
    user.fullName || user.full_name || user.name || user.nome || `Usuário #${user.id}`;

  const filteredItems = (() => {
    let list = [...items];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(term) ||
          (item.description ?? '').toLowerCase().includes(term) ||
          item.project_domain.toLowerCase().includes(term) ||
          (item.reference ?? '').toLowerCase().includes(term)
      );
    }

    if (statusFilter !== 'all') {
      list = list.filter((item) => item.status === statusFilter);
    }

    if (severityFilter !== 'all') {
      list = list.filter((item) => item.severity === severityFilter);
    }

    list.sort((a, b) => {
      const aVal = String(a[sortColumn] ?? '');
      const bVal = String(b[sortColumn] ?? '');
      return sortDirection === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    });

    return list;
  })();

  const handleSort = (column: SortableKey) => {
    if (sortColumn === column) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ column }: { column: SortableKey }) => {
    if (sortColumn !== column) return <ArrowUpDown className="w-3 h-3" />;
    return sortDirection === 'asc' ? (
      <ChevronUp className="w-3 h-3" />
    ) : (
      <ChevronDown className="w-3 h-3" />
    );
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'simples':
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
            Simples
          </Badge>
        );
      case 'mediano':
        return (
          <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
            Mediano
          </Badge>
        );
      case 'urgente':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">
            Urgente
          </Badge>
        );
      case 'critico':
        return (
          <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">
            Crítico
          </Badge>
        );
      default:
        return <Badge variant="outline">—</Badge>;
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'simples':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'mediano':
        return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case 'urgente':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case 'critico':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'concluido':
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
            Concluído
          </Badge>
        );
      case 'em_aberto':
        return (
          <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
            Em Aberto
          </Badge>
        );
      case 'em_analise':
        return (
          <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">
            Em Análise
          </Badge>
        );
      default:
        return <Badge variant="outline">—</Badge>;
    }
  };

  const openCreate = () => {
    setForm(emptyForm());
    setCreateDialogOpen(true);
  };

  const openEdit = (item: ComplianceItem) => {
    setSelectedItem(item);
    setForm({
      title: item.title,
      severity: item.severity,
      project_domain: item.project_domain,
      destination_url: item.destination_url ?? '',
      reference: item.reference ?? '',
      description: item.description ?? '',
      status: item.status,
      responsible_id: item.responsible?.id,
    });
    setEditDialogOpen(true);
  };

  const openDelete = (item: ComplianceItem) => {
    setSelectedItem(item);
    setDeleteDialogOpen(true);
  };

  const openDetail = (item: ComplianceItem) => {
    setSelectedItem(item);
    setDetailDialogOpen(true);
  };

  const handleCreate = async () => {
    if (!form.title || !form.severity || !form.project_domain) {
      toast.error('Preencha os campos obrigatórios: Título, Severidade e Domínio do Projeto.');
      return;
    }
    setSubmitting(true);
    try {
      const payload: ComplianceCreatePayload = {
        title: form.title,
        severity: form.severity,
        project_domain: form.project_domain,
        ...(form.destination_url && { destination_url: form.destination_url }),
        ...(form.reference && { reference: form.reference }),
        ...(form.description && { description: form.description }),
        ...(form.status && { status: form.status }),
        ...(form.responsible_id && { responsible_id: form.responsible_id }),
      };
      await apiService.createCompliance(payload);
      toast.success('Caso de compliance criado com sucesso.');
      setCreateDialogOpen(false);
      await loadData();
    } catch {
      toast.error('Erro ao criar caso de compliance.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!selectedItem) return;
    if (!form.title || !form.severity || !form.project_domain) {
      toast.error('Preencha os campos obrigatórios: Título, Severidade e Domínio do Projeto.');
      return;
    }
    setSubmitting(true);
    try {
      const payload: Partial<ComplianceCreatePayload> = {
        title: form.title,
        severity: form.severity,
        project_domain: form.project_domain,
        destination_url: form.destination_url || undefined,
        reference: form.reference || undefined,
        description: form.description || undefined,
        status: form.status,
        responsible_id: form.responsible_id || undefined,
      };
      await apiService.updateCompliance(selectedItem.id, payload);
      toast.success('Caso de compliance atualizado com sucesso.');
      setEditDialogOpen(false);
      await loadData();
    } catch {
      toast.error('Erro ao atualizar caso de compliance.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedItem) return;
    setSubmitting(true);
    try {
      await apiService.deleteCompliance(selectedItem.id);
      toast.success('Caso de compliance removido com sucesso.');
      setDeleteDialogOpen(false);
      await loadData();
    } catch {
      toast.error('Erro ao remover caso de compliance.');
    } finally {
      setSubmitting(false);
    }
  };

  const clearFilters = () => {
    setStatusFilter('all');
    setSeverityFilter('all');
    setSearchTerm('');
  };

  const hasActiveFilters = statusFilter !== 'all' || severityFilter !== 'all' || searchTerm;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        <div className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-lg loading-skeleton" />
          ))}
        </div>
        <div className="h-12 bg-muted rounded loading-skeleton" />
        <div className="h-96 bg-muted rounded loading-skeleton" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Compliance</h1>
          <p className="text-muted-foreground">
            Monitoramento e gestão de conformidade para todos os projetos
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Novo Caso
        </Button>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="hover:shadow-md transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{indices.total}</p>
                <p className="text-xs text-muted-foreground">Todos os casos</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                <FileText className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Concluídos</p>
                <p className="text-2xl font-bold text-green-600">{indices.concluidos}</p>
                <p className="text-xs text-muted-foreground">Casos resolvidos</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <CheckSquare className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Abertos</p>
                <p className="text-2xl font-bold text-blue-600">{indices.abertos}</p>
                <p className="text-xs text-muted-foreground">Em aberto ou análise</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Urgentes</p>
                <p className="text-2xl font-bold text-red-600">{indices.urgentes}</p>
                <p className="text-xs text-muted-foreground">Ação imediata necessária</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por título, descrição ou referência..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="flex items-center space-x-1">
                    <Filter className="w-4 h-4 mr-2" />
                    <span>Status: </span>
                    <span className="font-medium">
                      {statusFilter === 'all'
                        ? 'Todos'
                        : STATUS_OPTIONS.find((o) => o.value === statusFilter)?.label}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setStatusFilter('all')}>Todos</DropdownMenuItem>
                  {STATUS_OPTIONS.map((o) => (
                    <DropdownMenuItem key={o.value} onClick={() => setStatusFilter(o.value)}>
                      {o.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="flex items-center space-x-1">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    <span>Severidade: </span>
                    <span className="font-medium">
                      {severityFilter === 'all'
                        ? 'Todas'
                        : SEVERITY_OPTIONS.find((o) => o.value === severityFilter)?.label}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setSeverityFilter('all')}>Todas</DropdownMenuItem>
                  {SEVERITY_OPTIONS.map((o) => (
                    <DropdownMenuItem key={o.value} onClick={() => setSeverityFilter(o.value)}>
                      {o.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="w-4 h-4 mr-1" />
                  Limpar Filtros
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Issues Table */}
      <Card>
        <CardHeader>
          <CardTitle>Casos de Compliance ({filteredItems.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('created_at')}
                  >
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>Data</span>
                      <SortIcon column="created_at" />
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('severity')}
                  >
                    <div className="flex items-center space-x-1">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Severidade</span>
                      <SortIcon column="severity" />
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('title')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Título</span>
                      <SortIcon column="title" />
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('project_domain')}
                  >
                    <div className="flex items-center space-x-1">
                      <Globe className="w-4 h-4" />
                      <span>Domínio</span>
                      <SortIcon column="project_domain" />
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('reference')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Referência</span>
                      <SortIcon column="reference" />
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Status</span>
                      <SortIcon column="status" />
                    </div>
                  </TableHead>
                  <TableHead>
                    <div className="flex items-center space-x-1">
                      <User className="w-4 h-4" />
                      <span>Responsável</span>
                    </div>
                  </TableHead>
                  <TableHead className="w-[50px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <div className="flex flex-col items-center justify-center text-muted-foreground">
                        <FileText className="w-12 h-12 mb-2" />
                        <h3 className="text-lg font-medium">Nenhum caso encontrado</h3>
                        <p className="text-sm">
                          Tente ajustar os filtros ou adicione novos casos de compliance.
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredItems.map((item) => (
                    <TableRow key={item.id} className="hover:bg-muted/50">
                      <TableCell
                        className="whitespace-nowrap cursor-pointer"
                        onClick={() => openDetail(item)}
                      >
                        {new Date(item.created_at).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell
                        className="cursor-pointer"
                        onClick={() => openDetail(item)}
                      >
                        <div className="flex items-center space-x-2">
                          {getSeverityIcon(item.severity)}
                          {getSeverityBadge(item.severity)}
                        </div>
                      </TableCell>
                      <TableCell
                        className="font-medium cursor-pointer"
                        onClick={() => openDetail(item)}
                      >
                        {item.title}
                      </TableCell>
                      <TableCell className="cursor-pointer" onClick={() => openDetail(item)}>
                        {item.destination_url ? (
                          <a
                            href={item.destination_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-1 text-blue-600 hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="truncate max-w-[150px]">{item.project_domain}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        ) : (
                          <span className="text-muted-foreground">{item.project_domain}</span>
                        )}
                      </TableCell>
                      <TableCell className="cursor-pointer" onClick={() => openDetail(item)}>
                        {item.reference ? (
                          <code className="bg-muted px-1 py-0.5 rounded text-xs">
                            {item.reference}
                          </code>
                        ) : (
                          <span className="text-muted-foreground text-xs">—</span>
                        )}
                      </TableCell>
                      <TableCell className="cursor-pointer" onClick={() => openDetail(item)}>
                        {getStatusBadge(item.status)}
                      </TableCell>
                      <TableCell className="cursor-pointer" onClick={() => openDetail(item)}>
                        {item.responsible ? (
                          <span className="text-sm">{item.responsible.full_name}</span>
                        ) : (
                          <span className="text-muted-foreground text-xs">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEdit(item)}>
                              <Edit className="w-4 h-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => openDelete(item)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Remover
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Summary Section */}
      <Card>
        <CardHeader>
          <CardTitle>Resumo de Compliance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <h3 className="font-medium text-sm flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span>Problemas Críticos</span>
              </h3>
              <p className="text-sm text-muted-foreground">
                {indices.resumo_compliance.criticos} caso(s) crítico(s) identificado(s).
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-medium text-sm flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-orange-600" />
                <span>Problemas Medianos</span>
              </h3>
              <p className="text-sm text-muted-foreground">
                {indices.resumo_compliance.medianos} caso(s) mediano(s) identificado(s).
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-medium text-sm flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Problemas Simples</span>
              </h3>
              <p className="text-sm text-muted-foreground">
                {indices.resumo_compliance.simples} caso(s) simples identificado(s).
              </p>
            </div>
          </div>

          <Separator className="my-6" />

          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Taxa de resolução:{' '}
              <span className="font-medium text-green-600">
                {indices.total > 0
                  ? Math.round((indices.concluidos / indices.total) * 100)
                  : 0}
                %
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedItem && (
            <>
              <DialogHeader>
                <div className="flex items-center space-x-2">
                  {getSeverityIcon(selectedItem.severity)}
                  <DialogTitle className="text-xl">{selectedItem.title}</DialogTitle>
                </div>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Domínio do Projeto</p>
                    <p className="text-sm font-medium">{selectedItem.project_domain}</p>
                  </div>
                  {selectedItem.destination_url && (
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">URL de Destino</p>
                      <a
                        href={selectedItem.destination_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center space-x-1 text-sm text-blue-600 hover:underline"
                      >
                        <span className="break-all">{selectedItem.destination_url}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </div>
                  )}
                  {selectedItem.reference && (
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Referência</p>
                      <code className="bg-muted px-1.5 py-0.5 rounded text-sm">
                        {selectedItem.reference}
                      </code>
                    </div>
                  )}
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Data de Criação</p>
                    <p className="text-sm">
                      {new Date(selectedItem.created_at).toLocaleDateString('pt-BR', {
                        day: '2-digit', month: 'long', year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Severidade</p>
                    {getSeverityBadge(selectedItem.severity)}
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</p>
                    {getStatusBadge(selectedItem.status)}
                  </div>
                  {selectedItem.responsible && (
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Responsável</p>
                      <p className="text-sm">{selectedItem.responsible.full_name}</p>
                    </div>
                  )}
                  {selectedItem.creator && (
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Criado por</p>
                      <p className="text-sm">{selectedItem.creator.full_name}</p>
                    </div>
                  )}
                </div>

                {selectedItem.description && (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Descrição</p>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {selectedItem.description}
                    </p>
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>
                  Fechar
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setDetailDialogOpen(false);
                    openEdit(selectedItem);
                  }}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Editar
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create / Edit Dialog */}
      {[
        { open: createDialogOpen, setOpen: setCreateDialogOpen, title: 'Novo Caso de Compliance', onSubmit: handleCreate },
        { open: editDialogOpen, setOpen: setEditDialogOpen, title: 'Editar Caso de Compliance', onSubmit: handleEdit },
      ].map(({ open, setOpen, title, onSubmit }) => (
        <Dialog key={title} open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="form-title">
                    Título <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="form-title"
                    placeholder="Título do caso"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="form-severity">
                    Severidade <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={form.severity}
                    onValueChange={(v) => setForm((f) => ({ ...f, severity: v }))}
                  >
                    <SelectTrigger id="form-severity">
                      <SelectValue placeholder="Selecione a severidade" />
                    </SelectTrigger>
                    <SelectContent>
                      {SEVERITY_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="form-status">Status</Label>
                  <Select
                    value={form.status ?? 'em_aberto'}
                    onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}
                  >
                    <SelectTrigger id="form-status">
                      <SelectValue placeholder="Selecione o status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="form-domain">
                    Domínio do Projeto <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="form-domain"
                    placeholder="exemplo.com"
                    value={form.project_domain}
                    onChange={(e) => setForm((f) => ({ ...f, project_domain: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="form-url">URL de Destino</Label>
                  <Input
                    id="form-url"
                    placeholder="https://exemplo.com/pagina"
                    value={form.destination_url ?? ''}
                    onChange={(e) => setForm((f) => ({ ...f, destination_url: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="form-reference">Referência</Label>
                  <Input
                    id="form-reference"
                    placeholder="REF-001"
                    value={form.reference ?? ''}
                    onChange={(e) => setForm((f) => ({ ...f, reference: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="form-responsible">Responsável</Label>
                  <Select
                    value={form.responsible_id ? String(form.responsible_id) : 'none'}
                    onValueChange={(v) =>
                      setForm((f) => ({
                        ...f,
                        responsible_id: v === 'none' ? undefined : Number(v),
                      }))
                    }
                  >
                    <SelectTrigger id="form-responsible">
                      <SelectValue placeholder="Selecione um responsável" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sem responsável</SelectItem>
                      {users.map((u) => (
                        <SelectItem key={u.id} value={String(u.id)}>
                          {getUserDisplayName(u)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="form-description">Descrição</Label>
                  <Textarea
                    id="form-description"
                    placeholder="Descrição detalhada do problema"
                    rows={4}
                    value={form.description ?? ''}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)} disabled={submitting}>
                Cancelar
              </Button>
              <Button onClick={onSubmit} disabled={submitting}>
                {submitting ? 'Salvando...' : 'Salvar'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ))}

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover caso de compliance</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover o caso{' '}
              <strong>&ldquo;{selectedItem?.title}&rdquo;</strong>? Esta ação é permanente e não
              pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={submitting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {submitting ? 'Removendo...' : 'Remover'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
