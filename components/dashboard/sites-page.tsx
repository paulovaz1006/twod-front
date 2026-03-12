'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiService } from '@/lib/api';
import type { SiteResponse, SiteCreatePayload } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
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
  Search,
  Plus,
  MoreHorizontal,
  Edit,
  Trash,
  RefreshCw,
  Globe,
  Eye,
  EyeOff,
  LogIn,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { usePermissions } from '@/hooks/user-permissions';
import { cn, formatCurrency, formatPercentage } from '@/lib/utils';
import { DateRange } from 'react-day-picker';

interface Site {
  id: string;
  name: string;
  domain: string;
  banner?: string;
  status: 'active' | 'inactive';
  manager: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  revenue: number;
  investment: number;
  profit: number;
  commission: number;
  roi: number;
  pricingRule: string;
  translation: string;
  language: string;
  onePressLoginUrl?: string;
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

interface SiteFormState {
  domain: string;
  name: string;
  status: string;
  idManagerUser: number;
  price_rule: string;
  translation: string;
  language: string;
  cover_photo: string;
}

interface DashboardTableRow {
  domain: string;
  revenue: number;
  investment: number;
  profit: number;
  roi: number;
}

const emptyForm: SiteFormState = {
  domain: '',
  name: '',
  status: 'ativo',
  idManagerUser: 0,
  price_rule: 'none',
  translation: 'none',
  language: 'portuguese',
  cover_photo: '',
};

function getStatusColor(status: string) {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    case 'inactive':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case 'active':
      return 'Ativo';
    case 'inactive':
      return 'Inativo';
    default:
      return status;
  }
}

function getPricingRuleLabel(rule: string) {
  switch (rule) {
    case 'hybrid':
      return 'Híbrida';
    case 'automatic':
      return 'Automática';
    case 'none':
      return 'Nenhuma';
    default:
      return rule;
  }
}

function getTranslationLabel(_translation: string) {
  return 'TranslateX';
}

const LANGUAGES: Record<string, { label: string; flag: string }> = {
  // Nomes completos
  portuguese: { label: 'Português', flag: '🇧🇷' },
  english: { label: 'Inglês', flag: '🇺🇸' },
  spanish: { label: 'Espanhol', flag: '🇪🇸' },
  french: { label: 'Francês', flag: '🇫🇷' },
  german: { label: 'Alemão', flag: '🇩🇪' },
  italian: { label: 'Italiano', flag: '🇮🇹' },
  dutch: { label: 'Holandês', flag: '🇳🇱' },
  japanese: { label: 'Japonês', flag: '🇯🇵' },
  chinese: { label: 'Chinês', flag: '🇨🇳' },
  korean: { label: 'Coreano', flag: '🇰🇷' },
  russian: { label: 'Russo', flag: '🇷🇺' },
  arabic: { label: 'Árabe', flag: '🇸🇦' },
  turkish: { label: 'Turco', flag: '🇹🇷' },
  polish: { label: 'Polonês', flag: '🇵🇱' },
  swedish: { label: 'Sueco', flag: '🇸🇪' },
  norwegian: { label: 'Norueguês', flag: '🇳🇴' },
  danish: { label: 'Dinamarquês', flag: '🇩🇰' },
  finnish: { label: 'Finlandês', flag: '🇫🇮' },
  greek: { label: 'Grego', flag: '🇬🇷' },
  czech: { label: 'Tcheco', flag: '🇨🇿' },
  romanian: { label: 'Romeno', flag: '🇷🇴' },
  hungarian: { label: 'Húngaro', flag: '🇭🇺' },
  hebrew: { label: 'Hebraico', flag: '🇮🇱' },
  thai: { label: 'Tailandês', flag: '🇹🇭' },
  indonesian: { label: 'Indonésio', flag: '🇮🇩' },
  vietnamese: { label: 'Vietnamita', flag: '🇻🇳' },
  hindi: { label: 'Hindi', flag: '🇮🇳' },
  // Códigos ISO (retornados pela API)
  pt: { label: 'Português', flag: '🇧🇷' },
  'pt-br': { label: 'Português', flag: '🇧🇷' },
  en: { label: 'Inglês', flag: '🇺🇸' },
  'en-us': { label: 'Inglês', flag: '🇺🇸' },
  'en-gb': { label: 'Inglês', flag: '🇬🇧' },
  es: { label: 'Espanhol', flag: '🇪🇸' },
  fr: { label: 'Francês', flag: '🇫🇷' },
  de: { label: 'Alemão', flag: '🇩🇪' },
  it: { label: 'Italiano', flag: '🇮🇹' },
  nl: { label: 'Holandês', flag: '🇳🇱' },
  ja: { label: 'Japonês', flag: '🇯🇵' },
  zh: { label: 'Chinês', flag: '🇨🇳' },
  ko: { label: 'Coreano', flag: '🇰🇷' },
  ru: { label: 'Russo', flag: '🇷🇺' },
  ar: { label: 'Árabe', flag: '🇸🇦' },
  tr: { label: 'Turco', flag: '🇹🇷' },
  pl: { label: 'Polonês', flag: '🇵🇱' },
  sv: { label: 'Sueco', flag: '🇸🇪' },
  no: { label: 'Norueguês', flag: '🇳🇴' },
  da: { label: 'Dinamarquês', flag: '🇩🇰' },
  fi: { label: 'Finlandês', flag: '🇫🇮' },
  el: { label: 'Grego', flag: '🇬🇷' },
  cs: { label: 'Tcheco', flag: '🇨🇿' },
  ro: { label: 'Romeno', flag: '🇷🇴' },
  hu: { label: 'Húngaro', flag: '🇭🇺' },
  he: { label: 'Hebraico', flag: '🇮🇱' },
  th: { label: 'Tailandês', flag: '🇹🇭' },
  id: { label: 'Indonésio', flag: '🇮🇩' },
  vi: { label: 'Vietnamita', flag: '🇻🇳' },
  hi: { label: 'Hindi', flag: '🇮🇳' },
};

function getLanguageLabel(language: string) {
  const key = language.toLowerCase();
  return LANGUAGES[key]?.label ?? language;
}

function getLanguageFlag(language: string) {
  const key = language.toLowerCase();
  return LANGUAGES[key]?.flag ?? '🌐';
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

function mapApiSiteToSite(apiSite: SiteResponse, users: ApiUser[]): Site {
  const managerId = apiSite.manager?.id ?? 0;
  const managerEmail = apiSite.manager?.email ?? '';
  const matchedUser = users.find((u) => u.id === managerId);
  const managerName = matchedUser
    ? String(matchedUser.fullName ?? matchedUser.full_name ?? matchedUser.name ?? matchedUser.nome ?? '')
    : '';

  const rawStatus = (apiSite.status ?? '').toLowerCase();
  const status: 'active' | 'inactive' =
    rawStatus === 'ativo' || rawStatus === 'active' ? 'active' : 'inactive';

  return {
    id: String(apiSite.id),
    name: apiSite.name ?? apiSite.domain ?? '',
    domain: apiSite.domain ?? '',
    banner: apiSite.cover_photo,
    status,
    manager: {
      id: String(managerId),
      name: managerName || managerEmail,
      email: managerEmail,
    },
    revenue: Number(apiSite.revenue) || 0,
    investment: Number(apiSite.investment) || 0,
    profit: Number(apiSite.profit) || 0,
    commission: Number(apiSite.commission) || 0,
    roi: Number(apiSite.roi) || 0,
    pricingRule: apiSite.price_rule ?? 'none',
    translation: apiSite.translation ?? 'none',
    language: apiSite.language ?? 'portuguese',
    onePressLoginUrl: apiSite.one_press_login_url,
  };
}

let sitesFetchPromise: Promise<{ sites: Site[]; users: ApiUser[] }> | null = null;

function getDefaultDateRange(): DateRange {
  const now = new Date();
  return {
    from: new Date(now.getFullYear(), now.getMonth(), 1),
    to: now,
  };
}

function mergeSitesWithMetrics(sites: Site[], tableData: DashboardTableRow[]): Site[] {
  const metricsMap = new Map<string, DashboardTableRow>();
  for (const row of tableData) {
    if (row.domain) {
      metricsMap.set(row.domain.toLowerCase(), row);
    }
  }
  return sites.map((site) => {
    const metrics = metricsMap.get(site.domain.toLowerCase());
    if (metrics) {
      return {
        ...site,
        revenue: Number(metrics.revenue) || 0,
        investment: Number(metrics.investment) || 0,
        profit: Number(metrics.profit) || 0,
        roi: Number(metrics.roi) || 0,
      };
    }
    return { ...site, revenue: 0, investment: 0, profit: 0, roi: 0 };
  });
}

export default function SitesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [sites, setSites] = useState<Site[]>([]);
  const [filteredSites, setFilteredSites] = useState<Site[]>([]);
  const [hideValues, setHideValues] = useState(false);
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [dateRange, setDateRange] = useState<DateRange>(getDefaultDateRange);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [siteToEdit, setSiteToEdit] = useState<Site | null>(null);
  const [siteToDelete, setSiteToDelete] = useState<Site | null>(null);
  const [form, setForm] = useState<SiteFormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async (range?: DateRange) => {
    const effectiveRange = range ?? dateRange;
    try {
      const [sitesData, usersResponse, tableData] = await Promise.all([
        apiService.getSites(),
        apiService.getUserList(),
        apiService.getDashboardTable(effectiveRange),
      ]);

      const userList = Array.isArray(usersResponse)
        ? usersResponse
        : ((usersResponse as any)?.data ?? (usersResponse as any)?.users ?? []);
      const mappedUsers: ApiUser[] = userList.map((u: Record<string, unknown>) => ({
        id: Number(u.id ?? u.user_id ?? u.userId ?? 0),
        name: String(u.fullName ?? u.full_name ?? u.name ?? u.nome ?? ''),
        nome: String(u.fullName ?? u.full_name ?? u.name ?? u.nome ?? ''),
        email: String(u.email ?? u.userEmail ?? ''),
        profile: (u.profile ?? u.perfil) as ApiUser['profile'],
      }));

      const mapped = sitesData.map((s) => mapApiSiteToSite(s, mappedUsers));
      const dashboardRows = Array.isArray(tableData) ? tableData : [];
      const mergedSites = mergeSitesWithMetrics(mapped, dashboardRows);

      setSites(mergedSites);
      setFilteredSites(mergedSites);
      setUsers(mappedUsers);
      return { sites: mergedSites, users: mappedUsers };
    } catch (error) {
      console.error('Erro ao carregar sites:', error);
      toast.error('Falha ao carregar sites', {
        description: 'Verifique sua conexão e tente novamente',
      });
      return { sites: [], users: [] };
    }
  }, [dateRange]);

  useEffect(() => {
    const cleanup = () => {
      setTimeout(() => {
        sitesFetchPromise = null;
      }, 500);
    };
    const runFetch = async () => {
      if (!sitesFetchPromise) {
        sitesFetchPromise = loadData();
      }
      setLoading(true);
      try {
        const result = await sitesFetchPromise;
        setSites(result.sites);
        setFilteredSites(result.sites);
        setUsers(result.users);
      } finally {
        setLoading(false);
      }
    };
    runFetch();
    return cleanup;
  }, [loadData]);

  useEffect(() => {
    const filtered = sites.filter(
      (site) =>
        site.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        site.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
        site.manager.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );
    setFilteredSites(filtered);
  }, [sites, searchTerm]);

  const loadMetrics = useCallback(async (range: DateRange) => {
    if (!range?.from || !range?.to) return;
    try {
      const tableData = await apiService.getDashboardTable(range);
      const dashboardRows = Array.isArray(tableData) ? tableData : [];
      setSites((prev) => {
        const merged = mergeSitesWithMetrics(prev, dashboardRows);
        return merged;
      });
    } catch (error) {
      console.error('Erro ao carregar métricas:', error);
    }
  }, []);

  const handleDateRangeChange = (range: DateRange | undefined) => {
    if (!range) {
      setDateRange({ from: undefined, to: undefined });
      return;
    }
    setDateRange(range);
    // Only fetch when both dates are selected and form a complete range
    if (range.from && range.to && range.from.getTime() !== range.to.getTime()) {
      loadMetrics(range);
    }
  };

  const handleRefresh = () => {
    sitesFetchPromise = null;
    setLoading(true);
    loadData().then((result) => {
      setSites(result.sites);
      setFilteredSites(result.sites);
      setUsers(result.users);
      setLoading(false);
    });
  };

  const openCreateDialog = () => {
    setForm(emptyForm);
    setCreateDialogOpen(true);
  };

  const openEditDialog = (site: Site) => {
    setSiteToEdit(site);
    setForm({
      domain: site.domain,
      name: site.name,
      status: site.status === 'active' ? 'ativo' : 'inativo',
      idManagerUser: Number(site.manager.id) || 0,
      price_rule: site.pricingRule,
      translation: site.translation,
      language: site.language,
      cover_photo: site.banner ?? '',
    });
    setEditDialogOpen(true);
  };

  const handleCreateSite = async () => {
    if (!form.domain.trim()) {
      toast.error('Domínio é obrigatório');
      return;
    }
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
      await apiService.createSite({
        domain: form.domain.trim(),
        name: form.name.trim(),
        status: form.status,
        idManagerUser: form.idManagerUser,
        price_rule: form.price_rule,
        translation: form.translation,
        language: form.language,
        cover_photo: form.cover_photo.trim() || undefined,
      });
      toast.success('Site criado com sucesso');
      setCreateDialogOpen(false);
      sitesFetchPromise = null;
      handleRefresh();
    } catch (error) {
      console.error('Erro ao criar site:', error);
      toast.error('Falha ao criar site', {
        description: 'Tente novamente mais tarde',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSite = async () => {
    if (!siteToEdit) return;
    if (!form.domain.trim()) {
      toast.error('Domínio é obrigatório');
      return;
    }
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
      await apiService.updateSite(siteToEdit.id, {
        domain: form.domain.trim(),
        name: form.name.trim(),
        status: form.status,
        idManagerUser: form.idManagerUser,
        price_rule: form.price_rule,
        translation: form.translation,
        language: form.language,
        cover_photo: form.cover_photo.trim() || undefined,
      });
      toast.success('Site atualizado com sucesso');
      setEditDialogOpen(false);
      setSiteToEdit(null);
      sitesFetchPromise = null;
      handleRefresh();
    } catch (error) {
      console.error('Erro ao atualizar site:', error);
      toast.error('Falha ao atualizar site', {
        description: 'Tente novamente mais tarde',
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteSite = async () => {
    if (!siteToDelete) return;
    try {
      await apiService.deleteSite(siteToDelete.id);
      toast.success(`${siteToDelete.name} excluído com sucesso`);
      setSiteToDelete(null);
      sitesFetchPromise = null;
      handleRefresh();
    } catch (error) {
      console.error('Erro ao excluir site:', error);
      toast.error('Falha ao excluir site', {
        description: 'Tente novamente mais tarde',
      });
    }
  };

  const toggleHideValues = () => {
    setHideValues((prev) => !prev);
  };

  const { hasPermission } = usePermissions();
  const canManage =
    hasPermission('projects_sites', 'create', 'admin') ||
    hasPermission('projects_sites', 'create', 'manager');

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        <div className="h-12 bg-muted rounded loading-skeleton" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-[500px] bg-muted rounded-lg loading-skeleton"
            />
          ))}
        </div>
      </div>
    );
  }

  const renderSiteForm = (idPrefix: string) => (
    <div className="space-y-4 py-4">
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-domain`}>Domínio *</Label>
        <Input
          id={`${idPrefix}-domain`}
          value={form.domain}
          onChange={(e) => setForm((p) => ({ ...p, domain: e.target.value }))}
          placeholder="https://exemplo.com"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-name`}>Nome *</Label>
        <Input
          id={`${idPrefix}-name`}
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          placeholder="Nome do site"
        />
      </div>
      <div className="space-y-2">
        <Label>Status *</Label>
        <Select
          value={form.status}
          onValueChange={(v) => setForm((p) => ({ ...p, status: v }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione o status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ativo">Ativo</SelectItem>
            <SelectItem value="inativo">Inativo</SelectItem>
          </SelectContent>
        </Select>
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
        <Label>Regra de Preço</Label>
        <Select
          value={form.price_rule}
          onValueChange={(v) => setForm((p) => ({ ...p, price_rule: v }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione a regra" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="hybrid">Híbrida</SelectItem>
            <SelectItem value="automatic">Automática</SelectItem>
            <SelectItem value="none">Nenhuma</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Tradução</Label>
        <Select
          value={form.translation}
          onValueChange={(v) => setForm((p) => ({ ...p, translation: v }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione a tradução" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="gtranslate">GTranslate</SelectItem>
            <SelectItem value="translatepress">TranslatePress</SelectItem>
            <SelectItem value="none">Nenhuma</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Idioma</Label>
        <Select
          value={form.language}
          onValueChange={(v) => setForm((p) => ({ ...p, language: v }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione o idioma" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="portuguese">Português</SelectItem>
            <SelectItem value="english">Inglês</SelectItem>
            <SelectItem value="spanish">Espanhol</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-banner`}>Banner URL</Label>
        <Input
          id={`${idPrefix}-banner`}
          value={form.cover_photo}
          onChange={(e) =>
            setForm((p) => ({ ...p, cover_photo: e.target.value }))
          }
          placeholder="https://exemplo.com/imagem.jpg"
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6 fade-in">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink
              href="#"
              className="hover:text-primary transition-colors"
            >
              Projects
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Sites</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sites</h1>
          <p className="text-muted-foreground">
            Gerenciamento e monitoramento de sites e projetos
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
          {canManage && (
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Site
            </Button>
          )}
        </div>
      </div>

      {/* Date Range Picker */}
      <div>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'w-[260px] justify-start text-left font-normal',
                !dateRange?.from && 'text-muted-foreground',
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateRange?.from ? (
                dateRange.to ? (
                  <>
                    {format(dateRange.from, 'dd/MM/yyyy', { locale: ptBR })} -{' '}
                    {format(dateRange.to, 'dd/MM/yyyy', { locale: ptBR })}
                  </>
                ) : (
                  format(dateRange.from, 'dd/MM/yyyy', { locale: ptBR })
                )
              ) : (
                'Selecionar período'
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={dateRange?.from}
              selected={dateRange}
              onSelect={handleDateRangeChange}
              numberOfMonths={2}
              locale={ptBR}
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar sites, domínios ou gestores..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 transition-all duration-200 focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <Button variant="outline" size="sm" onClick={toggleHideValues}>
          {hideValues ? (
            <>
              <Eye className="h-4 w-4 mr-2" />
              Mostrar Valores
            </>
          ) : (
            <>
              <EyeOff className="h-4 w-4 mr-2" />
              Ocultar Valores
            </>
          )}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredSites.map((site, index) => (
          <Card
            key={site.id}
            className="group overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-[1.02] border-0 shadow-md hover:shadow-primary/10"
            style={{
              animationDelay: `${index * 100}ms`,
              animation: 'fadeIn 0.6s ease-out forwards',
            }}
          >
            {/* Banner */}
            <div className="relative">
              <div
                className="h-48 bg-cover bg-center bg-muted"
                style={
                  site.banner
                    ? { backgroundImage: `url(${site.banner})` }
                    : undefined
                }
              >
                {!site.banner && (
                  <div className="h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/30">
                    <span className="text-2xl font-bold text-primary/60">
                      {(site.name || site.domain).replace(/\.com$/, '')}
                    </span>
                  </div>
                )}
                <div className="absolute top-2 right-2 flex items-center gap-1">
                  {canManage && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 bg-black/20 hover:bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {/* <DropdownMenuItem onClick={() => openEditDialog(site)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem> */}
                        {/* <DropdownMenuItem
                          onClick={() => setSiteToDelete(site)}
                          className="text-red-600"
                        >
                          <Trash className="mr-2 h-4 w-4" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent> */}
                       <DropdownMenuItem
                          onClick={async () => {
                            try {
                              await fetch('http://localhost:8080/sites/active', {
                                method: 'PATCH',
                                headers: {
                                  'Authorization': `Bearer ${apiService.getToken()}`,
                                  'Content-Type': 'application/json',
                                },
                                body: JSON.stringify({
                                  siteId: site.id,
                                  active: site.status === 'inactive',
                                }),
                              });
                              toast.success(`Site ${site.status === 'inactive' ? 'ativado' : 'inativado'} com sucesso!`);
                              handleRefresh();
                            } catch (error) {
                              toast.error('Erro ao atualizar status do site');
                            }
                          }}
                          className={site.status === 'active' ? 'text-red-600' : 'text-green-600'}
                        >
                          {site.status === 'active' ? (
                            <>
                              <Trash className="mr-2 h-4 w-4" />
                              Inativar
                            </>
                          ) : (
                            <>
                              <Edit className="mr-2 h-4 w-4" />
                              Ativar
                            </>
                          )}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>

              {/* Manager Avatar */}
              <div className="absolute -bottom-6 left-6">
                <Avatar className="h-12 w-12 ring-4 ring-background">
                  <AvatarImage
                    src={site.manager.avatar}
                    alt={site.manager.name}
                  />
                  <AvatarFallback className="bg-primary text-primary-foreground font-medium">
                    {site.domain.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>

            {/* Content */}
            <CardContent className="pt-8 space-y-4">
              {/* Site and Manager Info */}
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg group-hover:text-primary transition-colors truncate">
                    {site.name}
                  </h3>
                  <Badge className={getStatusColor(site.status)}>
                    {getStatusLabel(site.status)}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {site.manager.name}
                </p>
                <a
                  href={
                    site.domain.startsWith('http')
                      ? site.domain
                      : `https://${site.domain}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:underline flex items-center mt-1"
                >
                  {site.domain}
                  <Globe className="ml-1 h-3 w-3" />
                </a>
              </div>

              {/* Metrics */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Receita</span>
                  <span className="font-medium text-green-600">
                    {hideValues ? '••••••' : formatCurrency(site.revenue)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Investimento
                  </span>
                  <span className="font-medium text-red-600">
                    {hideValues ? '••••••' : formatCurrency(site.investment)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Lucro</span>
                  <span className="font-medium text-blue-600">
                    {hideValues ? '••••••' : formatCurrency(site.profit)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Comissão
                  </span>
                  <span className="font-medium text-purple-600">
                    {hideValues ? '••••••' : formatCurrency(site.commission)}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">ROI</span>
                    <span className="font-medium">
                      {hideValues ? '••••••' : formatPercentage(site.roi)}
                    </span>
                  </div>
                  <Progress
                    value={hideValues ? 0 : site.roi > 200 ? 100 : site.roi / 2}
                    className="h-2"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Tradução
                  </span>
                  <Badge variant="outline">
                    {getTranslationLabel(site.translation)}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Idioma</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">
                      {getLanguageFlag(site.language)}
                    </span>
                    <span className="text-sm">
                      {getLanguageLabel(site.language)}
                    </span>
                  </div>
                </div>
              </div>

              {/* OnePress Login */}
              {site.onePressLoginUrl && (
                <div className="pt-4 border-t">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() =>
                      window.open(site.onePressLoginUrl, '_blank')
                    }
                  >
                    <LogIn className="w-4 h-4 mr-2" />
                    OnePress Login
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredSites.length === 0 && (
        <div className="flex items-center justify-center h-64 border-2 border-dashed border-muted-foreground/25 rounded-lg">
          <div className="text-center">
            <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              Nenhum site encontrado
            </h3>
            <p className="text-sm text-muted-foreground">
              Tente ajustar os filtros de busca ou adicione novos sites.
            </p>
          </div>
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Novo Site</DialogTitle>
          </DialogHeader>
          {renderSiteForm('create')}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button onClick={handleCreateSite} disabled={saving}>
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
            setSiteToEdit(null);
          }
        }}
      >
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Site</DialogTitle>
          </DialogHeader>
          {renderSiteForm('edit')}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleUpdateSite} disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!siteToDelete}
        onOpenChange={(open) => !open && setSiteToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir site</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir {siteToDelete?.name}? Esta ação não
              pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmDeleteSite();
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
