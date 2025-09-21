'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
  Link as LinkIcon,
  Scissors,
  Copy,
  Trash,
  ExternalLink,
  Calendar,
  BarChart3,
  Eye,
  MousePointer,
  TrendingUp,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
} from 'lucide-react';
import { toast } from 'sonner';

interface ShortenedLink {
  id: string;
  originalUrl: string;
  shortUrl: string;
  shortCode: string;
  createdAt: string;
  createdBy: string;
  clicks: number;
  isActive: boolean;
}

interface EncurtadorFormData {
  originalUrl: string;
}

export default function EncurtadorPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [shorteningUrl, setShorteningUrl] = useState(false);
  const [links, setLinks] = useState<ShortenedLink[]>([]);
  const [sortColumn, setSortColumn] =
    useState<keyof ShortenedLink>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const [formData, setFormData] = useState<EncurtadorFormData>({
    originalUrl: '',
  });

  // Mock shortened links data
  const mockLinks: ShortenedLink[] = [
    {
      id: '1',
      originalUrl:
        'https://www.exemplo.com/campanha-black-friday-2024-promocoes-especiais',
      shortUrl: 'https://twod.ly/bf2024',
      shortCode: 'bf2024',
      createdAt: '2024-12-15T10:30:00',
      createdBy: user?.name || 'João Silva',
      clicks: 1247,
      isActive: true,
    },
    {
      id: '2',
      originalUrl:
        'https://landing.exemplo.com/produto-lancamento-natal-ofertas-limitadas',
      shortUrl: 'https://twod.ly/natal24',
      shortCode: 'natal24',
      createdAt: '2024-12-14T15:20:00',
      createdBy: user?.name || 'João Silva',
      clicks: 892,
      isActive: true,
    },
    {
      id: '3',
      originalUrl:
        'https://blog.exemplo.com/artigo-marketing-digital-estrategias-2024',
      shortUrl: 'https://twod.ly/mkt2024',
      shortCode: 'mkt2024',
      createdAt: '2024-12-13T09:45:00',
      createdBy: user?.name || 'João Silva',
      clicks: 634,
      isActive: true,
    },
    {
      id: '4',
      originalUrl:
        'https://ecommerce.exemplo.com/categoria/eletronicos-smartphones-tablets',
      shortUrl: 'https://twod.ly/tech24',
      shortCode: 'tech24',
      createdAt: '2024-12-12T14:10:00',
      createdBy: user?.name || 'João Silva',
      clicks: 445,
      isActive: true,
    },
    {
      id: '5',
      originalUrl:
        'https://evento.exemplo.com/webinar-vendas-online-inscricoes-abertas',
      shortUrl: 'https://twod.ly/webinar',
      shortCode: 'webinar',
      createdAt: '2024-12-11T11:30:00',
      createdBy: user?.name || 'João Silva',
      clicks: 278,
      isActive: false,
    },
  ];

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setLinks(mockLinks);
      setLoading(false);
    }, 1000);
  }, []);

  const handleSort = (column: keyof ShortenedLink) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('desc');
    }
  };

  const getSortIcon = (column: keyof ShortenedLink) => {
    if (sortColumn === column) {
      return sortDirection === 'asc' ? (
        <ChevronUp className="w-3 h-3" />
      ) : (
        <ChevronDown className="w-3 h-3" />
      );
    }
    return <ArrowUpDown className="w-3 h-3" />;
  };

  const sortedLinks = [...links].sort((a, b) => {
    const aValue = a[sortColumn];
    const bValue = b[sortColumn];

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }

    if (typeof aValue === 'boolean' && typeof bValue === 'boolean') {
      return sortDirection === 'asc'
        ? aValue === bValue
          ? 0
          : aValue
          ? -1
          : 1
        : aValue === bValue
        ? 0
        : aValue
        ? 1
        : -1;
    }

    return 0;
  });

  const generateShortCode = (): string => {
    const chars =
      'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.originalUrl.trim()) {
      toast.error('Digite uma URL para encurtar');
      return;
    }

    if (!isValidUrl(formData.originalUrl)) {
      toast.error('Digite uma URL válida');
      return;
    }

    setShorteningUrl(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const shortCode = generateShortCode();
    const newLink: ShortenedLink = {
      id: Date.now().toString(),
      originalUrl: formData.originalUrl,
      shortUrl: `https://twod.ly/${shortCode}`,
      shortCode,
      createdAt: new Date().toISOString(),
      createdBy: user?.name || 'Usuário',
      clicks: 0,
      isActive: true,
    };

    setLinks((prev) => [newLink, ...prev]);
    setFormData({ originalUrl: '' });
    setShorteningUrl(false);

    toast.success('Link encurtado com sucesso!', {
      description: `Novo link: ${newLink.shortUrl}`,
    });
  };

  const handleCopyLink = async (shortUrl: string) => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      toast.success('Link copiado para a área de transferência!');
    } catch (error) {
      toast.error('Erro ao copiar link');
    }
  };

  const handleDeleteLink = (linkId: string) => {
    setLinks((prev) => prev.filter((link) => link.id !== linkId));
    toast.success('Link excluído com sucesso!');
  };

  const handleOpenLink = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const getTotalClicks = () => {
    return links.reduce((total, link) => total + link.clicks, 0);
  };

  const getActiveLinksCount = () => {
    return links.filter((link) => link.isActive).length;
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
          <h1 className="text-3xl font-bold tracking-tight">Encurtador</h1>
          <p className="text-muted-foreground">
            Encurte URLs longas e acompanhe estatísticas de cliques
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="metric-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total de Links
                </p>
                <p className="text-2xl font-bold">{links.length}</p>
                <div className="flex items-center space-x-1 text-xs text-blue-600">
                  <LinkIcon className="w-3 h-3" />
                  <span>{getActiveLinksCount()} ativos</span>
                </div>
              </div>
              <Scissors className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total de Cliques
                </p>
                <p className="text-2xl font-bold text-green-600">
                  {getTotalClicks().toLocaleString()}
                </p>
                <div className="flex items-center space-x-1 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+12.5% vs. mês anterior</span>
                </div>
              </div>
              <MousePointer className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  CTR Médio
                </p>
                <p className="text-2xl font-bold text-purple-600">4.2%</p>
                <div className="flex items-center space-x-1 text-xs text-purple-600">
                  <BarChart3 className="w-3 h-3" />
                  <span>+0.8% vs. mês anterior</span>
                </div>
              </div>
              <Eye className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* URL Shortener Form */}
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Scissors className="w-5 h-5" />
            <span>Encurtar Link</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="original-url">URL Original</Label>
              <div className="relative">
                <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="original-url"
                  type="url"
                  value={formData.originalUrl}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      originalUrl: e.target.value,
                    }))
                  }
                  placeholder="https://exemplo.com/sua-url-muito-longa-aqui"
                  className="pl-10"
                  disabled={shorteningUrl}
                />
              </div>
            </div>

            <div className="flex justify-center">
              <Button
                type="submit"
                disabled={shorteningUrl || !formData.originalUrl.trim()}
                className="min-w-[200px]"
              >
                {shorteningUrl ? (
                  <>
                    <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Encurtando...
                  </>
                ) : (
                  <>
                    <Scissors className="w-4 h-4 mr-2" />
                    Encurtar
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Links Created Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <LinkIcon className="w-5 h-5" />
            <span>Links Criados</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {links.length === 0 ? (
            <div className="flex items-center justify-center h-32 border-2 border-dashed border-muted-foreground/25 rounded-lg">
              <div className="text-center">
                <Scissors className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">
                  Nenhum link encurtado ainda
                </p>
                <p className="text-sm text-muted-foreground">
                  Crie seu primeiro link encurtado acima
                </p>
              </div>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('createdAt')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Data</span>
                        {getSortIcon('createdAt')}
                      </div>
                    </TableHead>
                    <TableHead className="w-[300px]">URL Original</TableHead>
                    <TableHead className="w-[200px]">URL Encurtada</TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('clicks')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Cliques</span>
                        {getSortIcon('clicks')}
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('isActive')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Status</span>
                        {getSortIcon('isActive')}
                      </div>
                    </TableHead>
                    <TableHead className="w-[120px]">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedLinks.map((link) => (
                    <TableRow key={link.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>
                            {new Date(link.createdAt).toLocaleDateString(
                              'pt-BR'
                            )}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs">
                          <p
                            className="truncate font-medium"
                            title={link.originalUrl}
                          >
                            {link.originalUrl}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Criado por {link.createdBy}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <code className="bg-muted px-2 py-1 rounded text-sm font-mono">
                            {link.shortUrl}
                          </code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopyLink(link.shortUrl)}
                            className="h-8 w-8 p-0"
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <MousePointer className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">
                            {link.clicks.toLocaleString()}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            link.isActive
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                          }
                        >
                          <div className="flex items-center space-x-1">
                            {link.isActive ? (
                              <CheckCircle className="w-3 h-3" />
                            ) : (
                              <div className="w-3 h-3 rounded-full bg-gray-400" />
                            )}
                            <span>{link.isActive ? 'Ativo' : 'Inativo'}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenLink(link.shortUrl)}
                            className="h-8 w-8 p-0"
                            title="Abrir link"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopyLink(link.shortUrl)}
                            className="h-8 w-8 p-0"
                            title="Copiar link"
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                                title="Excluir link"
                              >
                                <Trash className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Excluir Link
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tem certeza que deseja excluir este link
                                  encurtado? Esta ação não pode ser desfeita e o
                                  link deixará de funcionar.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteLink(link.id)}
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Additional Features */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              <span>Estatísticas Detalhadas</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Visualize estatísticas detalhadas de cliques, origens de tráfego e
              performance dos seus links.
            </p>
            <Button variant="outline" className="w-full">
              Ver Estatísticas
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <LinkIcon className="w-5 h-5 text-green-600" />
              <span>Links Personalizados</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Crie links com códigos personalizados para campanhas específicas e
              melhor branding.
            </p>
            <Button variant="outline" className="w-full">
              Criar Personalizado
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
