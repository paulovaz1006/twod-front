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
  id: string;
  domain?: string;
  dominio?: string;
  name?: string;
  site?: string;
  usuario?: string;
  user?: string;
  email?: string;
  emailUsuario?: string;
  apiKey?: string;
  chaveApi?: string;
  apiKeyWordPress?: string;
  idiomaPadrao?: string;
  idioma?: string;
  categoria1?: string;
  categoria2?: string;
  categoria3?: string;
  categoria4?: string;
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
    const site = sites.find((s) => s.id === siteId);
    setSelectedSite(site || null);
    setFormData((prev) => ({ ...prev, site: siteId, categoria: '' }));
  };

  const getCategories = (): string[] => {
    if (!selectedSite) return [];
    const categories: string[] = [];
    if (selectedSite.categoria1) categories.push(selectedSite.categoria1);
    if (selectedSite.categoria2) categories.push(selectedSite.categoria2);
    if (selectedSite.categoria3) categories.push(selectedSite.categoria3);
    if (selectedSite.categoria4) categories.push(selectedSite.categoria4);
    return categories;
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

    // Preparar dados para o webhook
    const webhookData = {
      site: formData.site,
      tema: formData.tema,
      contexto: formData.contexto,
      categoria: formData.categoria,
      aplicativo: formData.aplicativo,
      usuario: selectedSite.usuario || selectedSite.user || '',
      chaveApi:
        selectedSite.chaveApi ||
        selectedSite.apiKey ||
        selectedSite.apiKeyWordPress ||
        '',
    };

    try {
      setSubmitting(true);

      const response = await fetch(
        'https://delta.searchops.io/webhook/gen-content',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(webhookData),
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ao enviar: ${response.statusText}`);
      }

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
                value={formData.site}
                onValueChange={handleSiteChange}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um site" />
                </SelectTrigger>
                <SelectContent>
                  {sites.map((site) => (
                    <SelectItem key={site.id} value={site.id}>
                      {site.name ||
                        site.site ||
                        site.domain ||
                        site.dominio ||
                        site.id}
                    </SelectItem>
                  ))}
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
