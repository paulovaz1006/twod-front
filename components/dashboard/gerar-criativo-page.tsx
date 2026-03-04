'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Wand2,
  Image,
  Layers,
  Palette,
  Download,
  RefreshCw,
  Link as LinkIcon,
} from 'lucide-react';
import { toast } from 'sonner';

interface CriativoFormData {
  postUrl: string;
  format: string;
  style: string;
  description: string;
}

interface GeneratedCreative {
  id: string;
  format: string;
  style: string;
  status: 'generating' | 'done';
  createdAt: string;
}

export default function GerarCriativoPage() {
  const [formData, setFormData] = useState<CriativoFormData>({
    postUrl: '',
    format: '',
    style: '',
    description: '',
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [creatives, setCreatives] = useState<GeneratedCreative[]>([]);

  const formatOptions = [
    { value: 'feed-square', label: 'Feed Quadrado (1080x1080)' },
    { value: 'feed-portrait', label: 'Feed Retrato (1080x1350)' },
    { value: 'story', label: 'Story/Reels (1080x1920)' },
    { value: 'banner', label: 'Banner (1200x628)' },
    { value: 'wide', label: 'Wide (1920x1080)' },
  ];

  const styleOptions = [
    { value: 'moderno', label: 'Moderno' },
    { value: 'minimalista', label: 'Minimalista' },
    { value: 'bold', label: 'Bold / Impactante' },
    { value: 'elegante', label: 'Elegante' },
    { value: 'divertido', label: 'Divertido / Colorido' },
    { value: 'profissional', label: 'Profissional / Corporativo' },
  ];

  const handleGenerate = async () => {
    if (!formData.postUrl.trim()) {
      toast.error('Preencha a URL do post');
      return;
    }
    if (!formData.format) {
      toast.error('Selecione um formato');
      return;
    }
    if (!formData.style) {
      toast.error('Selecione um estilo');
      return;
    }

    setIsGenerating(true);

    const newCreative: GeneratedCreative = {
      id: Date.now().toString(),
      format: formatOptions.find((f) => f.value === formData.format)?.label || formData.format,
      style: styleOptions.find((s) => s.value === formData.style)?.label || formData.style,
      status: 'generating',
      createdAt: new Date().toISOString(),
    };

    setCreatives((prev) => [newCreative, ...prev]);

    toast.success('Gerando criativo...', {
      description: 'Analisando o conteúdo e criando elementos visuais',
    });

    await new Promise((resolve) => setTimeout(resolve, 3000));

    setCreatives((prev) =>
      prev.map((c) => (c.id === newCreative.id ? { ...c, status: 'done' as const } : c))
    );

    setIsGenerating(false);
    toast.success('Criativo gerado com sucesso!');
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Gerar Criativo</h1>
        <p className="text-muted-foreground">
          Crie elementos visuais e designs para suas campanhas
        </p>
      </div>

      {/* Form */}
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Wand2 className="w-5 h-5" />
            <span>Configurar Criativo</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* URL do Post */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="post-url">URL do Post</Label>
              <div className="relative">
                <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="post-url"
                  type="url"
                  value={formData.postUrl}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, postUrl: e.target.value }))
                  }
                  placeholder="https://exemplo.com/post"
                  className="pl-10"
                  disabled={isGenerating}
                />
              </div>
            </div>

            {/* Formato */}
            <div className="space-y-2">
              <Label>Formato</Label>
              <Select
                value={formData.format}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, format: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o formato" />
                </SelectTrigger>
                <SelectContent>
                  {formatOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <div className="flex items-center space-x-2">
                        <Image className="w-4 h-4" />
                        <span>{opt.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Estilo */}
            <div className="space-y-2">
              <Label>Estilo Visual</Label>
              <Select
                value={formData.style}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, style: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o estilo" />
                </SelectTrigger>
                <SelectContent>
                  {styleOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <div className="flex items-center space-x-2">
                        <Palette className="w-4 h-4" />
                        <span>{opt.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Descrição adicional */}
            <div className="space-y-2 md:col-span-2">
              <Label>Instruções Adicionais (opcional)</Label>
              <Textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Descreva detalhes adicionais para o criativo (cores, elementos, texto de destaque...)"
                rows={3}
                className="resize-none"
                disabled={isGenerating}
              />
            </div>
          </div>

          <div className="flex justify-center">
            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="min-w-[200px]"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Gerando...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4 mr-2" />
                  Gerar Criativo
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Generated Creatives */}
      {creatives.length > 0 && (
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Layers className="w-5 h-5" />
              <span>Criativos Gerados</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {creatives.map((creative) => (
                <div
                  key={creative.id}
                  className="border rounded-lg p-4 space-y-3"
                >
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                    {creative.status === 'generating' ? (
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <RefreshCw className="w-8 h-8 animate-spin" />
                        <span className="text-sm">Gerando...</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <Image className="w-8 h-8" />
                        <span className="text-sm">Preview do Criativo</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{creative.format}</p>
                      <p className="text-xs text-muted-foreground">
                        {creative.style}
                      </p>
                    </div>
                    {creative.status === 'done' && (
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-1" />
                        Baixar
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
