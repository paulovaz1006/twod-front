'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiService } from '@/lib/api';
import type { TeamResponse, TeamCreatePayload } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Search,
  Users,
  Crown,
  Mail,
  Plus,
  MoreHorizontal,
  Edit,
  Trash,
  RefreshCw,
  Globe,
} from 'lucide-react';
import { toast } from 'sonner';
import TeamDetails from './team-details';
import { usePermissions } from '@/hooks/user-permissions';

interface TeamMember {
  id: string;
  name: string;
  abbreviation?: string;
  avatar?: string;
  role: string;
  email: string;
}

interface Team {
  id: string;
  name: string;
  tags?: string[];
  manager: {
    id: string;
    name: string;
    avatar?: string;
    position: string;
    email: string;
    phone: string;
    location: string;
  };
  members: TeamMember[];
  description: string;
  department: string;
  performance: number;
}

interface ApiUser {
  id: number;
  name?: string;
  nome?: string;
  fullName?: string;
  full_name?: string;
  email?: string;
  profile?: string | { name?: string };
}

const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  user: 'Usuário',
  manager: 'Gerente',
  investor: 'Investidor',
};

function formatRole(role: string | undefined): string {
  if (!role) return '';
  const normalized = role.toLowerCase().trim();
  return ROLE_LABELS[normalized] ?? role;
}

function capitalizeTag(tag: string): string {
  if (!tag) return '';
  return tag.charAt(0).toUpperCase() + tag.slice(1).toLowerCase();
}

function mapApiTeamToTeam(apiTeam: TeamResponse): Team {
  const manager = apiTeam.manager ?? ({} as TeamResponse['manager']);
  const managerId = String(
    manager?.id ?? apiTeam.id_manager_user ?? apiTeam.idManagerUser ?? '',
  );
  const managerName = String(manager?.fullName ?? manager?.name ?? '');
  const managerRole = String(manager?.role ?? '');
  const members = apiTeam.members ?? [];
  const tags = apiTeam.tags ?? [];
  const department = tags[0] ?? '';

  return {
    id: String(apiTeam.id),
    name: apiTeam.name ?? '',
    manager: {
      id: managerId,
      name: managerName,
      avatar: manager?.profilePhoto,
      position: formatRole(managerRole),
      email: String(manager?.email ?? ''),
      phone: String(manager?.phone ?? '').trim() || '',
      location: String(manager?.address ?? '').trim() || '',
    },
    members: members.map((m) => {
      const tooltip = m.tooltip ?? {};
      return {
        id: String(m.id),
        name: String(tooltip.name ?? m.name ?? ''),
        abbreviation: m.abbreviation,
        avatar: m.profilePhoto,
        role: formatRole(
          tooltip.role ??
            (typeof m.profile === 'object' ? m.profile?.name : m.profile),
        ),
        email: String(m.email ?? ''),
      };
    }),
    description: String(apiTeam.description ?? ''),
    department,
    tags,
    performance: 0,
  };
}

interface TeamsPageProps {
  initialSelectedTeamId?: string;
}

const emptyForm: TeamCreatePayload & { tagsInput: string } = {
  name: '',
  description: '',
  tags: [],
  idManagerUser: 0,
  memberIds: [],
  siteIds: [],
  tagsInput: '',
};

let teamsFetchPromise: Promise<Team[]> | null = null;
let usersFetchPromise: Promise<ApiUser[]> | null = null;

export default function TeamsPage({ initialSelectedTeamId }: TeamsPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [teams, setTeams] = useState<Team[]>([]);
  const [filteredTeams, setFilteredTeams] = useState<Team[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(
    initialSelectedTeamId || null,
  );
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [teamToEdit, setTeamToEdit] = useState<Team | null>(null);
  const [teamToDelete, setTeamToDelete] = useState<Team | null>(null);
  const [form, setForm] = useState<TeamCreatePayload & { tagsInput: string }>(
    emptyForm,
  );
  const [saving, setSaving] = useState(false);
  const [availableSites, setAvailableSites] = useState<
    Array<{ id: number; domain: string; name?: string }>
  >([]);

  const loadTeams = useCallback(async (): Promise<Team[]> => {
    try {
      const list = await apiService.getTeams();
      const mapped = list.map(mapApiTeamToTeam);
      setTeams(mapped);
      setFilteredTeams(mapped);
      return mapped;
    } catch (error) {
      console.error('Erro ao carregar equipes:', error);
      toast.error('Falha ao carregar equipes', {
        description: 'Verifique sua conexão e tente novamente',
      });
      return [];
    }
  }, []);

  const loadUsers = useCallback(async (): Promise<ApiUser[]> => {
    try {
      const response = await apiService.getUserList();
      const list = Array.isArray(response)
        ? response
        : (response?.data ?? response?.users ?? []);
      const mapped = list.map((u: Record<string, unknown>) => {
        const displayName = String(
          u.fullName ?? u.full_name ?? u.name ?? u.nome ?? '',
        );
        return {
          id: Number(u.id ?? u.user_id ?? u.userId ?? 0),
          name: displayName,
          nome: displayName,
          email: String(u.email ?? u.userEmail ?? ''),
          profile: (u.profile ?? u.perfil) as ApiUser['profile'],
        };
      });
      setUsers(mapped);
      return mapped;
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      setUsers([]);
      return [];
    }
  }, []);

  useEffect(() => {
    const cleanup = () => {
      setTimeout(() => {
        teamsFetchPromise = null;
      }, 500);
    };
    const runFetch = async () => {
      if (!teamsFetchPromise) {
        teamsFetchPromise = loadTeams();
      }
      setLoading(true);
      try {
        const mapped = await teamsFetchPromise;
        setTeams(mapped);
        setFilteredTeams(mapped);
      } finally {
        setLoading(false);
      }
    };
    runFetch();
    return cleanup;
  }, [loadTeams]);

  useEffect(() => {
    let filtered = teams.filter(
      (team) =>
        team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        team.manager.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (team.department &&
          team.department.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (team.tags
          ?.join(' ')
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ??
          false),
    );
    setFilteredTeams(filtered);
  }, [teams, searchTerm]);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const getPerformanceColor = (performance: number) => {
    if (performance >= 90) return 'text-green-600 bg-green-100';
    if (performance >= 80) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const handleTeamClick = (teamId: string) => {
    setSelectedTeamId(teamId);
  };

  const handleBackToTeams = () => {
    setSelectedTeamId(null);
  };

  const loadSites = async () => {
    try {
      const sites = await apiService.getListSitesActiveView();
      const list = Array.isArray(sites) ? sites : (sites as any)?.data ?? [];
      setAvailableSites(
        list.map((s: any) => ({
          id: Number(s.id),
          domain: String(s.domain ?? ''),
          name: s.name || s.domain,
        })),
      );
    } catch {
      setAvailableSites([]);
    }
  };

  const openCreateDialog = async () => {
    setForm(emptyForm);
    setCreateDialogOpen(true);
    try {
      if (!usersFetchPromise) {
        usersFetchPromise = loadUsers();
      }
      const mapped = await usersFetchPromise;
      setUsers(mapped);
    } finally {
      usersFetchPromise = null;
    }
    loadSites();
  };

  const openEditDialog = async (team: Team) => {
    setTeamToEdit(team);
    const apiTeam = await apiService.getTeamById(team.id);
    setForm({
      name: team.name,
      description: team.description || '',
      tags: team.tags?.length ? team.tags : team.department ? [team.department] : [],
      idManagerUser: Number(team.manager.id) || 0,
      memberIds: team.members.map((m) => Number(m.id)).filter(Boolean),
      siteIds: (apiTeam.sites ?? []).map((s) => s.id),
      tagsInput: (team.tags?.length ? team.tags : team.department ? [team.department] : []).join(', '),
    });
    setEditDialogOpen(true);
    try {
      if (!usersFetchPromise) {
        usersFetchPromise = loadUsers();
      }
      const mapped = await usersFetchPromise;
      setUsers(mapped);
    } finally {
      usersFetchPromise = null;
    }
    loadSites();
  };

  const handleTagsInputChange = (value: string) => {
    setForm((p) => ({
      ...p,
      tagsInput: value,
      tags: value
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    }));
  };

  const handleCreateTeam = async () => {
    if (!form.name.trim()) {
      toast.error('Nome é obrigatório');
      return;
    }
    if (!form.idManagerUser) {
      toast.error('Selecione um gestor');
      return;
    }
    setSaving(true);
    try {
      await apiService.createTeam({
        name: form.name.trim(),
        description: form.description?.trim() || undefined,
        tags: form.tags?.length ? form.tags : undefined,
        idManagerUser: form.idManagerUser,
        memberIds: form.memberIds?.length ? form.memberIds : undefined,
        siteIds: form.siteIds?.length ? form.siteIds : undefined,
      });
      toast.success('Equipe criada com sucesso');
      setCreateDialogOpen(false);
      teamsFetchPromise = null;
      loadTeams();
    } catch (error) {
      console.error('Erro ao criar equipe:', error);
      toast.error('Falha ao criar equipe', {
        description: 'Tente novamente mais tarde',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateTeam = async () => {
    if (!teamToEdit) return;
    if (!form.name.trim()) {
      toast.error('Nome é obrigatório');
      return;
    }
    if (!form.idManagerUser) {
      toast.error('Selecione um gestor');
      return;
    }
    setSaving(true);
    try {
      await apiService.updateTeam(teamToEdit.id, {
        name: form.name.trim(),
        description: form.description?.trim() || undefined,
        tags: form.tags?.length ? form.tags : undefined,
        idManagerUser: form.idManagerUser,
        memberIds: form.memberIds ?? [],
        siteIds: form.siteIds ?? [],
      });
      toast.success('Equipe atualizada com sucesso');
      setEditDialogOpen(false);
      setTeamToEdit(null);
      teamsFetchPromise = null;
      loadTeams();
    } catch (error) {
      console.error('Erro ao atualizar equipe:', error);
      toast.error('Falha ao atualizar equipe', {
        description: 'Tente novamente mais tarde',
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteTeam = async () => {
    if (!teamToDelete) return;
    try {
      await apiService.deleteTeam(teamToDelete.id);
      toast.success(`${teamToDelete.name} excluído com sucesso`);
      setTeamToDelete(null);
      loadTeams();
    } catch (error) {
      console.error('Erro ao excluir equipe:', error);
      toast.error('Falha ao excluir equipe', {
        description: 'Tente novamente mais tarde',
      });
    }
  };

  const toggleMember = (userId: number) => {
    setForm((p) => {
      const ids = p.memberIds ?? [];
      const has = ids.includes(userId);
      return {
        ...p,
        memberIds: has ? ids.filter((id) => id !== userId) : [...ids, userId],
      };
    });
  };

  const toggleSite = (siteId: number) => {
    setForm((p) => {
      const ids = p.siteIds ?? [];
      const has = ids.includes(siteId);
      return {
        ...p,
        siteIds: has ? ids.filter((id) => id !== siteId) : [...ids, siteId],
      };
    });
  };

  const { hasPermission } = usePermissions();
  const canManage =
    hasPermission('network_teams', 'create', 'admin') ||
    hasPermission('network_teams', 'create', 'manager');

  if (selectedTeamId) {
    return <TeamDetails teamId={selectedTeamId} onBack={handleBackToTeams} />;
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        <div className="h-12 bg-muted rounded loading-skeleton" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-80 bg-muted rounded-lg loading-skeleton"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink
              href="#"
              className="hover:text-primary transition-colors"
            >
              Network
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Teams</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Teams</h1>
          <p className="text-muted-foreground">
            Gerencie suas equipes e colaboradores
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={loadTeams}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
          {canManage && (
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Team
            </Button>
          )}
        </div>
      </div>

      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar equipes, gestores ou tags..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 transition-all duration-200 focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredTeams.map((team, index) => (
          <Card
            key={team.id}
            className="group hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer border-0 shadow-md hover:shadow-primary/10"
            style={{
              animationDelay: `${index * 100}ms`,
              animation: 'fadeIn 0.6s ease-out forwards',
            }}
            onClick={() => handleTeamClick(team.id)}
          >
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg group-hover:text-primary transition-colors">
                    {team.name}
                  </CardTitle>
                  {(team.tags?.length ? team.tags : team.department ? [team.department] : []).map(
                    (tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="mt-2 mr-1"
                      >
                        {capitalizeTag(tag)}
                      </Badge>
                    ),
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {team.performance > 0 && (
                    <div
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getPerformanceColor(
                        team.performance,
                      )}`}
                    >
                      {team.performance}%
                    </div>
                  )}
                  {canManage && (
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
                      <DropdownMenuContent
                        align="end"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditDialog(team);
                          }}
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            setTeamToDelete(team);
                          }}
                          className="text-red-600"
                        >
                          <Trash className="mr-2 h-4 w-4" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg group-hover:bg-muted/50 transition-colors">
                <div className="relative">
                  <Avatar className="h-12 w-12 ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all">
                    <AvatarImage
                      src={team.manager.avatar}
                      alt={team.manager.name}
                    />
                    <AvatarFallback className="bg-primary text-primary-foreground font-medium">
                      {getInitials(team.manager.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
                    <Crown className="h-2.5 w-2.5 text-white" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {team.manager.name}
                  </p>
                  {team.manager.position && (
                    <p className="text-xs text-muted-foreground truncate">
                      {team.manager.position}
                    </p>
                  )}
                  {team.manager.email && (
                    <div className="flex items-center space-x-2 mt-1">
                      <Mail className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground truncate">
                        {team.manager.email}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {team.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {team.description}
                </p>
              )}

              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium flex items-center space-x-1">
                    <Users className="h-4 w-4" />
                    <span>Membros ({team.members.length})</span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {team.members.slice(0, 8).map((member, memberIndex) => (
                    <div
                      key={member.id}
                      className="group/member relative"
                      style={{
                        animationDelay: `${index * 100 + memberIndex * 50}ms`,
                        animation: 'fadeIn 0.4s ease-out forwards',
                      }}
                    >
                      <Avatar className="h-8 w-8 hover:scale-110 transition-transform cursor-pointer ring-2 ring-background hover:ring-primary/50">
                        <AvatarImage src={member.avatar} alt={member.name} />
                        <AvatarFallback className="text-xs bg-gradient-to-br from-primary/20 to-primary/40">
                          {member.abbreviation || getInitials(member.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover/member:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                        <div className="font-medium">{member.name}</div>
                        {member.role && (
                          <div className="text-gray-300">{member.role}</div>
                        )}
                        {member.email && (
                          <div className="text-gray-300">{member.email}</div>
                        )}
                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-black" />
                      </div>
                    </div>
                  ))}
                  {team.members.length > 8 && (
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer">
                      +{team.members.length - 8}
                    </div>
                  )}
                </div>
              </div>

            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTeams.length === 0 && (
        <div className="flex items-center justify-center h-64 border-2 border-dashed border-muted-foreground/25 rounded-lg">
          <div className="text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              Nenhuma equipe encontrada
            </h3>
            <p className="text-sm text-muted-foreground">
              Tente ajustar os filtros de busca ou verifique se há equipes
              cadastradas.
            </p>
          </div>
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Nova Equipe</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome *</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Nome da equipe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                value={form.description ?? ''}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Descrição da equipe"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tags">Tags (separadas por vírgula)</Label>
              <Input
                id="tags"
                value={form.tagsInput}
                onChange={(e) => handleTagsInputChange(e.target.value)}
                placeholder="marketing, social, campanhas"
              />
            </div>
            <div className="space-y-2">
              <Label>Gestor *</Label>
              <Select
                value={form.idManagerUser ? String(form.idManagerUser) : ''}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, idManagerUser: Number(v) || 0 }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o gestor" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={String(u.id)}>
                      {u.name || u.nome || `Usuário ${u.id}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Membros</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-between">
                    {form.memberIds?.length
                      ? `${form.memberIds.length} membro(s) selecionado(s)`
                      : 'Selecionar membros'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-[var(--radix-popover-trigger-width)] p-0"
                  align="start"
                >
                  <div className="max-h-48 overflow-y-auto p-2 space-y-2">
                    {users
                      .filter((u) => u.id !== form.idManagerUser)
                      .map((u) => (
                        <div
                          key={u.id}
                          className="flex items-center space-x-2 p-2 rounded hover:bg-muted"
                        >
                          <Checkbox
                            id={`member-${u.id}`}
                            checked={form.memberIds?.includes(u.id) ?? false}
                            onCheckedChange={() => toggleMember(u.id)}
                          />
                          <label
                            htmlFor={`member-${u.id}`}
                            className="text-sm cursor-pointer flex-1"
                          >
                            {u.name || u.nome || `Usuário ${u.id}`}
                          </label>
                        </div>
                      ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>
                <Globe className="inline h-4 w-4 mr-1" />
                Sites / Projetos
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-between">
                    {form.siteIds?.length
                      ? `${form.siteIds.length} site(s) selecionado(s)`
                      : 'Selecionar sites'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-[var(--radix-popover-trigger-width)] p-0"
                  align="start"
                >
                  <div className="max-h-48 overflow-y-auto p-2 space-y-2">
                    {availableSites.map((site) => (
                      <div
                        key={site.id}
                        className="flex items-center space-x-2 p-2 rounded hover:bg-muted"
                      >
                        <Checkbox
                          id={`site-${site.id}`}
                          checked={form.siteIds?.includes(site.id) ?? false}
                          onCheckedChange={() => toggleSite(site.id)}
                        />
                        <label
                          htmlFor={`site-${site.id}`}
                          className="text-sm cursor-pointer flex-1"
                        >
                          {site.name || site.domain}
                        </label>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button onClick={handleCreateTeam} disabled={saving}>
              {saving ? 'Salvando...' : 'Criar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={editDialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            setEditDialogOpen(false);
            setTeamToEdit(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Equipe</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nome *</Label>
              <Input
                id="edit-name"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Nome da equipe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Descrição</Label>
              <Textarea
                id="edit-description"
                value={form.description ?? ''}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Descrição da equipe"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-tags">Tags (separadas por vírgula)</Label>
              <Input
                id="edit-tags"
                value={form.tagsInput}
                onChange={(e) => handleTagsInputChange(e.target.value)}
                placeholder="marketing, social, campanhas"
              />
            </div>
            <div className="space-y-2">
              <Label>Gestor *</Label>
              <Select
                value={form.idManagerUser ? String(form.idManagerUser) : ''}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, idManagerUser: Number(v) || 0 }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o gestor" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={String(u.id)}>
                      {u.name || u.nome || `Usuário ${u.id}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Membros</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-between">
                    {form.memberIds?.length
                      ? `${form.memberIds.length} membro(s) selecionado(s)`
                      : 'Selecionar membros'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-[var(--radix-popover-trigger-width)] p-0"
                  align="start"
                >
                  <div className="max-h-48 overflow-y-auto p-2 space-y-2">
                    {users
                      .filter((u) => u.id !== form.idManagerUser)
                      .map((u) => (
                        <div
                          key={u.id}
                          className="flex items-center space-x-2 p-2 rounded hover:bg-muted"
                        >
                          <Checkbox
                            id={`edit-member-${u.id}`}
                            checked={form.memberIds?.includes(u.id) ?? false}
                            onCheckedChange={() => toggleMember(u.id)}
                          />
                          <label
                            htmlFor={`edit-member-${u.id}`}
                            className="text-sm cursor-pointer flex-1"
                          >
                            {u.name || u.nome || `Usuário ${u.id}`}
                          </label>
                        </div>
                      ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>
                <Globe className="inline h-4 w-4 mr-1" />
                Sites / Projetos
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-between">
                    {form.siteIds?.length
                      ? `${form.siteIds.length} site(s) selecionado(s)`
                      : 'Selecionar sites'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-[var(--radix-popover-trigger-width)] p-0"
                  align="start"
                >
                  <div className="max-h-48 overflow-y-auto p-2 space-y-2">
                    {availableSites.map((site) => (
                      <div
                        key={site.id}
                        className="flex items-center space-x-2 p-2 rounded hover:bg-muted"
                      >
                        <Checkbox
                          id={`edit-site-${site.id}`}
                          checked={form.siteIds?.includes(site.id) ?? false}
                          onCheckedChange={() => toggleSite(site.id)}
                        />
                        <label
                          htmlFor={`edit-site-${site.id}`}
                          className="text-sm cursor-pointer flex-1"
                        >
                          {site.name || site.domain}
                        </label>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleUpdateTeam} disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!teamToDelete}
        onOpenChange={(open) => !open && setTeamToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir equipe</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir {teamToDelete?.name}? Esta ação não
              pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmDeleteTeam();
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
