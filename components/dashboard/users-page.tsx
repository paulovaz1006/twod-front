'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiService } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  Search,
  MoreHorizontal,
  UserPlus,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Globe,
  UserCheck,
  UserX,
  Download,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import TeamDetails from './team-details';
import { usePermissions } from '@/hooks/user-permissions';
import { useExport } from '@/hooks/use-export';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: 'active' | 'inactive' | 'pending';
  avatar?: string;
  phone: string;
  location: string;
  joinDate: string;
  lastLogin: string;
  projects: number;
  performance: number;
}

interface ManagerSite {
  id: number;
  name: string;
  domain: string;
  isActive: boolean;
}

function mapApiUserToUser(apiUser: Record<string, unknown>): User {
  const statusRaw = (apiUser.status as string)?.toLowerCase?.() || 'active';
  const statusMap: Record<string, User['status']> = {
    active: 'active',
    ativo: 'active',
    inactive: 'inactive',
    inativo: 'inactive',
    pending: 'pending',
    pendente: 'pending',
  };
  const validStatus = statusMap[statusRaw] ?? 'active';

  return {
    id: String(apiUser.id ?? apiUser.user_id ?? apiUser.userId ?? ''),
    name: String(apiUser.name ?? apiUser.nome ?? apiUser.fullName ?? ''),
    email: String(apiUser.email ?? apiUser.userEmail ?? ''),
    role: String(
      apiUser.profile ??
        apiUser.role ??
        apiUser.perfil ??
        apiUser.profileName ??
        '',
    ),
    department: String(apiUser.department ?? apiUser.departamento ?? ''),
    status: validStatus,
    avatar: (apiUser.avatar ?? apiUser.profilePhoto) as string | undefined,
    phone: String(
      apiUser.phone ?? apiUser.telefone ?? apiUser.userWhatsapp ?? '',
    ),
    location: String(
      apiUser.location ?? apiUser.localizacao ?? apiUser.address ?? '',
    ),
    joinDate: apiUser.created_at
      ? new Date(apiUser.created_at as string).toISOString().split('T')[0]
      : String(apiUser.joinDate ?? ''),
    lastLogin: String(
      apiUser.last_login ?? apiUser.lastLogin ?? apiUser.updated_at ?? '',
    ),
    projects: Number(apiUser.projects ?? apiUser.projetos ?? 0),
    performance: Number(apiUser.performance ?? 0),
  };
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [profileFilter, setProfileFilter] = useState<string>('all');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'list' | 'team-details'>(
    'list',
  );
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [sitesModalOpen, setSitesModalOpen] = useState(false);
  const [selectedManager, setSelectedManager] = useState<User | null>(null);
  const [managerSites, setManagerSites] = useState<ManagerSite[]>([]);
  const [loadingManagerSites, setLoadingManagerSites] = useState(false);
  const [savingSiteIds, setSavingSiteIds] = useState<number[]>([]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiService.getUserList();
      const list = Array.isArray(response)
        ? response
        : (response?.data ?? response?.users ?? []);
      const mapped = list.map((item: Record<string, unknown>) =>
        mapApiUserToUser(item),
      );
      setUsers(mapped);
      setFilteredUsers(mapped);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      toast.error('Falha ao carregar usuários', {
        description: 'Verifique sua conexão e tente novamente',
      });
      setUsers([]);
      setFilteredUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    let filtered = users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' || user.status === statusFilter;
      const matchesProfile =
        profileFilter === 'all' ||
        user.role.toLowerCase() === profileFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesProfile;
    });

    setFilteredUsers(filtered);
  }, [users, searchTerm, statusFilter, profileFilter]);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'inactive':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Ativo';
      case 'inactive':
        return 'Inativo';
      case 'pending':
        return 'Pendente';
      default:
        return 'Desconhecido';
    }
  };

  const getRoleLabel = (role: string) => {
    const roleMap: Record<string, string> = {
      user: 'Usuario',
      admin: 'Admin',
      manager: 'Gerente',
      investor: 'Investidor',
      usuario: 'Usuario',
      administrador: 'Administrador',
    };
    const normalized = role?.toLowerCase?.()?.trim?.() || '';
    return roleMap[normalized] ?? role;
  };

  const isManagerRole = (role: string) => {
    const normalized = role?.toLowerCase?.()?.trim?.() || '';
    return (
      normalized === 'manager' ||
      normalized === 'gerente' ||
      normalized === 'gestor'
    );
  };

  const isAdminRole = (role: string) => {
    const normalized = role?.toLowerCase?.()?.trim?.() || '';
    return normalized === 'admin' || normalized === 'administrador';
  };

  const toNumber = (value: unknown): number | null => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  };

  const extractSiteId = (item: Record<string, unknown>): number | null => {
    return (
      toNumber(item.id) ??
      toNumber(item.idSite) ??
      toNumber(item.siteId) ??
      toNumber(item.site_id)
    );
  };

  const extractSiteName = (item: Record<string, unknown>) => {
    return String(item.name ?? item.siteName ?? item.title ?? item.domain ?? '');
  };

  const extractSiteDomain = (item: Record<string, unknown>) => {
    return String(item.domain ?? item.url ?? item.siteDomain ?? item.name ?? '');
  };

  const matchesManager = (
    item: Record<string, unknown>,
    managerId: number,
  ) => {
    const managerKeys = [
      item.idGestor,
      item.managerId,
      item.idManagerUser,
      item.userId,
      item.idUser,
    ];

    const existingManagerId = managerKeys
      .map((curr) => toNumber(curr))
      .find((curr) => curr !== null);

    return existingManagerId !== null && existingManagerId === managerId;
  };

  const hasManagerInUserIds = (
    item: Record<string, unknown>,
    managerId: number,
  ) => {
    const raw = item.user_id ?? item.userId ?? item.users;

    if (Array.isArray(raw)) {
      return raw.some((entry) => toNumber(entry) === managerId);
    }

    return toNumber(raw) === managerId;
  };

  const isSiteActive = (item: Record<string, unknown>) => {
    if (typeof item.isActive === 'boolean') return item.isActive;
    if (typeof item.active === 'boolean') return item.active;
    if (typeof item.enabled === 'boolean') return item.enabled;
    if (typeof item.is_active === 'boolean') return item.is_active;
    if (typeof item.in_active_view === 'boolean') return item.in_active_view;
    if (typeof item.status === 'string') {
      const normalized = item.status.toLowerCase();
      return normalized === 'active' || normalized === 'ativo';
    }
    return false;
  };

  const normalizeSitesList = (payload: unknown): ManagerSite[] => {
    const candidateList = Array.isArray(payload)
      ? payload
      : Array.isArray((payload as any)?.data)
        ? (payload as any).data
        : Array.isArray((payload as any)?.sites)
          ? (payload as any).sites
          : [];

    return candidateList
      .map((item: Record<string, unknown>) => {
        const id = extractSiteId(item);
        if (id === null) return null;

        return {
          id,
          name: extractSiteName(item) || `Site ${id}`,
          domain: extractSiteDomain(item),
          isActive: false,
        };
      })
      .filter((item: ManagerSite | null): item is ManagerSite => item !== null);
  };

  const collectActiveSiteIds = (
    payload: unknown,
    managerId: number,
    activeIds: Set<number>,
  ) => {
    if (Array.isArray(payload)) {
      payload.forEach((item) => collectActiveSiteIds(item, managerId, activeIds));
      return;
    }

    if (!payload || typeof payload !== 'object') {
      return;
    }

    const obj = payload as Record<string, unknown>;

    const siteId = extractSiteId(obj);
    const isExplicitAssignment = hasManagerInUserIds(obj, managerId);
    const isManagerScopedActive = matchesManager(obj, managerId) && isSiteActive(obj);

    if (siteId !== null && (isExplicitAssignment || isManagerScopedActive)) {
      activeIds.add(siteId);
    }

    if (Array.isArray(obj.sites)) {
      obj.sites.forEach((site) => collectActiveSiteIds(site, managerId, activeIds));
    }
    if (Array.isArray(obj.data)) {
      obj.data.forEach((site) => collectActiveSiteIds(site, managerId, activeIds));
    }
    if (Array.isArray(obj.items)) {
      obj.items.forEach((site) => collectActiveSiteIds(site, managerId, activeIds));
    }
  };

  const getActiveSiteIdsForManager = (payload: unknown, managerId: number) => {
    const activeIds = new Set<number>();
    collectActiveSiteIds(payload, managerId, activeIds);
    return activeIds;
  };

  const PROFILE_OPTIONS = [
    { value: 'admin', label: 'Admin' },
    { value: 'manager', label: 'Gerente' },
    { value: 'user', label: 'Usuario' },
    { value: 'investor', label: 'Investidor' },
  ] as const;

  const getPerformanceColor = (performance: number) => {
    if (performance >= 90)
      return 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-300';
    if (performance >= 80)
      return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-300';
    return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-300';
  };

  const handleUserClick = (user: User) => {
    // Always redirect to Marketing Digital team (team ID '1')
    setSelectedUserId('1');
    setCurrentView('team-details');
  };

  const handleBackToUsers = () => {
    setSelectedUserId(null);
    setCurrentView('list');
  };

  const { hasPermission } = usePermissions();
  const { exportToCSV, formatters } = useExport();
  const isAdmin = hasPermission('network_users', 'create', 'admin');
  const isManager = hasPermission('network_users', 'create', 'manager');

  const exportColumns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Nome' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Perfil',
      formatter: (v: string) =>
        ({
          user: 'Usuario',
          admin: 'Admin',
          manager: 'Gerente',
          investor: 'Investidor',
        }[v?.toLowerCase?.() || ''] ?? v ?? ''),
    },
    {
      key: 'status',
      label: 'Status',
      formatter: (v: string) =>
        ({ active: 'Ativo', inactive: 'Inativo', pending: 'Pendente' }[
          v || ''
        ] ?? ''),
    },
    { key: 'phone', label: 'Telefone' },
    { key: 'location', label: 'Endereço' },
    {
      key: 'lastLogin',
      label: 'Último login',
      formatter: formatters.date,
    },
  ];
  const handleUserAction = async (
    action: string,
    user: User,
    event: React.MouseEvent,
  ) => {
    event.stopPropagation();
    if (action === 'ativar' || action === 'desativar') {
      try {
        const isActive = action === 'ativar';
        await apiService.updateUser(user.id, {
          user: { isActive },
        });
        toast.success(
          action === 'ativar'
            ? `${user.name} ativado com sucesso`
            : `${user.name} desativado com sucesso`,
        );
        loadUsers();
      } catch (error) {
        console.error(`Erro ao ${action} usuário:`, error);
        toast.error(`Falha ao ${action} usuário`, {
          description: 'Tente novamente mais tarde',
        });
      }
    } else if (action === 'excluir') {
      setUserToDelete(user);
    } else {
      toast.success(`Ação "${action}" executada para ${user.name}`);
    }
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      await apiService.deleteUser(userToDelete.id);
      toast.success(`${userToDelete.name} excluído com sucesso`);
      setUserToDelete(null);
      loadUsers();
    } catch (error) {
      console.error('Erro ao excluir usuário:', error);
      toast.error('Falha ao excluir usuário', {
        description: 'Tente novamente mais tarde',
      });
    }
  };

  const exportUsers = () => {
    if (filteredUsers.length === 0) {
      toast.warning('Nenhum usuário para exportar');
      return;
    }
    try {
      exportToCSV(filteredUsers, exportColumns, {
        filename: 'usuarios.csv',
        includeTimestamp: true,
        useBrazilianFormat: true,
      });
      toast.success('Lista de usuários exportada com sucesso!');
    } catch (error) {
      console.error('Erro ao exportar usuários:', error);
      toast.error('Falha ao exportar usuários');
    }
  };

  const refreshUsers = () => {
    loadUsers().then(() => {
      toast.success('Lista de usuários atualizada!');
    });
  };

  const openManagerSitesModal = async (manager: User) => {
    const managerId = Number(manager.id);
    if (!Number.isFinite(managerId)) {
      toast.error('Gestor inválido para edição de sites');
      return;
    }

    setSelectedManager(manager);
    setSitesModalOpen(true);
    setLoadingManagerSites(true);

    try {
      const [allSitesPayload, managerSitesPayload] = await Promise.all([
        apiService.getListSitesActiveView(managerId),
        apiService.getListSitesForUser(),
      ]);

      const allSites = normalizeSitesList(allSitesPayload);
      const selectedIsAdmin = isAdminRole(manager.role);
      const activeSiteIds = getActiveSiteIdsForManager(
        managerSitesPayload,
        managerId,
      );

      const mergedSites = allSites.map((site) => ({
        ...site,
        isActive: selectedIsAdmin ? true : activeSiteIds.has(site.id),
      }));

      setManagerSites(mergedSites);
    } catch (error) {
      console.error('Erro ao carregar sites do gestor:', error);
      toast.error('Falha ao carregar sites do gestor', {
        description: 'Tente novamente em instantes',
      });
      setManagerSites([]);
    } finally {
      setLoadingManagerSites(false);
    }
  };

  const handleToggleManagerSite = async (siteId: number, checked: boolean) => {
    if (!selectedManager) {
      return;
    }

    if (isAdminRole(selectedManager.role)) {
      toast.info('Perfil admin possui todos os sites ativos');
      return;
    }

    const managerId = Number(selectedManager.id);
    if (!Number.isFinite(managerId)) {
      toast.error('Gestor inválido para atualização de site');
      return;
    }

    const previous = managerSites;
    setSavingSiteIds((prev) => [...prev, siteId]);
    setManagerSites((prev) =>
      prev.map((site) => (site.id === siteId ? { ...site, isActive: checked } : site)),
    );

    try {
      await apiService.updateManagerSitesSetting({
        idSite: siteId,
        idGestor: managerId,
        isActive: checked,
      });

      toast.success(
        checked ? 'Site ativado para o gestor' : 'Site desativado para o gestor',
      );
    } catch (error) {
      console.error('Erro ao atualizar site do gestor:', error);
      setManagerSites(previous);
      toast.error('Falha ao atualizar site do gestor', {
        description: 'Tente novamente em instantes',
      });
    } finally {
      setSavingSiteIds((prev) => prev.filter((id) => id !== siteId));
    }
  };

  // If team details view is selected, show team details
  if (currentView === 'team-details' && selectedUserId) {
    return <TeamDetails teamId={selectedUserId} onBack={handleBackToUsers} />;
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        <div className="h-12 bg-muted rounded loading-skeleton" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-64 bg-muted rounded-lg loading-skeleton"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Usuários</h1>
          <p className="text-muted-foreground">
            Gerencie todos os usuários do sistema
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={refreshUsers}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </Button>
          <Button variant="outline" onClick={exportUsers}>
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          {(isAdmin || isManager) && (
            <Button onClick={() => (window.location.hash = '#network_register_user')}>
              <UserPlus className="w-4 h-4 mr-2" />
              Novo Usuário
            </Button>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome, email ou cargo..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex items-center space-x-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Status</SelectItem>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="inactive">Inativo</SelectItem>
                  <SelectItem value="pending">Pendente</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={profileFilter}
                onValueChange={setProfileFilter}
              >
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Perfis" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os perfis</SelectItem>
                  {PROFILE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Results Count */}
          <div className="mt-4 text-sm text-muted-foreground">
            Mostrando {filteredUsers.length} de {users.length} usuários
          </div>
        </CardContent>
      </Card>

      {/* Users Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredUsers.map((user, index) => (
          <Card
            key={user.id || user.email || `user-${index}`}
            className="group hover:shadow-xl transition-all duration-300 hover:scale-[1.02] border-0 shadow-md hover:shadow-primary/10"
            style={{
              animationDelay: `${index * 100}ms`,
              animation: 'fadeIn 0.6s ease-out forwards',
            }}
            // onClick={() => handleUserClick(user)}
          >
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Avatar className="h-12 w-12 ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all">
                      <AvatarImage src={user.avatar} alt={user.name} />
                      <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/40 font-medium">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div
                      className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-background ${
                        user.status === 'active'
                          ? 'bg-green-500'
                          : user.status === 'pending'
                            ? 'bg-yellow-500'
                            : 'bg-gray-400'
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
                      {user.name}
                    </h3>
                    {/* <p className="text-xs text-muted-foreground truncate">
                      {user.role}
                    </p> */}
                  </div>
                </div>
                {(isAdmin || isManager) && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {/* <DropdownMenuItem
                      onClick={(e) => handleUserAction('visualizar', user, e)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      Visualizar
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={(e) => handleUserAction('editar', user, e)}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Editar
                    </DropdownMenuItem> */}
                      {user.status === 'active' ? (
                        <DropdownMenuItem
                          onClick={(e) =>
                            handleUserAction('desativar', user, e)
                          }
                        >
                          <UserX className="mr-2 h-4 w-4" />
                          Desativar
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem
                          onClick={(e) => handleUserAction('ativar', user, e)}
                        >
                          <UserCheck className="mr-2 h-4 w-4" />
                          Ativar
                        </DropdownMenuItem>
                      )}
                      {isAdmin && (isManagerRole(user.role) || isAdminRole(user.role)) && (
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            openManagerSitesModal(user);
                          }}
                        >
                          <Globe className="mr-2 h-4 w-4" />
                          Editar sites do gestor
                        </DropdownMenuItem>
                      )}
                      {/* <DropdownMenuItem
                        onClick={(e) => handleUserAction('excluir', user, e)}
                        className="text-red-600"
                      >
                        <Trash className="mr-2 h-4 w-4" />
                        Excluir
                      </DropdownMenuItem> */}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Status and Department */}
              <div className="flex items-center justify-between">
                <Badge className={getStatusColor(user.status)}>
                  {getStatusLabel(user.status)}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {getRoleLabel(user.role)}
                </Badge>
              </div>

              {/* Contact Info */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                  <Mail className="w-3 h-3" />
                  <span className="truncate">{user.email}</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                  <Phone className="w-3 h-3" />
                  <span>{user.phone}</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                  <MapPin className="w-3 h-3" />
                  <span>{user.location}</span>
                </div>
              </div>

              {/* Stats */}
              {/* <div className="grid grid-cols-2 gap-3 pt-3 border-t border-muted/50">
                <div className="text-center">
                  <p className="text-lg font-bold">{user.projects}</p>
                  <p className="text-xs text-muted-foreground">Projetos</p>
                </div>
                <div className="text-center">
                  <div
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPerformanceColor(
                      user.performance
                    )}`}
                  >
                    {user.performance}%
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Performance
                  </p>
                </div>
              </div> */}

              {/* Last Login */}
              <div className="flex items-center space-x-2 text-xs text-muted-foreground pt-2 border-t border-muted/50">
                <Calendar className="w-3 h-3" />
                <span>
                  Último login:{' '}
                  {user.lastLogin && !isNaN(new Date(user.lastLogin).getTime())
                    ? new Date(user.lastLogin).toLocaleDateString('pt-BR')
                    : '-'}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredUsers.length === 0 && (
        <div className="flex items-center justify-center h-64 border-2 border-dashed border-muted-foreground/25 rounded-lg">
          <div className="text-center">
            <UserCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              Nenhum usuário encontrado
            </h3>
            <p className="text-sm text-muted-foreground">
              Tente ajustar os filtros de busca ou adicione novos usuários.
            </p>
          </div>
        </div>
      )}

      <AlertDialog
        open={!!userToDelete}
        onOpenChange={(open) => !open && setUserToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir usuário</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir {userToDelete?.name}? Esta ação pode
              ser revertida posteriormente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmDeleteUser();
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={sitesModalOpen}
        onOpenChange={(open) => {
          setSitesModalOpen(open);
          if (!open) {
            setSelectedManager(null);
            setManagerSites([]);
            setSavingSiteIds([]);
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar sites do gestor</DialogTitle>
            <DialogDescription>
              {selectedManager
                ? `Ative ou desative sites para ${selectedManager.name}.`
                : 'Selecione os sites disponíveis para o gestor.'}
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[420px] overflow-auto border rounded-md p-3 space-y-3">
            {loadingManagerSites && (
              <div className="flex items-center justify-center py-10 text-muted-foreground">
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Carregando sites...
              </div>
            )}

            {!loadingManagerSites && managerSites.length === 0 && (
              <div className="py-8 text-center text-sm text-muted-foreground">
                Nenhum site disponível para este gestor.
              </div>
            )}

            {!loadingManagerSites &&
              managerSites.map((site) => {
                const isSaving = savingSiteIds.includes(site.id);
                return (
                  <div
                    key={site.id}
                    className="flex items-center justify-between rounded-md border p-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{site.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {site.domain || '-'}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span className="text-xs text-muted-foreground min-w-[48px] text-right">
                        {site.isActive ? 'Ativo' : 'Inativo'}
                      </span>
                      <Switch
                        checked={site.isActive}
                        disabled={isSaving || (selectedManager ? isAdminRole(selectedManager.role) : false)}
                        onCheckedChange={(checked) => {
                          if (checked !== site.isActive) {
                            void handleToggleManagerSite(site.id, checked);
                          }
                        }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSitesModalOpen(false)}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
