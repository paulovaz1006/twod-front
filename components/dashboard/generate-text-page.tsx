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
  selectedSites: string[]; // Array de IDs dos sites selecionados
  tema: string;
  contexto: string;
  categoriasPorSite: Record<string, string>; // { siteId: categoria }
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
    selectedSites: [],
    tema: '',
    contexto: '',
    categoriasPorSite: {},
    aplicativo: false,
    tipoPost: undefined,
  });

  const [queue, setQueue] = useState<GeneratedPost[]>([]);
  const [history, setHistory] = useState<GeneratedPost[]>([]);
  const [activeTab, setActiveTab] = useState('generate');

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
  const createPostInQueue = (
    site: Site,
    data: {
      tema: string;
      contexto: string;
      categoria: string;
      aplicativo: boolean;
      tipoPost?: string;
    }
  ): GeneratedPost => {
    return {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      site: site.site || site.domain || String(site.id),
      siteId: String(site.id),
      tema: data.tema,
      contexto: data.contexto,
      categoria: data.categoria,
      tipoPost: data.tipoPost,
      aplicativo: data.aplicativo,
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

    // Validação: pelo menos um site selecionado
    if (formData.selectedSites.length === 0) {
      toast.error('Selecione pelo menos um site');
      return;
    }

    // Validação do formulário
    if (!formData.tema.trim()) {
      toast.error('Preencha o campo Tema');
      return;
    }
    if (!formData.contexto.trim()) {
      toast.error('Preencha o campo Contexto');
      return;
    }
    if (formData.aplicativo && !formData.tipoPost) {
      toast.error('Selecione o tipo de post para aplicativo');
      return;
    }

    // Verificar se todos os sites que POSSUEM categorias têm uma categoria selecionada
    const sitesWithoutCategory = formData.selectedSites.filter((siteId) => {
      const site = sites.find((s) => String(s.id) === siteId);
      const siteCategories = (site?.category || []).filter(
        (cat) => cat && cat.trim() !== ''
      );
      // Só exigir categoria se o site tiver categorias disponíveis
      return siteCategories.length > 0 && !formData.categoriasPorSite[siteId];
    });

    if (sitesWithoutCategory.length > 0) {
      const siteNames = sitesWithoutCategory.map((id) => {
        const site = sites.find((s) => String(s.id) === id);
        return site?.site || site?.domain || id;
      });
      toast.error(`Selecione categoria para: ${siteNames.join(', ')}`);
      return;
    }

    try {
      setSubmitting(true);

      // Criar post para cada site selecionado
      const newPosts: GeneratedPost[] = [];

      // Array para dados dos sites do webhook
      const webhookSites: Array<{
        Dominio: string;
        Usuario: string;
        Key: string;
        Categoria: string;
      }> = [];

      for (const siteId of formData.selectedSites) {
        const site = sites.find((s) => String(s.id) === siteId);
        if (!site) continue;

        const siteDomain = getSiteDomain(site);

        if (!siteDomain) {
          console.warn(
            `Domínio não encontrado para o site ${site.site || site.domain}`
          );
          continue;
        }

        // Obter categoria do site (pode ser vazia se o site não tiver categorias)
        const categoria = formData.categoriasPorSite[siteId] || '';

        // Criar post na fila
        const post = createPostInQueue(site, {
          tema: formData.tema,
          contexto: formData.contexto,
          categoria,
          aplicativo: formData.aplicativo,
          tipoPost: formData.tipoPost,
        });

        newPosts.push(post);

        // Adicionar site ao array do webhook
        // TODO: Remover mock apos testes - dados temporarios para anihair.com
        const isAnihair = siteDomain.includes('anihair');
        webhookSites.push({
          Dominio: formatDomain(siteDomain),
          Usuario: isAnihair ? 'twod' : site.user_name || 'admin',
          Key: isAnihair
            ? 'xkHJ ywFs C4XB Zeyh JUCv GM7N'
            : site.wordpress_api_key || '',
          Categoria: isAnihair ? '540' : categoria,
        });
      }

      // Enviar uma única request com todos os sites
      if (webhookSites.length > 0) {
        const webhookData = {
          sites: webhookSites,
          tema: formData.tema,
          contexto: formData.contexto,
          aplicativo: formData.aplicativo,
        };

        fetch(
          'https://fern.searchops.io/webhook/99aee324-4613-45e5-8d3c-5420a67bf03a',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(webhookData),
          }
        ).catch((error) => {
          console.error('Erro ao enviar webhook:', error);
        });
      }

      // Adicionar todos os posts à fila
      if (newPosts.length > 0) {
        saveQueue([...queue, ...newPosts]);
        toast.success(`${newPosts.length} post(s) adicionado(s) à fila!`);
      } else {
        toast.error('Nenhum post foi criado. Verifique os sites selecionados.');
        return;
      }

      // Resetar formulário
      setFormData({
        selectedSites: [],
        tema: '',
        contexto: '',
        categoriasPorSite: {},
        aplicativo: false,
        tipoPost: undefined,
      });

      // Mudar para aba de fila
      setActiveTab('queue');
    } catch (error) {
      console.error('Erro ao processar formulário:', error);
      toast.error('Erro ao processar formulário. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle de seleção de site
  const handleSiteToggle = (
    siteId: string,
    checked: boolean | 'indeterminate'
  ) => {
    setFormData((prev) => {
      const newSelectedSites =
        checked === true
          ? [...prev.selectedSites, siteId]
          : prev.selectedSites.filter((id) => id !== siteId);

      // Remover categoria do site se for desmarcado
      const newCategorias = { ...prev.categoriasPorSite };
      if (checked !== true) {
        delete newCategorias[siteId];
      }

      return {
        ...prev,
        selectedSites: newSelectedSites,
        categoriasPorSite: newCategorias,
      };
    });
  };

  // Alterar categoria de um site específico
  const handleCategoryChange = (siteId: string, categoria: string) => {
    setFormData((prev) => ({
      ...prev,
      categoriasPorSite: {
        ...prev.categoriasPorSite,
        [siteId]: categoria,
      },
    }));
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
                {/* Seleção de Sites (múltiplos) */}
                <div className="space-y-2">
                  <Label>
                    Sites *{' '}
                    {formData.selectedSites.length > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {formData.selectedSites.length} selecionado(s)
                      </Badge>
                    )}
                  </Label>
                  {loading ? (
                    <p className="text-sm text-muted-foreground">
                      Carregando sites...
                    </p>
                  ) : sites.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Nenhum site disponível
                    </p>
                  ) : (
                    <div className="border rounded-md p-4 max-h-60 overflow-y-auto space-y-3">
                      {sites.map((site) => {
                        const siteName =
                          site.site || site.domain || String(site.id);
                        const siteId = String(site.id);
                        const isSelected =
                          formData.selectedSites.includes(siteId);
                        const siteCategories = (site.category || []).filter(
                          (cat) => cat && cat.trim() !== ''
                        );

                        return (
                          <div key={site.id} className="flex flex-col gap-2">
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id={`site-${site.id}`}
                                checked={isSelected}
                                onCheckedChange={(checked) =>
                                  handleSiteToggle(siteId, checked)
                                }
                              />
                              <Label
                                htmlFor={`site-${site.id}`}
                                className="text-sm font-medium leading-none cursor-pointer"
                              >
                                {siteName}
                              </Label>
                            </div>

                            {/* Dropdown de categoria inline quando selecionado */}
                            {isSelected && (
                              <div className="ml-6">
                                {siteCategories.length > 0 ? (
                                  <Select
                                    value={
                                      formData.categoriasPorSite[siteId] || ''
                                    }
                                    onValueChange={(value) =>
                                      handleCategoryChange(siteId, value)
                                    }
                                  >
                                    <SelectTrigger className="w-full max-w-xs h-8 text-sm">
                                      <SelectValue placeholder="Selecione categoria" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {siteCategories.map((cat, idx) => (
                                        <SelectItem key={idx} value={cat}>
                                          {cat}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                ) : (
                                  <p className="text-sm text-muted-foreground">
                                    Nenhuma categoria disponível
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Formulário */}
                {formData.selectedSites.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    Selecione pelo menos um site para continuar
                  </p>
                ) : (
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
