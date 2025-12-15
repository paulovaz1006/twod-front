'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  FileText,
  Clock,
  History,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiService } from '@/lib/api';
import { usePermissions } from '@/hooks/user-permissions';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Site {
  id: number | string;
  site?: string; // Nome do site
  domain?: string;
  user_name?: string;
  user_email?: string;
  wordpress_api_key?: string;
  default_language?: string;
  category?: string[]; // Array de categorias
  site_type?: string;
  in_active_view?: boolean;
  user_id?: any;
  created_at?: string;
  updated_at?: string;
}

interface GeneratedPost {
  id: string;
  site: string;
  siteId: string;
  tema: string;
  contexto: string;
  categoria: string;
  tipoPost?: string;
  aplicativo: boolean;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  completedAt?: string;
  error?: string;
}

interface FormData {
  sites: string[]; // Array de IDs de sites selecionados
  tema: string;
  contexto: string;
  categoria: string;
  aplicativo: boolean;
  tipoPost?: string;
}

interface SiteFormData {
  tema: string;
  contexto: string;
  categoria: string;
  aplicativo: boolean;
  tipoPost?: string;
}

const POST_TYPES = [
  { value: 'top10', label: 'TOP 10' },
  { value: 'review', label: 'Review' },
  { value: 'comparativo', label: 'Comparativo' },
  { value: 'tutorial', label: 'Tutorial' },
  { value: 'guia', label: 'Guia' },
  { value: 'analise', label: 'Análise' },
];

const STORAGE_KEYS = {
  QUEUE: 'generated_posts_queue',
  HISTORY: 'generated_posts_history',
};

export default function GenerateTextPage() {
  const { hasPermission } = usePermissions();
  const isAdmin = hasPermission('dashboard', 'create', 'admin');

  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    sites: [],
    tema: '',
    contexto: '',
    categoria: '',
    aplicativo: false,
    tipoPost: undefined,
  });

  const [selectedSites, setSelectedSites] = useState<Site[]>([]);
  const [queue, setQueue] = useState<GeneratedPost[]>([]);
  const [history, setHistory] = useState<GeneratedPost[]>([]);
  const [activeTab, setActiveTab] = useState('generate');
  const [useSameTexts, setUseSameTexts] = useState<boolean | null>(null);
  const [showTextModeDialog, setShowTextModeDialog] = useState(false);
  const [siteFormsData, setSiteFormsData] = useState<
    Record<string, SiteFormData>
  >({});

  useEffect(() => {
    fetchSites();
    loadQueue();
    loadHistory();
  }, []);

  // Carregar fila do localStorage
  const loadQueue = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.QUEUE);
      if (stored) {
        const parsed = JSON.parse(stored);
        setQueue(parsed);
      }
    } catch (error) {
      console.error('Erro ao carregar fila:', error);
    }
  };

  // Carregar histórico do localStorage
  const loadHistory = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setHistory(parsed);
      }
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    }
  };

  // Salvar fila no localStorage
  const saveQueue = (posts: GeneratedPost[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.QUEUE, JSON.stringify(posts));
      setQueue(posts);
    } catch (error) {
      console.error('Erro ao salvar fila:', error);
    }
  };

  // Salvar histórico no localStorage
  const saveHistory = (posts: GeneratedPost[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(posts));
      setHistory(posts);
    } catch (error) {
      console.error('Erro ao salvar histórico:', error);
    }
  };

  // Buscar sites com filtro por gestor
  const fetchSites = async () => {
    try {
      setLoading(true);
      let response: any[];

      if (isAdmin) {
        response = (await apiService.getListSitesActiveView()) as any[];
      } else {
        response = (await apiService.getListSitesForUser()) as any[];
      }

      setSites(response || []);
    } catch (error) {
      console.error('Erro ao buscar sites:', error);
      toast.error('Erro ao carregar sites');
    } finally {
      setLoading(false);
    }
  };

  // Atualizar sites selecionados quando formData.sites mudar
  useEffect(() => {
    const selected = sites.filter((s) => formData.sites.includes(String(s.id)));
    setSelectedSites(selected);

    // Se está no modo de textos diferentes, inicializar dados para novos sites
    if (useSameTexts === false && formData.sites.length >= 2) {
      setSiteFormsData((prev) => {
        const updated = { ...prev };
        formData.sites.forEach((siteId) => {
          if (!updated[siteId]) {
            updated[siteId] = initializeSiteFormData(siteId);
          }
        });
        // Remover dados de sites que não estão mais selecionados
        Object.keys(updated).forEach((siteId) => {
          if (!formData.sites.includes(siteId)) {
            delete updated[siteId];
          }
        });
        return updated;
      });
    }
  }, [formData.sites, sites, useSameTexts]);

  // Obter categorias dos sites selecionados (usar categorias do primeiro site)
  const getCategories = (): string[] => {
    if (selectedSites.length === 0) return [];
    const firstSite = selectedSites[0];
    if (firstSite.category && Array.isArray(firstSite.category)) {
      return firstSite.category.filter((cat) => cat && cat.trim() !== '');
    }
    return [];
  };

  // Obter categorias de um site específico
  const getSiteCategories = (site: Site): string[] => {
    if (!site) return [];
    if (site.category && Array.isArray(site.category)) {
      return site.category.filter((cat) => cat && cat.trim() !== '');
    }
    return [];
  };

  // Obter domínio do site
  const getSiteDomain = (site: Site | null): string => {
    if (!site) return '';
    return site.domain || site.site || '';
  };

  // Formatar domínio para garantir que termine com barra
  const formatDomain = (domain: string | undefined): string => {
    if (!domain) return '';
    const trimmedDomain = domain.trim();
    return trimmedDomain.endsWith('/') ? trimmedDomain : `${trimmedDomain}/`;
  };

  // Criar post na fila
  const createPostInQueue = (site: Site, formData: FormData): GeneratedPost => {
    return {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      site: site.site || site.domain || String(site.id),
      siteId: String(site.id),
      tema: formData.tema,
      contexto: formData.contexto,
      categoria: formData.categoria,
      tipoPost: formData.tipoPost,
      aplicativo: formData.aplicativo,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
  };

  // Processar post (simular processamento)
  const processPost = async (post: GeneratedPost) => {
    // Atualizar status para processing
    const updatedPost = { ...post, status: 'processing' as const };
    const updatedQueue = queue.map((p) => (p.id === post.id ? updatedPost : p));
    saveQueue(updatedQueue);

    // Simular delay de processamento
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Simular sucesso/falha (90% sucesso)
    const success = Math.random() > 0.1;
    const finalPost: GeneratedPost = {
      ...updatedPost,
      status: success ? 'completed' : 'failed',
      completedAt: new Date().toISOString(),
      error: success ? undefined : 'Erro ao processar post',
    };

    // Remover da fila e adicionar ao histórico
    const newQueue = updatedQueue.filter((p) => p.id !== post.id);
    saveQueue(newQueue);

    const newHistory = [finalPost, ...history];
    saveHistory(newHistory);
  };

  // Processar posts pendentes automaticamente
  useEffect(() => {
    const pendingPosts = queue.filter((p) => p.status === 'pending');
    pendingPosts.forEach((post) => {
      processPost(post);
    });
  }, [queue.length]); // Processar quando novos posts são adicionados

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validação básica
    if (formData.sites.length === 0) {
      toast.error('Selecione pelo menos um site');
      return;
    }

    // Validar sites selecionados
    const sitesToProcess = selectedSites.filter((site) =>
      formData.sites.includes(String(site.id))
    );

    if (sitesToProcess.length === 0) {
      toast.error('Nenhum site válido selecionado');
      return;
    }

    // Modo: Textos diferentes (múltiplos formulários)
    if (useSameTexts === false && formData.sites.length >= 2) {
      // Validar todos os formulários individuais
      const validationErrors: string[] = [];

      for (const site of sitesToProcess) {
        const siteId = String(site.id);
        const siteFormData =
          siteFormsData[siteId] || initializeSiteFormData(siteId);
        const siteName = site.site || site.domain || String(site.id);

        if (!siteFormData.tema.trim()) {
          validationErrors.push(`${siteName}: Preencha o campo Tema`);
        }
        if (!siteFormData.contexto.trim()) {
          validationErrors.push(`${siteName}: Preencha o campo Contexto`);
        }
        if (!siteFormData.categoria) {
          validationErrors.push(`${siteName}: Selecione uma categoria`);
        }
        if (siteFormData.aplicativo && !siteFormData.tipoPost) {
          validationErrors.push(
            `${siteName}: Selecione o tipo de post para aplicativo`
          );
        }
      }

      if (validationErrors.length > 0) {
        toast.error(validationErrors[0]);
        return;
      }

      try {
        setSubmitting(true);

        // Criar posts na fila para cada site com seus respectivos dados
        const newPosts: GeneratedPost[] = [];

        for (const site of sitesToProcess) {
          const siteId = String(site.id);
          const siteFormData =
            siteFormsData[siteId] || initializeSiteFormData(siteId);
          const siteDomain = getSiteDomain(site);

          if (!siteDomain) {
            toast.warning(
              `Domínio não encontrado para o site ${site.site || site.domain}`
            );
            continue;
          }

          // Criar FormData temporário para criar o post
          const tempFormData: FormData = {
            sites: [siteId],
            tema: siteFormData.tema,
            contexto: siteFormData.contexto,
            categoria: siteFormData.categoria,
            aplicativo: siteFormData.aplicativo,
            tipoPost: siteFormData.tipoPost,
          };

          // Criar post na fila
          const post = createPostInQueue(site, tempFormData);
          newPosts.push(post);

          // Preparar dados para o webhook
          const webhookData = {
            Dominio: formatDomain(siteDomain),
            Usuário: site.user_name || 'admin',
            Key: site.wordpress_api_key || '',
            Categoria: siteFormData.categoria,
            tema: siteFormData.tema,
            contexto: siteFormData.contexto,
            aplicativo: siteFormData.aplicativo,
            tipoPost: siteFormData.tipoPost,
          };

          // Enviar para webhook (não aguardar resposta)
          fetch('https://delta.searchops.io/webhook/gen-content', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(webhookData),
          }).catch((error) => {
            console.error('Erro ao enviar webhook:', error);
          });
        }

        // Adicionar posts à fila
        const updatedQueue = [...queue, ...newPosts];
        saveQueue(updatedQueue);

        toast.success(
          `${newPosts.length} post(s) adicionado(s) à fila de processamento!`
        );

        // Resetar formulários
        setFormData({
          sites: [],
          tema: '',
          contexto: '',
          categoria: '',
          aplicativo: false,
          tipoPost: undefined,
        });
        setSiteFormsData({});
        setUseSameTexts(null);
        setSelectedSites([]);

        // Mudar para aba de fila
        setActiveTab('queue');
      } catch (error) {
        console.error('Erro ao processar formulário:', error);
        toast.error('Erro ao processar formulário. Tente novamente.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Modo: Mesmos textos (formulário único) ou apenas 1 site
    // Validação do formulário único
    if (!formData.tema.trim()) {
      toast.error('Preencha o campo Tema');
      return;
    }
    if (!formData.contexto.trim()) {
      toast.error('Preencha o campo Contexto');
      return;
    }
    if (!formData.categoria) {
      toast.error('Selecione uma categoria');
      return;
    }
    if (formData.aplicativo && !formData.tipoPost) {
      toast.error('Selecione o tipo de post para aplicativo');
      return;
    }

    try {
      setSubmitting(true);

      // Criar posts na fila para cada site
      const newPosts: GeneratedPost[] = [];

      for (const site of sitesToProcess) {
        const siteDomain = getSiteDomain(site);

        if (!siteDomain) {
          toast.warning(
            `Domínio não encontrado para o site ${site.site || site.domain}`
          );
          continue;
        }

        // Criar post na fila
        const post = createPostInQueue(site, formData);
        newPosts.push(post);

        // Preparar dados para o webhook
        const webhookData = {
          Dominio: formatDomain(siteDomain),
          Usuário: site.user_name || 'admin',
          Key: site.wordpress_api_key || '',
          Categoria: formData.categoria,
          tema: formData.tema,
          contexto: formData.contexto,
          aplicativo: formData.aplicativo,
          tipoPost: formData.tipoPost,
        };

        // Enviar para webhook (não aguardar resposta)
        fetch('https://delta.searchops.io/webhook/gen-content', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(webhookData),
        }).catch((error) => {
          console.error('Erro ao enviar webhook:', error);
        });
      }

      // Adicionar posts à fila
      const updatedQueue = [...queue, ...newPosts];
      saveQueue(updatedQueue);

      toast.success(
        `${newPosts.length} post(s) adicionado(s) à fila de processamento!`
      );

      // Resetar formulário
      setFormData({
        sites: [],
        tema: '',
        contexto: '',
        categoria: '',
        aplicativo: false,
        tipoPost: undefined,
      });
      setSiteFormsData({});
      setUseSameTexts(null);
      setSelectedSites([]);

      // Mudar para aba de fila
      setActiveTab('queue');
    } catch (error) {
      console.error('Erro ao processar formulário:', error);
      toast.error('Erro ao processar formulário. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle seleção de site
  const toggleSiteSelection = (siteId: string) => {
    setFormData((prev) => {
      const isSelected = prev.sites.includes(siteId);
      const currentCount = prev.sites.length;

      if (isSelected) {
        const newSites = prev.sites.filter((id) => id !== siteId);
        const newCount = newSites.length;

        // Resetar estados quando voltar para 0 ou 1 site
        if (newCount <= 1) {
          setUseSameTexts(null);
          setSiteFormsData({});
        }

        return {
          ...prev,
          sites: newSites,
          categoria: newCount === 0 ? '' : prev.categoria, // Resetar categoria quando desmarcar todos
        };
      } else {
        const newSites = [...prev.sites, siteId];
        const newCount = newSites.length;

        // Se está selecionando o segundo site e ainda não escolheu o modo
        if (newCount === 2 && useSameTexts === null) {
          setShowTextModeDialog(true);
        }

        return {
          ...prev,
          sites: newSites,
        };
      }
    });
  };

  // Função para inicializar dados do formulário de um site
  const initializeSiteFormData = (siteId: string): SiteFormData => {
    return {
      tema: '',
      contexto: '',
      categoria: '',
      aplicativo: false,
      tipoPost: undefined,
    };
  };

  // Função para atualizar dados do formulário de um site específico
  const updateSiteFormData = (siteId: string, data: Partial<SiteFormData>) => {
    setSiteFormsData((prev) => ({
      ...prev,
      [siteId]: {
        ...(prev[siteId] || initializeSiteFormData(siteId)),
        ...data,
      },
    }));
  };

  // Handler para escolha do modo de texto
  const handleTextModeChoice = (useSame: boolean) => {
    setUseSameTexts(useSame);
    setShowTextModeDialog(false);

    // Se escolheu textos diferentes, inicializar dados para cada site
    if (!useSame) {
      const initialData: Record<string, SiteFormData> = {};
      formData.sites.forEach((siteId) => {
        initialData[siteId] = initializeSiteFormData(siteId);
      });
      setSiteFormsData(initialData);
    } else {
      // Se escolheu mesmos textos, limpar dados individuais
      setSiteFormsData({});
    }
  };

  // Reset completo quando não há sites selecionados
  useEffect(() => {
    if (formData.sites.length === 0) {
      setUseSameTexts(null);
      setSiteFormsData({});
    }
  }, [formData.sites.length]);

  const categories = getCategories();

  // Componente de Formulário Individual por Site
  interface SiteFormProps {
    site: Site;
    formData: SiteFormData;
    onFormDataChange: (data: Partial<SiteFormData>) => void;
  }

  const SiteForm = ({ site, formData, onFormDataChange }: SiteFormProps) => {
    const siteId = String(site.id);
    const siteCategories = getSiteCategories(site);
    const siteName = site.site || site.domain || String(site.id);

    return (
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">{siteName}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Tema */}
          <div className="space-y-2">
            <Label htmlFor={`tema-${siteId}`}>Tema *</Label>
            <Input
              id={`tema-${siteId}`}
              type="text"
              value={formData.tema}
              onChange={(e) => onFormDataChange({ tema: e.target.value })}
              placeholder="Digite o tema do texto"
            />
          </div>

          {/* Contexto */}
          <div className="space-y-2">
            <Label htmlFor={`contexto-${siteId}`}>Contexto *</Label>
            <Textarea
              id={`contexto-${siteId}`}
              value={formData.contexto}
              onChange={(e) => onFormDataChange({ contexto: e.target.value })}
              placeholder="Descreva o contexto do texto a ser gerado"
              rows={5}
            />
          </div>

          {/* Categoria */}
          <div className="space-y-2">
            <Label htmlFor={`categoria-${siteId}`}>Categoria *</Label>
            <Select
              value={formData.categoria}
              onValueChange={(value) => onFormDataChange({ categoria: value })}
              disabled={siteCategories.length === 0}
            >
              <SelectTrigger id={`categoria-select-${siteId}`}>
                <SelectValue placeholder="Selecione uma categoria" />
              </SelectTrigger>
              <SelectContent>
                {siteCategories.map((category, index) => (
                  <SelectItem key={`${siteId}-cat-${index}`} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {siteCategories.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Nenhuma categoria disponível para este site
              </p>
            )}
          </div>

          {/* Aplicativo */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id={`aplicativo-${siteId}`}
              checked={formData.aplicativo}
              onCheckedChange={(checked) =>
                onFormDataChange({
                  aplicativo: checked === true,
                  tipoPost: checked === false ? undefined : formData.tipoPost,
                })
              }
            />
            <Label
              htmlFor={`aplicativo-${siteId}`}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Aplicativo
            </Label>
          </div>

          {/* Tipo de Post (quando aplicativo está marcado) */}
          {formData.aplicativo && (
            <div className="space-y-2">
              <Label htmlFor={`tipoPost-${siteId}`}>Tipo de Post *</Label>
              <Select
                value={formData.tipoPost || ''}
                onValueChange={(value) => onFormDataChange({ tipoPost: value })}
              >
                <SelectTrigger id={`tipoPost-select-${siteId}`}>
                  <SelectValue placeholder="Selecione o tipo de post" />
                </SelectTrigger>
                <SelectContent>
                  {POST_TYPES.map((type) => (
                    <SelectItem
                      key={`${siteId}-type-${type.value}`}
                      value={type.value}
                    >
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  // Componente de Fila
  const PostsQueue = () => {
    const queuePosts = queue.filter(
      (p) => p.status === 'pending' || p.status === 'processing'
    );

    if (queuePosts.length === 0) {
      return (
        <Card>
          <CardContent className="py-10 text-center">
            <Clock className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">
              Nenhum post na fila de processamento
            </p>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>Fila de Processamento</span>
            <Badge variant="secondary">{queuePosts.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Site</TableHead>
                <TableHead>Tema</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Data</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {queuePosts.map((post) => (
                <TableRow key={post.id}>
                  <TableCell className="font-medium">{post.site}</TableCell>
                  <TableCell>{post.tema}</TableCell>
                  <TableCell>{post.categoria}</TableCell>
                  <TableCell>
                    {post.aplicativo && post.tipoPost
                      ? POST_TYPES.find((t) => t.value === post.tipoPost)
                          ?.label || post.tipoPost
                      : post.aplicativo
                      ? 'Aplicativo'
                      : 'Geral'}
                  </TableCell>
                  <TableCell>
                    {post.status === 'pending' && (
                      <Badge variant="outline" className="bg-yellow-50">
                        <Clock className="w-3 h-3 mr-1" />
                        Pendente
                      </Badge>
                    )}
                    {post.status === 'processing' && (
                      <Badge variant="outline" className="bg-blue-50">
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                        Processando
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {format(new Date(post.createdAt), 'dd/MM/yyyy HH:mm', {
                      locale: ptBR,
                    })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    );
  };

  // Componente de Histórico
  const PostsHistory = () => {
    const historyPosts = history.filter(
      (p) => p.status === 'completed' || p.status === 'failed'
    );

    if (historyPosts.length === 0) {
      return (
        <Card>
          <CardContent className="py-10 text-center">
            <History className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Nenhum post no histórico</p>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <History className="w-5 h-5" />
            <span>Histórico de Posts</span>
            <Badge variant="secondary">{historyPosts.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Site</TableHead>
                <TableHead>Tema</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Data</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {historyPosts.map((post) => (
                <TableRow key={post.id}>
                  <TableCell className="font-medium">{post.site}</TableCell>
                  <TableCell>{post.tema}</TableCell>
                  <TableCell>{post.categoria}</TableCell>
                  <TableCell>
                    {post.aplicativo && post.tipoPost
                      ? POST_TYPES.find((t) => t.value === post.tipoPost)
                          ?.label || post.tipoPost
                      : post.aplicativo
                      ? 'Aplicativo'
                      : 'Geral'}
                  </TableCell>
                  <TableCell>
                    {post.status === 'completed' && (
                      <Badge variant="outline" className="bg-green-50">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Concluído
                      </Badge>
                    )}
                    {post.status === 'failed' && (
                      <Badge variant="destructive">
                        <XCircle className="w-3 h-3 mr-1" />
                        Falhou
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {post.completedAt
                      ? format(new Date(post.completedAt), 'dd/MM/yyyy HH:mm', {
                          locale: ptBR,
                        })
                      : format(new Date(post.createdAt), 'dd/MM/yyyy HH:mm', {
                          locale: ptBR,
                        })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6 fade-in">
      {/* AlertDialog para escolha do modo de texto */}
      <AlertDialog
        open={showTextModeDialog}
        onOpenChange={(open) => {
          if (!open) {
            // Se fechar sem escolher, desmarcar o último site selecionado
            const lastSite = formData.sites[formData.sites.length - 1];
            setFormData((prev) => ({
              ...prev,
              sites: prev.sites.filter((id) => id !== lastSite),
            }));
          }
          setShowTextModeDialog(open);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Múltiplos Sites Selecionados</AlertDialogTitle>
            <AlertDialogDescription>
              Você selecionou {formData.sites.length} site(s). Deseja utilizar
              os mesmos textos para todos os sites selecionados?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex gap-2">
            <AlertDialogAction
              onClick={() => handleTextModeChoice(false)}
              className="flex-1 bg-secondary text-secondary-foreground hover:bg-secondary/80"
            >
              Não, textos diferentes
            </AlertDialogAction>
            <AlertDialogAction
              onClick={() => handleTextModeChoice(true)}
              className="flex-1"
            >
              Sim, mesmos textos
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gerar Textos</h1>
          <p className="text-muted-foreground">
            Gere textos criativos para seus conteúdos
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="generate">
            <FileText className="w-4 h-4 mr-2" />
            Gerar Texto
          </TabsTrigger>
          <TabsTrigger value="queue">
            <Clock className="w-4 h-4 mr-2" />
            Fila
            {queue.filter(
              (p) => p.status === 'pending' || p.status === 'processing'
            ).length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {
                  queue.filter(
                    (p) => p.status === 'pending' || p.status === 'processing'
                  ).length
                }
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="history">
            <History className="w-4 h-4 mr-2" />
            Histórico
          </TabsTrigger>
        </TabsList>

        {/* Tab: Gerar Texto */}
        <TabsContent value="generate">
          <Card className="max-w-4xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>Formulário de Geração de Textos</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Seleção Múltipla de Sites */}
                <div className="space-y-2">
                  <Label htmlFor="sites">Sites *</Label>
                  <div className="border rounded-md p-4 max-h-60 overflow-y-auto">
                    {loading ? (
                      <p className="text-sm text-muted-foreground">
                        Carregando sites...
                      </p>
                    ) : sites.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Nenhum site disponível
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {sites.map((site) => {
                          const siteName =
                            site.site || site.domain || String(site.id);
                          const isSelected = formData.sites.includes(
                            String(site.id)
                          );
                          return (
                            <div
                              key={site.id}
                              className="flex items-center space-x-2"
                            >
                              <Checkbox
                                id={`site-${site.id}`}
                                checked={isSelected}
                                onCheckedChange={() =>
                                  toggleSiteSelection(String(site.id))
                                }
                              />
                              <Label
                                htmlFor={`site-${site.id}`}
                                className="text-sm font-normal cursor-pointer"
                              >
                                {siteName}
                              </Label>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  {formData.sites.length > 0 && (
                    <p className="text-sm text-muted-foreground">
                      {formData.sites.length} site(s) selecionado(s)
                      {formData.sites.length >= 2 && useSameTexts !== null && (
                        <span className="ml-2">
                          (
                          {useSameTexts ? 'Mesmos textos' : 'Textos diferentes'}
                          )
                        </span>
                      )}
                    </p>
                  )}
                </div>

                {/* Renderização Condicional: Formulário Único ou Múltiplos Formulários */}
                {formData.sites.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    Selecione pelo menos um site para continuar
                  </p>
                ) : useSameTexts === false && formData.sites.length >= 2 ? (
                  // Múltiplos formulários individuais
                  <div className="space-y-6">
                    {selectedSites.map((site) => {
                      const siteId = String(site.id);
                      const siteFormData =
                        siteFormsData[siteId] || initializeSiteFormData(siteId);
                      return (
                        <SiteForm
                          key={siteId}
                          site={site}
                          formData={siteFormData}
                          onFormDataChange={(data) =>
                            updateSiteFormData(siteId, data)
                          }
                        />
                      );
                    })}
                  </div>
                ) : (
                  // Formulário único (comportamento padrão)
                  <>
                    {/* Tema */}
                    <div className="space-y-2">
                      <Label htmlFor="tema">Tema *</Label>
                      <Input
                        id="tema"
                        type="text"
                        value={formData.tema}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            tema: e.target.value,
                          }))
                        }
                        placeholder="Digite o tema do texto"
                      />
                    </div>

                    {/* Contexto */}
                    <div className="space-y-2">
                      <Label htmlFor="contexto">Contexto *</Label>
                      <Textarea
                        id="contexto"
                        value={formData.contexto}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            contexto: e.target.value,
                          }))
                        }
                        placeholder="Descreva o contexto do texto a ser gerado"
                        rows={5}
                      />
                    </div>

                    {/* Categoria */}
                    <div className="space-y-2">
                      <Label htmlFor="categoria">Categoria *</Label>
                      <Select
                        value={formData.categoria}
                        onValueChange={(value) =>
                          setFormData((prev) => ({ ...prev, categoria: value }))
                        }
                        disabled={
                          selectedSites.length === 0 || categories.length === 0
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione uma categoria" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category, index) => (
                            <SelectItem key={index} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {selectedSites.length > 0 && categories.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                          Nenhuma categoria disponível para os sites
                          selecionados
                        </p>
                      )}
                    </div>

                    {/* Aplicativo */}
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="aplicativo"
                        checked={formData.aplicativo}
                        onCheckedChange={(checked) =>
                          setFormData((prev) => ({
                            ...prev,
                            aplicativo: checked === true,
                            tipoPost:
                              checked === false ? undefined : prev.tipoPost,
                          }))
                        }
                      />
                      <Label
                        htmlFor="aplicativo"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Aplicativo
                      </Label>
                    </div>

                    {/* Tipo de Post (quando aplicativo está marcado) */}
                    {formData.aplicativo && (
                      <div className="space-y-2">
                        <Label htmlFor="tipoPost">Tipo de Post *</Label>
                        <Select
                          value={formData.tipoPost || ''}
                          onValueChange={(value) =>
                            setFormData((prev) => ({
                              ...prev,
                              tipoPost: value,
                            }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o tipo de post" />
                          </SelectTrigger>
                          <SelectContent>
                            {POST_TYPES.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </>
                )}

                {/* Submit Button */}
                <div className="pt-4 border-t">
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full"
                  >
                    {submitting ? (
                      <>
                        <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 mr-2" />
                        Enviar
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Fila */}
        <TabsContent value="queue">
          <PostsQueue />
        </TabsContent>

        {/* Tab: Histórico */}
        <TabsContent value="history">
          <PostsHistory />
        </TabsContent>
      </Tabs>
    </div>
  );
}
