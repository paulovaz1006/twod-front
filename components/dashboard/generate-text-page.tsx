'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FileText } from 'lucide-react';
import { toast } from 'sonner';
import { apiService } from '@/lib/api';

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

interface FormData {
  site: string;
  tema: string;
  contexto: string;
  categoria: string;
  aplicativo: boolean;
}

export default function GenerateTextPage() {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    site: '',
    tema: '',
    contexto: '',
    categoria: '',
    aplicativo: false,
  });

  const [selectedSite, setSelectedSite] = useState<Site | null>(null);

  useEffect(() => {
    fetchSites();
  }, []);

  const fetchSites = async () => {
    try {
      setLoading(true);
      const response = (await apiService.getListSitesActiveView()) as any[];
      setSites(response || []);
    } catch (error) {
      console.error('Erro ao buscar sites:', error);
      toast.error('Erro ao carregar sites');
    } finally {
      setLoading(false);
    }
  };

  const handleSiteChange = (siteId: string) => {
    const site = sites.find((s) => String(s.id) === siteId);
    setSelectedSite(site || null);
    setFormData((prev) => ({ ...prev, site: siteId, categoria: '' }));
  };

  const getCategories = (): string[] => {
    if (!selectedSite) return [];
    // category é um array de strings
    if (selectedSite.category && Array.isArray(selectedSite.category)) {
      return selectedSite.category.filter((cat) => cat && cat.trim() !== '');
    }
    return [];
  };

  // Obter domínio do site (pode estar em domain ou site)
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validação
    if (!formData.site) {
      toast.error('Selecione um site');
      return;
    }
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

    if (!selectedSite) {
      toast.error('Site não encontrado');
      return;
    }

    // Obter o domínio do site (pode estar em domain ou site)
    const siteDomain = getSiteDomain(selectedSite);

    // Validar se o domínio existe
    if (!siteDomain) {
      toast.error('Domínio do site não encontrado');
      return;
    }

    // Preparar dados para o webhook no formato solicitado
    // O domínio é recuperado do site selecionado no primeiro select
    const webhookData = {
      Dominio: formatDomain(siteDomain),
      Usuário: selectedSite.user_name || 'admin',
      Key: selectedSite.wordpress_api_key || '',
      Categoria: formData.categoria,
      tema: formData.tema,
      contexto: formData.contexto,
      aplicativo: formData.aplicativo,
    };

    try {
      setSubmitting(true);

      const response = await fetch('/api/webhook/gen-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(webhookData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || `Erro ao enviar: ${response.statusText}`
        );
      }

      const result = await response.json();
      toast.success('Formulário enviado com sucesso!');

      // Resetar formulário
      setFormData({
        site: '',
        tema: '',
        contexto: '',
        categoria: '',
        aplicativo: false,
      });
      setSelectedSite(null);
    } catch (error) {
      console.error('Erro ao enviar webhook:', error);
      toast.error('Erro ao enviar formulário. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const categories = getCategories();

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

      {/* Main Form */}
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Formulário de Geração de Textos</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Site */}
            <div className="space-y-2">
              <Label htmlFor="site">Site *</Label>
              <Select
                value={formData.site || undefined}
                onValueChange={handleSiteChange}
                disabled={loading}
              >
                <SelectTrigger>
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
            </div>

            {/* Tema */}
            <div className="space-y-2">
              <Label htmlFor="tema">Tema *</Label>
              <Input
                id="tema"
                type="text"
                value={formData.tema}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, tema: e.target.value }))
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

            {/* Submit Button */}
            <div className="pt-4 border-t">
              <Button type="submit" disabled={submitting} className="w-full">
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
    </div>
  );
}
