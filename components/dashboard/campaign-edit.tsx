'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  ArrowLeft,
  Save,
  X,
  Plus,
  Trash2,
  Calendar,
  Target,
  DollarSign,
  Globe,
  Users,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import { formatCurrency, getStatusColor, getChannelColor } from '@/lib/utils';
import { toast } from 'sonner';

interface CampaignEditProps {
  campaignId: string;
  onBack: () => void;
}

export default function CampaignEdit({
  campaignId,
  onBack,
}: CampaignEditProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Campaign form data
  const [campaignData, setCampaignData] = useState({
    name: '',
    channel: 'google' as 'google' | 'facebook',
    client: '',
    status: 'active' as 'active' | 'paused' | 'ended',
    objective: '',
    startDate: '',
    endDate: '',
    budget: 0,
    dailyBudget: 0,
    bidStrategy: 'manual_cpc',
    maxCpc: 0,
    targetAudience: '',
    description: '',
    keywords: [] as string[],
    locations: [] as string[],
    ageMin: 18,
    ageMax: 65,
    genders: [] as string[],
    devices: [] as string[],
    schedule: {
      enabled: false,
      days: [] as string[],
      startTime: '09:00',
      endTime: '18:00',
    },
    tracking: {
      conversionTracking: true,
      googleAnalytics: true,
      facebookPixel: false,
    },
  });

  const [newKeyword, setNewKeyword] = useState('');
  const [newLocation, setNewLocation] = useState('');

  // Mock data - in real app, this would come from API
  useEffect(() => {
    setTimeout(() => {
      setCampaignData({
        name: 'Google Search Brand 3',
        channel: 'google',
        client: 'Empresa A',
        status: 'active',
        objective: 'Conversões',
        startDate: '2024-12-01',
        endDate: '2024-12-31',
        budget: 2000,
        dailyBudget: 66.67,
        bidStrategy: 'manual_cpc',
        maxCpc: 1.5,
        targetAudience: 'Adultos 25-45 anos interessados em tecnologia',
        description:
          'Campanha focada em capturar leads qualificados através de pesquisas de marca.',
        keywords: [
          'marketing digital',
          'agência marketing',
          'campanhas online',
          'google ads',
        ],
        locations: ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte'],
        ageMin: 25,
        ageMax: 45,
        genders: ['male', 'female'],
        devices: ['desktop', 'mobile'],
        schedule: {
          enabled: true,
          days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
          startTime: '08:00',
          endTime: '18:00',
        },
        tracking: {
          conversionTracking: true,
          googleAnalytics: true,
          facebookPixel: false,
        },
      });
      setLoading(false);
    }, 1000);
  }, [campaignId]);

  const handleInputChange = (field: string, value: any) => {
    setCampaignData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setHasChanges(true);
  };

  const handleNestedInputChange = (
    parent: string,
    field: string,
    value: any
  ) => {
    setCampaignData((prev) => ({
      ...prev,
      [parent]: {
        ...(prev[parent as keyof typeof prev] as any),
        [field]: value,
      },
    }));
    setHasChanges(true);
  };

  const handleArrayToggle = (field: string, value: string) => {
    setCampaignData((prev) => {
      const currentArray = prev[field as keyof typeof prev] as string[];
      const newArray = currentArray.includes(value)
        ? currentArray.filter((item) => item !== value)
        : [...currentArray, value];

      return {
        ...prev,
        [field]: newArray,
      };
    });
    setHasChanges(true);
  };

  const addKeyword = () => {
    if (
      newKeyword.trim() &&
      !campaignData.keywords.includes(newKeyword.trim())
    ) {
      setCampaignData((prev) => ({
        ...prev,
        keywords: [...prev.keywords, newKeyword.trim()],
      }));
      setNewKeyword('');
      setHasChanges(true);
    }
  };

  const removeKeyword = (keyword: string) => {
    setCampaignData((prev) => ({
      ...prev,
      keywords: prev.keywords.filter((k) => k !== keyword),
    }));
    setHasChanges(true);
  };

  const addLocation = () => {
    if (
      newLocation.trim() &&
      !campaignData.locations.includes(newLocation.trim())
    ) {
      setCampaignData((prev) => ({
        ...prev,
        locations: [...prev.locations, newLocation.trim()],
      }));
      setNewLocation('');
      setHasChanges(true);
    }
  };

  const removeLocation = (location: string) => {
    setCampaignData((prev) => ({
      ...prev,
      locations: prev.locations.filter((l) => l !== location),
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setSaving(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000));

    toast.success('Campanha atualizada com sucesso!', {
      description: 'Todas as alterações foram salvas',
    });

    setHasChanges(false);
    setSaving(false);
  };

  const handleDiscard = () => {
    // Reset to original data or refetch
    setHasChanges(false);
    toast.info('Alterações descartadas');
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <div className="h-10 w-10 bg-muted rounded loading-skeleton" />
          <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="h-32 bg-muted rounded loading-skeleton" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-bold tracking-tight">
                Editar Campanha
              </h1>
              <Badge className={getChannelColor(campaignData.channel)}>
                {campaignData.channel === 'google'
                  ? 'Google Ads'
                  : 'Facebook Ads'}
              </Badge>
              <Badge className={getStatusColor(campaignData.status)}>
                {campaignData.status === 'active'
                  ? 'Ativo'
                  : campaignData.status === 'paused'
                  ? 'Pausado'
                  : 'Finalizado'}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1">
              Cliente: {campaignData.client}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {hasChanges && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline">
                  <X className="w-4 h-4 mr-2" />
                  Descartar
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Descartar alterações?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Você tem alterações não salvas. Tem certeza que deseja
                    descartá-las?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDiscard}>
                    Descartar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          <Button onClick={handleSave} disabled={saving || !hasChanges}>
            {saving ? (
              <>
                <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Salvar Alterações
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Change Indicator */}
      {hasChanges && (
        <Card className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
              <span className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                Você tem alterações não salvas
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="basic" className="space-y-4">
        <TabsList>
          <TabsTrigger value="basic">Informações Básicas</TabsTrigger>
          <TabsTrigger value="targeting">Segmentação</TabsTrigger>
          <TabsTrigger value="budget">Orçamento e Lances</TabsTrigger>
          <TabsTrigger value="schedule">Programação</TabsTrigger>
          <TabsTrigger value="tracking">Rastreamento</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Informações Gerais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="campaign-name">Nome da Campanha *</Label>
                  <Input
                    id="campaign-name"
                    value={campaignData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Digite o nome da campanha"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="client">Cliente *</Label>
                  <Select
                    value={campaignData.client}
                    onValueChange={(value) =>
                      handleInputChange('client', value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Empresa A">Empresa A</SelectItem>
                      <SelectItem value="Empresa B">Empresa B</SelectItem>
                      <SelectItem value="Empresa C">Empresa C</SelectItem>
                      <SelectItem value="Empresa D">Empresa D</SelectItem>
                      <SelectItem value="Empresa E">Empresa E</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="channel">Canal *</Label>
                  <Select
                    value={campaignData.channel}
                    onValueChange={(value) =>
                      handleInputChange('channel', value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="google">Google Ads</SelectItem>
                      <SelectItem value="facebook">Facebook Ads</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={campaignData.status}
                    onValueChange={(value) =>
                      handleInputChange('status', value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Ativo</SelectItem>
                      <SelectItem value="paused">Pausado</SelectItem>
                      <SelectItem value="ended">Finalizado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="objective">Objetivo da Campanha</Label>
                  <Select
                    value={campaignData.objective}
                    onValueChange={(value) =>
                      handleInputChange('objective', value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Conversões">Conversões</SelectItem>
                      <SelectItem value="Tráfego">Tráfego</SelectItem>
                      <SelectItem value="Reconhecimento">
                        Reconhecimento de Marca
                      </SelectItem>
                      <SelectItem value="Leads">Geração de Leads</SelectItem>
                      <SelectItem value="Vendas">Vendas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Período e Descrição</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="start-date">Data de Início</Label>
                    <Input
                      id="start-date"
                      type="date"
                      value={campaignData.startDate}
                      onChange={(e) =>
                        handleInputChange('startDate', e.target.value)
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end-date">Data de Término</Label>
                    <Input
                      id="end-date"
                      type="date"
                      value={campaignData.endDate}
                      onChange={(e) =>
                        handleInputChange('endDate', e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="target-audience">Público-alvo</Label>
                  <Input
                    id="target-audience"
                    value={campaignData.targetAudience}
                    onChange={(e) =>
                      handleInputChange('targetAudience', e.target.value)
                    }
                    placeholder="Descreva o público-alvo"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea
                    id="description"
                    value={campaignData.description}
                    onChange={(e) =>
                      handleInputChange('description', e.target.value)
                    }
                    placeholder="Descreva os objetivos e estratégia da campanha"
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="targeting" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Palavras-chave</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-2">
                  <Input
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    placeholder="Adicionar palavra-chave"
                    onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
                  />
                  <Button onClick={addKeyword} size="sm">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-2">
                  {campaignData.keywords.map((keyword, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 border rounded"
                    >
                      <span className="text-sm">{keyword}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeKeyword(keyword)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Localizações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-2">
                  <Input
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Adicionar localização"
                    onKeyPress={(e) => e.key === 'Enter' && addLocation()}
                  />
                  <Button onClick={addLocation} size="sm">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-2">
                  {campaignData.locations.map((location, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 border rounded"
                    >
                      <span className="text-sm">{location}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeLocation(location)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Demografia</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="age-min">Idade Mínima</Label>
                    <Input
                      id="age-min"
                      type="number"
                      min="18"
                      max="65"
                      value={campaignData.ageMin}
                      onChange={(e) =>
                        handleInputChange('ageMin', parseInt(e.target.value))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="age-max">Idade Máxima</Label>
                    <Input
                      id="age-max"
                      type="number"
                      min="18"
                      max="65"
                      value={campaignData.ageMax}
                      onChange={(e) =>
                        handleInputChange('ageMax', parseInt(e.target.value))
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Gênero</Label>
                  <div className="flex space-x-4">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={campaignData.genders.includes('male')}
                        onChange={() => handleArrayToggle('genders', 'male')}
                        className="rounded"
                      />
                      <span className="text-sm">Masculino</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={campaignData.genders.includes('female')}
                        onChange={() => handleArrayToggle('genders', 'female')}
                        className="rounded"
                      />
                      <span className="text-sm">Feminino</span>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Dispositivos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Tipos de Dispositivo</Label>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={campaignData.devices.includes('desktop')}
                        onChange={() => handleArrayToggle('devices', 'desktop')}
                        className="rounded"
                      />
                      <span className="text-sm">Desktop</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={campaignData.devices.includes('mobile')}
                        onChange={() => handleArrayToggle('devices', 'mobile')}
                        className="rounded"
                      />
                      <span className="text-sm">Mobile</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={campaignData.devices.includes('tablet')}
                        onChange={() => handleArrayToggle('devices', 'tablet')}
                        className="rounded"
                      />
                      <span className="text-sm">Tablet</span>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="budget" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Orçamento</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="budget">Orçamento Total (R$)</Label>
                  <Input
                    id="budget"
                    type="number"
                    step="0.01"
                    value={campaignData.budget}
                    onChange={(e) =>
                      handleInputChange('budget', parseFloat(e.target.value))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="daily-budget">Orçamento Diário (R$)</Label>
                  <Input
                    id="daily-budget"
                    type="number"
                    step="0.01"
                    value={campaignData.dailyBudget}
                    onChange={(e) =>
                      handleInputChange(
                        'dailyBudget',
                        parseFloat(e.target.value)
                      )
                    }
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Estratégia de Lance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="bid-strategy">Tipo de Lance</Label>
                  <Select
                    value={campaignData.bidStrategy}
                    onValueChange={(value) =>
                      handleInputChange('bidStrategy', value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual_cpc">CPC Manual</SelectItem>
                      <SelectItem value="auto_cpc">CPC Automático</SelectItem>
                      <SelectItem value="target_cpa">CPA Alvo</SelectItem>
                      <SelectItem value="target_roas">ROAS Alvo</SelectItem>
                      <SelectItem value="maximize_clicks">
                        Maximizar Cliques
                      </SelectItem>
                      <SelectItem value="maximize_conversions">
                        Maximizar Conversões
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {campaignData.bidStrategy === 'manual_cpc' && (
                  <div className="space-y-2">
                    <Label htmlFor="max-cpc">CPC Máximo (R$)</Label>
                    <Input
                      id="max-cpc"
                      type="number"
                      step="0.01"
                      value={campaignData.maxCpc}
                      onChange={(e) =>
                        handleInputChange('maxCpc', parseFloat(e.target.value))
                      }
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Programação de Exibição</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="schedule-enabled">
                    Programação Personalizada
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Defina horários específicos para exibição dos anúncios
                  </p>
                </div>
                <Switch
                  id="schedule-enabled"
                  checked={campaignData.schedule.enabled}
                  onCheckedChange={(checked) =>
                    handleNestedInputChange('schedule', 'enabled', checked)
                  }
                />
              </div>

              {campaignData.schedule.enabled && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Dias da Semana</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { value: 'monday', label: 'Segunda-feira' },
                        { value: 'tuesday', label: 'Terça-feira' },
                        { value: 'wednesday', label: 'Quarta-feira' },
                        { value: 'thursday', label: 'Quinta-feira' },
                        { value: 'friday', label: 'Sexta-feira' },
                        { value: 'saturday', label: 'Sábado' },
                        { value: 'sunday', label: 'Domingo' },
                      ].map((day) => (
                        <label
                          key={day.value}
                          className="flex items-center space-x-2"
                        >
                          <input
                            type="checkbox"
                            checked={campaignData.schedule.days.includes(
                              day.value
                            )}
                            onChange={() => {
                              const newDays =
                                campaignData.schedule.days.includes(day.value)
                                  ? campaignData.schedule.days.filter(
                                      (d) => d !== day.value
                                    )
                                  : [...campaignData.schedule.days, day.value];
                              handleNestedInputChange(
                                'schedule',
                                'days',
                                newDays
                              );
                            }}
                            className="rounded"
                          />
                          <span className="text-sm">{day.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="start-time">Horário de Início</Label>
                      <Input
                        id="start-time"
                        type="time"
                        value={campaignData.schedule.startTime}
                        onChange={(e) =>
                          handleNestedInputChange(
                            'schedule',
                            'startTime',
                            e.target.value
                          )
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="end-time">Horário de Término</Label>
                      <Input
                        id="end-time"
                        type="time"
                        value={campaignData.schedule.endTime}
                        onChange={(e) =>
                          handleNestedInputChange(
                            'schedule',
                            'endTime',
                            e.target.value
                          )
                        }
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tracking" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configurações de Rastreamento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="conversion-tracking">
                      Rastreamento de Conversões
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Acompanhe ações importantes dos usuários
                    </p>
                  </div>
                  <Switch
                    id="conversion-tracking"
                    checked={campaignData.tracking.conversionTracking}
                    onCheckedChange={(checked) =>
                      handleNestedInputChange(
                        'tracking',
                        'conversionTracking',
                        checked
                      )
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="google-analytics">Google Analytics</Label>
                    <p className="text-sm text-muted-foreground">
                      Integração com Google Analytics para análise detalhada
                    </p>
                  </div>
                  <Switch
                    id="google-analytics"
                    checked={campaignData.tracking.googleAnalytics}
                    onCheckedChange={(checked) =>
                      handleNestedInputChange(
                        'tracking',
                        'googleAnalytics',
                        checked
                      )
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="facebook-pixel">Facebook Pixel</Label>
                    <p className="text-sm text-muted-foreground">
                      Rastreamento para campanhas do Facebook
                    </p>
                  </div>
                  <Switch
                    id="facebook-pixel"
                    checked={campaignData.tracking.facebookPixel}
                    onCheckedChange={(checked) =>
                      handleNestedInputChange(
                        'tracking',
                        'facebookPixel',
                        checked
                      )
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
