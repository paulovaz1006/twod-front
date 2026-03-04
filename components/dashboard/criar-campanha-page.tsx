'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Target,
  Megaphone,
  DollarSign,
  Calendar,
  Users,
  BarChart3,
  CheckCircle,
  Link as LinkIcon,
} from 'lucide-react';
import { toast } from 'sonner';

interface CampanhaFormData {
  postUrl: string;
  name: string;
  objective: string;
  budget: string;
  duration: string;
  description: string;
  platforms: string[];
}

interface Campaign {
  id: string;
  name: string;
  objective: string;
  budget: string;
  platforms: string[];
  status: 'creating' | 'active';
  createdAt: string;
}

const objectiveOptions = [
  { value: 'conversao', label: 'Conversão' },
  { value: 'trafego', label: 'Tráfego' },
  { value: 'engajamento', label: 'Engajamento' },
  { value: 'alcance', label: 'Alcance' },
  { value: 'visualizacoes', label: 'Visualizações de Vídeo' },
  { value: 'leads', label: 'Geração de Leads' },
];

const durationOptions = [
  { value: '7', label: '7 dias' },
  { value: '14', label: '14 dias' },
  { value: '30', label: '30 dias' },
  { value: '60', label: '60 dias' },
  { value: '90', label: '90 dias' },
];

const platformOptions = [
  { value: 'facebook', label: 'Facebook' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'google', label: 'Google Ads' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'youtube', label: 'YouTube' },
];

export default function CriarCampanhaPage() {
  const [formData, setFormData] = useState<CampanhaFormData>({
    postUrl: '',
    name: '',
    objective: '',
    budget: '',
    duration: '',
    description: '',
    platforms: [],
  });
  const [isCreating, setIsCreating] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  const togglePlatform = (platform: string) => {
    setFormData((prev) => ({
      ...prev,
      platforms: prev.platforms.includes(platform)
        ? prev.platforms.filter((p) => p !== platform)
        : [...prev.platforms, platform],
    }));
  };

  const handleCreate = async () => {
    if (!formData.postUrl.trim()) {
      toast.error('Preencha a URL do post');
      return;
    }
    if (!formData.name.trim()) {
      toast.error('Preencha o nome da campanha');
      return;
    }
    if (!formData.objective) {
      toast.error('Selecione um objetivo');
      return;
    }
    if (!formData.budget.trim()) {
      toast.error('Preencha o orçamento');
      return;
    }
    if (formData.platforms.length === 0) {
      toast.error('Selecione pelo menos uma plataforma');
      return;
    }

    setIsCreating(true);

    const newCampaign: Campaign = {
      id: Date.now().toString(),
      name: formData.name,
      objective:
        objectiveOptions.find((o) => o.value === formData.objective)?.label ||
        formData.objective,
      budget: formData.budget,
      platforms: formData.platforms,
      status: 'creating',
      createdAt: new Date().toISOString(),
    };

    setCampaigns((prev) => [newCampaign, ...prev]);

    toast.success('Criando campanha...', {
      description: 'Configurando campanha com todos os elementos',
    });

    await new Promise((resolve) => setTimeout(resolve, 3000));

    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === newCampaign.id ? { ...c, status: 'active' as const } : c
      )
    );

    setIsCreating(false);
    toast.success('Campanha criada com sucesso!');
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Criar Campanha</h1>
        <p className="text-muted-foreground">
          Configure uma campanha completa com todos os elementos
        </p>
      </div>

      {/* Form */}
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="w-5 h-5" />
            <span>Configurar Campanha</span>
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
                  disabled={isCreating}
                />
              </div>
            </div>

            {/* Nome da Campanha */}
            <div className="space-y-2">
              <Label>Nome da Campanha</Label>
              <div className="relative">
                <Megaphone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Ex: Black Friday 2024"
                  className="pl-10"
                  disabled={isCreating}
                />
              </div>
            </div>

            {/* Objetivo */}
            <div className="space-y-2">
              <Label>Objetivo</Label>
              <Select
                value={formData.objective}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, objective: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o objetivo" />
                </SelectTrigger>
                <SelectContent>
                  {objectiveOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <div className="flex items-center space-x-2">
                        <BarChart3 className="w-4 h-4" />
                        <span>{opt.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Orçamento */}
            <div className="space-y-2">
              <Label>Orçamento Diário (R$)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="number"
                  value={formData.budget}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, budget: e.target.value }))
                  }
                  placeholder="100.00"
                  className="pl-10"
                  disabled={isCreating}
                />
              </div>
            </div>

            {/* Duração */}
            <div className="space-y-2">
              <Label>Duração</Label>
              <Select
                value={formData.duration}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, duration: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a duração" />
                </SelectTrigger>
                <SelectContent>
                  {durationOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4" />
                        <span>{opt.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Descrição */}
            <div className="space-y-2 md:col-span-2">
              <Label>Descrição (opcional)</Label>
              <Textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Descreva detalhes adicionais da campanha..."
                rows={3}
                className="resize-none"
                disabled={isCreating}
              />
            </div>

            {/* Plataformas */}
            <div className="space-y-3 md:col-span-2">
              <Label>Plataformas</Label>
              <div className="flex flex-wrap gap-4">
                {platformOptions.map((platform) => (
                  <div
                    key={platform.value}
                    className="flex items-center space-x-2"
                  >
                    <Checkbox
                      id={platform.value}
                      checked={formData.platforms.includes(platform.value)}
                      onCheckedChange={() => togglePlatform(platform.value)}
                      disabled={isCreating}
                    />
                    <Label
                      htmlFor={platform.value}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {platform.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <Button
              onClick={handleCreate}
              disabled={isCreating}
              className="min-w-[200px]"
            >
              {isCreating ? (
                <>
                  <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Criando...
                </>
              ) : (
                <>
                  <Target className="w-4 h-4 mr-2" />
                  Criar Campanha
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Created Campaigns */}
      {campaigns.length > 0 && (
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Megaphone className="w-5 h-5" />
              <span>Campanhas Criadas</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {campaigns.map((campaign) => (
                <div
                  key={campaign.id}
                  className="border rounded-lg p-4 flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{campaign.name}</p>
                      <Badge
                        variant={
                          campaign.status === 'active' ? 'default' : 'secondary'
                        }
                        className={
                          campaign.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : ''
                        }
                      >
                        {campaign.status === 'active' ? (
                          <span className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            Ativa
                          </span>
                        ) : (
                          'Criando...'
                        )}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <BarChart3 className="w-3 h-3" />
                        {campaign.objective}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />
                        R$ {campaign.budget}/dia
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {campaign.platforms.length} plataforma
                        {campaign.platforms.length > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  {campaign.status === 'active' && (
                    <Button variant="outline" size="sm">
                      Ver Detalhes
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
