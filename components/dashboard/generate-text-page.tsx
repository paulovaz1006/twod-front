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
  site: string; // ID do site selecionado (único)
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
    site: '',
    tema: '',
    contexto: '',
    categoria: '',
    aplicativo: false,
    tipoPost: undefined,
  });

  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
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

  // Atualizar site selecionado quando formData.site mudar
  useEffect(() => {
    if (formData.site) {
      const selected = sites.find((s) => String(s.id) === formData.site);
      setSelectedSite(selected || null);
    } else {
      setSelectedSite(null);
    }
  }, [formData.site, sites]);

  // Obter categorias do site selecionado
  const getCategories = (): string[] => {
    if (!selectedSite) return [];
    if (selectedSite.category && Array.isArray(selectedSite.category)) {
      return selectedSite.category.filter((cat) => cat && cat.trim() !== '');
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
    if (!formData.site) {
      toast.error('Selecione um site');
      return;
    }

    if (!selectedSite) {
      toast.error('Site selecionado não encontrado');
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

      const siteDomain = getSiteDomain(selectedSite);

      if (!siteDomain) {
        toast.error(
          `Domínio não encontrado para o site ${
            selectedSite.site || selectedSite.domain
          }`
        );
        return;
      }

      // Criar FormData temporário para criar o post (compatível com createPostInQueue)
      const tempFormData: FormData = {
        site: formData.site,
        tema: formData.tema,
        contexto: formData.contexto,
        categoria: formData.categoria,
        aplicativo: formData.aplicativo,
        tipoPost: formData.tipoPost,
      };

      // Criar post na fila
      const post = createPostInQueue(selectedSite, tempFormData);
      const updatedQueue = [...queue, post];
      saveQueue(updatedQueue);

      // Preparar dados para o webhook
      const webhookData = {
        Dominio: formatDomain(siteDomain),
        Usuário: selectedSite.user_name || 'admin',
        Key: selectedSite.wordpress_api_key || '',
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

      toast.success('Post adicionado à fila de processamento!');

      // Resetar formulário
      setFormData({
        site: '',
        tema: '',
        contexto: '',
        categoria: '',
        aplicativo: false,
        tipoPost: undefined,
      });
      setSelectedSite(null);

      // Mudar para aba de fila
      setActiveTab('queue');
    } catch (error) {
      console.error('Erro ao processar formulário:', error);
      toast.error('Erro ao processar formulário. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  // Selecionar site
  const handleSiteChange = (siteId: string) => {
    setFormData((prev) => ({
      ...prev,
      site: siteId,
      categoria: '', // Resetar categoria ao mudar de site
    }));
  };

  const categories = getCategories();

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
                {/* Seleção de Site */}
                <div className="space-y-2">
                  <Label htmlFor="site">Site *</Label>
                  <Select
                    value={formData.site}
                    onValueChange={handleSiteChange}
                    disabled={loading || sites.length === 0}
                  >
                    <SelectTrigger id="site">
                      <SelectValue placeholder="Selecione um site" />
                    </SelectTrigger>
                    <SelectContent>
                      {sites.map((site) => {
                        const siteName =
                          site.site || site.domain || String(site.id);
                        return (
                          <SelectItem key={site.id} value={String(site.id)}>
                            {siteName}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  {loading && (
                    <p className="text-sm text-muted-foreground">
                      Carregando sites...
                    </p>
                  )}
                  {!loading && sites.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      Nenhum site disponível
                    </p>
                  )}
                </div>

                {/* Formulário */}
                {!formData.site ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    Selecione um site para continuar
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

                    {/* Categoria */}
                    <div className="space-y-2">
                      <Label htmlFor="categoria">Categoria *</Label>
                      <Select
                        value={formData.categoria}
                        onValueChange={(value) =>
                          setFormData((prev) => ({ ...prev, categoria: value }))
                        }
                        disabled={!selectedSite || categories.length === 0}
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
                      {selectedSite && categories.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                          Nenhuma categoria disponível para este site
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
