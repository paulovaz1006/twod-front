'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Mic,
  Play,
  Globe,
  Languages,
  Volume2,
  Download,
  Wand2,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';

interface ElevenlabsFormData {
  voice: string;
  model: string;
  text: string;
}

interface Country {
  code: string;
  name: string;
  flag: string;
  enabled: boolean;
}

export default function ElevenlabsPage() {
  const [formData, setFormData] = useState<ElevenlabsFormData>({
    voice: '',
    model: '',
    text: '',
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Voice options with realistic names
  const voiceOptions = [
    {
      value: 'ana-clara',
      label: 'Ana Clara',
      gender: 'Feminino',
      accent: 'Brasileiro',
    },
    {
      value: 'bruno-santos',
      label: 'Bruno Santos',
      gender: 'Masculino',
      accent: 'Brasileiro',
    },
    {
      value: 'carla-mendes',
      label: 'Carla Mendes',
      gender: 'Feminino',
      accent: 'Português',
    },
    {
      value: 'diego-silva',
      label: 'Diego Silva',
      gender: 'Masculino',
      accent: 'Argentino',
    },
    {
      value: 'elena-rodrigues',
      label: 'Elena Rodrigues',
      gender: 'Feminino',
      accent: 'Espanhol',
    },
    {
      value: 'felipe-costa',
      label: 'Felipe Costa',
      gender: 'Masculino',
      accent: 'Brasileiro',
    },
    {
      value: 'gabriela-lima',
      label: 'Gabriela Lima',
      gender: 'Feminino',
      accent: 'Brasileiro',
    },
    {
      value: 'henrique-alves',
      label: 'Henrique Alves',
      gender: 'Masculino',
      accent: 'Português',
    },
    {
      value: 'isabella-martins',
      label: 'Isabella Martins',
      gender: 'Feminino',
      accent: 'Italiano',
    },
    {
      value: 'joao-pereira',
      label: 'João Pereira',
      gender: 'Masculino',
      accent: 'Brasileiro',
    },
    {
      value: 'karen-oliveira',
      label: 'Karen Oliveira',
      gender: 'Feminino',
      accent: 'Americano',
    },
    {
      value: 'lucas-ferreira',
      label: 'Lucas Ferreira',
      gender: 'Masculino',
      accent: 'Brasileiro',
    },
    {
      value: 'marina-souza',
      label: 'Marina Souza',
      gender: 'Feminino',
      accent: 'Brasileiro',
    },
    {
      value: 'nicolas-barbosa',
      label: 'Nicolas Barbosa',
      gender: 'Masculino',
      accent: 'Francês',
    },
    {
      value: 'olivia-campos',
      label: 'Olivia Campos',
      gender: 'Feminino',
      accent: 'Americano',
    },
    {
      value: 'pedro-rocha',
      label: 'Pedro Rocha',
      gender: 'Masculino',
      accent: 'Brasileiro',
    },
    {
      value: 'quintana-dias',
      label: 'Quintana Dias',
      gender: 'Feminino',
      accent: 'Mexicano',
    },
    {
      value: 'rafael-moura',
      label: 'Rafael Moura',
      gender: 'Masculino',
      accent: 'Brasileiro',
    },
    {
      value: 'sofia-cruz',
      label: 'Sofia Cruz',
      gender: 'Feminino',
      accent: 'Espanhol',
    },
    {
      value: 'thiago-nunes',
      label: 'Thiago Nunes',
      gender: 'Masculino',
      accent: 'Brasileiro',
    },
  ];

  // AI Model options
  const modelOptions = [
    {
      value: 'eleven-multilingual-v2',
      label: 'Eleven Multilingual v2',
      description: 'Modelo mais avançado com suporte a múltiplos idiomas',
      recommended: true,
    },
    {
      value: 'eleven-turbo-v2-5',
      label: 'Eleven Turbo v2.5',
      description: 'Processamento ultra-rápido com qualidade premium',
      fast: true,
    },
    {
      value: 'eleven-turbo-v2',
      label: 'Eleven Turbo v2',
      description: 'Versão anterior do Turbo com boa performance',
    },
    {
      value: 'eleven-multilingual-v1',
      label: 'Eleven Multilingual v1',
      description: 'Primeira versão multilingual, estável e confiável',
    },
    {
      value: 'eleven-english-v1',
      label: 'Eleven English v1',
      description: 'Especializado em inglês com alta qualidade',
      englishOnly: true,
    },
  ];

  // Countries with flags and names
  const [countries, setCountries] = useState<Country[]>([
    { code: 'BR', name: 'Brasil', flag: '🇧🇷', enabled: true },
    { code: 'US', name: 'Estados Unidos', flag: '🇺🇸', enabled: false },
    { code: 'AR', name: 'Argentina', flag: '🇦🇷', enabled: false },
    { code: 'MX', name: 'México', flag: '🇲🇽', enabled: false },
    { code: 'ES', name: 'Espanha', flag: '🇪🇸', enabled: false },
    { code: 'PT', name: 'Portugal', flag: '🇵🇹', enabled: false },
    { code: 'FR', name: 'França', flag: '🇫🇷', enabled: false },
    { code: 'IT', name: 'Itália', flag: '🇮🇹', enabled: false },
    { code: 'DE', name: 'Alemanha', flag: '🇩🇪', enabled: false },
    { code: 'GB', name: 'Reino Unido', flag: '🇬🇧', enabled: false },
    { code: 'CA', name: 'Canadá', flag: '🇨🇦', enabled: false },
    { code: 'AU', name: 'Austrália', flag: '🇦🇺', enabled: false },
    { code: 'JP', name: 'Japão', flag: '🇯🇵', enabled: false },
    { code: 'KR', name: 'Coreia do Sul', flag: '🇰🇷', enabled: false },
    { code: 'CN', name: 'China', flag: '🇨🇳', enabled: false },
    { code: 'IN', name: 'Índia', flag: '🇮🇳', enabled: false },
    { code: 'RU', name: 'Rússia', flag: '🇷🇺', enabled: false },
    { code: 'NL', name: 'Holanda', flag: '🇳🇱', enabled: false },
    { code: 'SE', name: 'Suécia', flag: '🇸🇪', enabled: false },
    { code: 'NO', name: 'Noruega', flag: '🇳🇴', enabled: false },
    { code: 'CH', name: 'Suíça', flag: '🇨🇭', enabled: false },
    { code: 'BE', name: 'Bélgica', flag: '🇧🇪', enabled: false },
  ]);

  const handlePlayVoice = () => {
    if (!formData.voice) {
      toast.error('Selecione uma voz primeiro');
      return;
    }

    setIsPlaying(true);
    const selectedVoice = voiceOptions.find((v) => v.value === formData.voice);
    toast.info(`Reproduzindo voz: ${selectedVoice?.label}`, {
      description: `${selectedVoice?.gender} - Sotaque ${selectedVoice?.accent}`,
    });

    // Simulate voice playback
    setTimeout(() => {
      setIsPlaying(false);
      toast.success('Reprodução concluída');
    }, 3000);
  };

  const toggleCountry = (countryCode: string) => {
    setCountries((prev) =>
      prev.map((country) =>
        country.code === countryCode
          ? { ...country, enabled: !country.enabled }
          : country
      )
    );
  };

  const handleSolicitarTraducoes = async () => {
    const enabledCountries = countries.filter((c) => c.enabled);

    if (enabledCountries.length === 0) {
      toast.error('Selecione pelo menos um país');
      return;
    }

    if (!formData.text.trim()) {
      toast.error('Digite o texto a ser traduzido');
      return;
    }

    setIsProcessing(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 3000));

    toast.success('Traduções solicitadas com sucesso!', {
      description: `Processando para ${enabledCountries.length} países`,
    });

    setIsProcessing(false);
  };

  const handleGerarAudios = async () => {
    if (!formData.voice) {
      toast.error('Selecione uma voz');
      return;
    }

    if (!formData.model) {
      toast.error('Selecione um modelo de IA');
      return;
    }

    if (!formData.text.trim()) {
      toast.error('Digite o texto para gerar áudio');
      return;
    }

    const enabledCountries = countries.filter((c) => c.enabled);

    if (enabledCountries.length === 0) {
      toast.error('Selecione pelo menos um país');
      return;
    }

    setIsProcessing(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 4000));

    toast.success('Áudios gerados com sucesso!', {
      description: `${enabledCountries.length} áudios criados e prontos para download`,
    });

    setIsProcessing(false);
  };

  const getEnabledCountriesCount = () => {
    return countries.filter((c) => c.enabled).length;
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Elevenlabs</h1>
          <p className="text-muted-foreground">
            Geração de voz com IA e tradução automática para múltiplos idiomas
          </p>
        </div>
      </div>

      {/* Main Form */}
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Mic className="w-5 h-5" />
            <span>Requisição</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Form Fields */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Voz */}
            <div className="space-y-2">
              <Label htmlFor="voice">Voz</Label>
              <div className="flex space-x-2">
                <Select
                  value={formData.voice}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, voice: value }))
                  }
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Selecione a voz" />
                  </SelectTrigger>
                  <SelectContent>
                    {voiceOptions.map((voice) => (
                      <SelectItem key={voice.value} value={voice.value}>
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center space-x-2">
                            <Volume2 className="w-4 h-4" />
                            <span>{voice.label}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                            <span>{voice.gender}</span>
                            <span>•</span>
                            <span>{voice.accent}</span>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handlePlayVoice}
                  disabled={isPlaying || !formData.voice}
                  className="px-3"
                >
                  <Play
                    className={`w-4 h-4 ${isPlaying ? 'animate-pulse' : ''}`}
                  />
                </Button>
              </div>
            </div>

            {/* Modelo */}
            <div className="space-y-2">
              <Label htmlFor="model">Modelo</Label>
              <Select
                value={formData.model}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, model: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o modelo" />
                </SelectTrigger>
                <SelectContent>
                  {modelOptions.map((model) => (
                    <SelectItem key={model.value} value={model.value}>
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center space-x-2">
                          <Globe className="w-4 h-4" />
                          <span>{model.label}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          {model.recommended && (
                            <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                              Recomendado
                            </span>
                          )}
                          {model.fast && (
                            <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                              Rápido
                            </span>
                          )}
                          {model.englishOnly && (
                            <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
                              Inglês
                            </span>
                          )}
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formData.model && (
                <p className="text-xs text-muted-foreground">
                  {
                    modelOptions.find((m) => m.value === formData.model)
                      ?.description
                  }
                </p>
              )}
            </div>
          </div>

          {/* Texto */}
          <div className="space-y-2">
            <Label htmlFor="text">Texto</Label>
            <Textarea
              id="text"
              value={formData.text}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, text: e.target.value }))
              }
              placeholder="Digite o texto a ser traduzido e convertido para voz..."
              rows={6}
              className="resize-none"
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Texto a ser traduzido e convertido para voz</span>
              <span>{formData.text.length} caracteres</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Countries Selection */}
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Globe className="w-5 h-5" />
              <span>Seleção de Países</span>
            </div>
            <div className="text-sm text-muted-foreground">
              {getEnabledCountriesCount()} de {countries.length} selecionados
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {countries.map((country) => (
              <div
                key={country.code}
                className={`flex items-center justify-between p-3 border rounded-lg transition-all duration-200 hover:shadow-md ${
                  country.enabled
                    ? 'bg-primary/5 border-primary/20'
                    : 'hover:bg-muted/50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{country.flag}</span>
                  <span className="font-medium">{country.name}</span>
                </div>
                <Switch
                  checked={country.enabled}
                  onCheckedChange={() => toggleCountry(country.code)}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <Card className="max-w-4xl mx-auto">
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Solicitar Traduções */}
            <Button
              onClick={handleSolicitarTraducoes}
              disabled={isProcessing}
              className="h-16 bg-blue-600 hover:bg-blue-700 text-white flex flex-col items-center justify-center space-y-1 transition-all duration-200 hover:scale-105"
            >
              {isProcessing ? (
                <>
                  <div className="w-6 h-6 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  <span className="text-sm font-medium">Processando...</span>
                </>
              ) : (
                <>
                  <Languages className="w-6 h-6" />
                  <span className="text-sm font-medium">
                    Solicitar Traduções
                  </span>
                </>
              )}
            </Button>

            {/* Gerar Áudios */}
            <Button
              onClick={handleGerarAudios}
              disabled={isProcessing}
              className="h-16 bg-green-600 hover:bg-green-700 text-white flex flex-col items-center justify-center space-y-1 transition-all duration-200 hover:scale-105"
            >
              {isProcessing ? (
                <>
                  <div className="w-6 h-6 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  <span className="text-sm font-medium">Gerando...</span>
                </>
              ) : (
                <>
                  <Mic className="w-6 h-6" />
                  <span className="text-sm font-medium">Gerar Áudios</span>
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Additional Features */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Languages className="w-5 h-5 text-blue-600" />
              <span>Traduções</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Visualize e gerencie todas as traduções geradas para diferentes
              idiomas.
            </p>
            <Button variant="outline" className="w-full">
              <Download className="w-4 h-4 mr-2" />
              Ver Traduções
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Volume2 className="w-5 h-5 text-green-600" />
              <span>Biblioteca de Áudios</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Acesse todos os áudios gerados e faça download dos arquivos.
            </p>
            <Button variant="outline" className="w-full">
              <Download className="w-4 h-4 mr-2" />
              Ver Áudios
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Wand2 className="w-5 h-5 text-purple-600" />
              <span>Configurações Avançadas</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Configure parâmetros avançados de voz, velocidade e qualidade.
            </p>
            <Button variant="outline" className="w-full">
              <Zap className="w-4 h-4 mr-2" />
              Configurar
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Info Section */}
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Mic className="w-5 h-5" />
            <span>Como Funciona</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <h4 className="font-medium text-blue-600">
                1. Solicitar Traduções
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>
                  • Traduz o texto para os idiomas dos países selecionados
                </li>
                <li>• Utiliza IA avançada para traduções precisas</li>
                <li>• Mantém o contexto e tom original</li>
                <li>• Gera versões otimizadas para cada região</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-medium text-green-600">2. Gerar Áudios</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Converte textos traduzidos em áudio natural</li>
                <li>• Usa a voz e modelo selecionados</li>
                <li>• Gera arquivos de alta qualidade</li>
                <li>• Disponibiliza para download imediato</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
