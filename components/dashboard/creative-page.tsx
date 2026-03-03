'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Palette,
  Play,
  FileText,
  Wand2,
  Video,
  Target,
  Link,
  Globe,
  Volume2,
  ArrowLeft,
  Mic,
} from 'lucide-react';
import { toast } from 'sonner';
import GenerateTextPage from './generate-text-page';
import EncurtadorPage from './encurtador-page';
import ElevenlabsPage from './elevenlabs-page';

type CreativeView = 'hub' | 'gerar-textos' | 'encurtador' | 'elevenlabs';

interface CreativeFormData {
  postUrl: string;
  language: string;
  voice: string;
  model: string;
}

export default function CreativePage() {
  const [formData, setFormData] = useState<CreativeFormData>({
    postUrl: '',
    language: '',
    voice: '',
    model: '',
  });

  const [activeView, setActiveView] = useState<CreativeView>('hub');
  const [isPlaying, setIsPlaying] = useState(false);

  // Voice options with realistic names
  const voiceOptions = [
    { value: 'ana-clara', label: 'Ana Clara' },
    { value: 'bruno-santos', label: 'Bruno Santos' },
    { value: 'carla-mendes', label: 'Carla Mendes' },
    { value: 'diego-silva', label: 'Diego Silva' },
    { value: 'elena-rodrigues', label: 'Elena Rodrigues' },
    { value: 'felipe-costa', label: 'Felipe Costa' },
    { value: 'gabriela-lima', label: 'Gabriela Lima' },
    { value: 'henrique-alves', label: 'Henrique Alves' },
    { value: 'isabella-martins', label: 'Isabella Martins' },
    { value: 'joao-pereira', label: 'João Pereira' },
    { value: 'karen-oliveira', label: 'Karen Oliveira' },
    { value: 'lucas-ferreira', label: 'Lucas Ferreira' },
    { value: 'marina-souza', label: 'Marina Souza' },
    { value: 'nicolas-barbosa', label: 'Nicolas Barbosa' },
    { value: 'olivia-campos', label: 'Olivia Campos' },
    { value: 'pedro-rocha', label: 'Pedro Rocha' },
    { value: 'quintana-dias', label: 'Quintana Dias' },
    { value: 'rafael-moura', label: 'Rafael Moura' },
    { value: 'sofia-cruz', label: 'Sofia Cruz' },
    { value: 'thiago-nunes', label: 'Thiago Nunes' },
  ];

  const handlePlayVoice = () => {
    if (!formData.voice) {
      toast.error('Selecione uma voz primeiro');
      return;
    }

    setIsPlaying(true);
    toast.info(
      `Reproduzindo voz: ${
        voiceOptions.find((v) => v.value === formData.voice)?.label
      }`
    );

    // Simulate voice playback
    setTimeout(() => {
      setIsPlaying(false);
      toast.success('Reprodução concluída');
    }, 3000);
  };

  const handleAction = (action: string) => {
    if (!formData.postUrl) {
      toast.error('Preencha a URL do post primeiro');
      return;
    }

    switch (action) {
      case 'gerar-textos':
        toast.success('Gerando textos...', {
          description:
            'Analisando o conteúdo do post para gerar textos criativos',
        });
        break;
      case 'gerar-criativo':
        toast.success('Gerando criativo...', {
          description: 'Criando elementos visuais baseados no conteúdo',
        });
        break;
      case 'criar-video':
        toast.success('Criando vídeo...', {
          description: 'Processando conteúdo para criação de vídeo',
        });
        break;
      case 'criar-campanha':
        toast.success('Criando campanha...', {
          description: 'Configurando nova campanha com base no conteúdo',
        });
        break;
      default:
        toast.info(`Ação "${action}" executada`);
    }
  };

  if (activeView === 'gerar-textos') {
    return (
      <div className="space-y-6 fade-in">
        <Button variant="ghost" size="sm" onClick={() => setActiveView('hub')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
        <GenerateTextPage />
      </div>
    );
  }

  if (activeView === 'encurtador') {
    return (
      <div className="space-y-6 fade-in">
        <Button variant="ghost" size="sm" onClick={() => setActiveView('hub')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
        <EncurtadorPage />
      </div>
    );
  }

  if (activeView === 'elevenlabs') {
    return (
      <div className="space-y-6 fade-in">
        <Button variant="ghost" size="sm" onClick={() => setActiveView('hub')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
        <ElevenlabsPage />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Creative</h1>
          <p className="text-muted-foreground">
            Ferramentas criativas para geração de conteúdo e campanhas
          </p>
        </div>
      </div>

      {/* Main Form */}
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Palette className="w-5 h-5" />
            <span>Criar Ad</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Form Fields */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* URL do Post */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="post-url">URL do Post</Label>
              <div className="relative">
                <Link className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="post-url"
                  type="url"
                  value={formData.postUrl}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      postUrl: e.target.value,
                    }))
                  }
                  placeholder="https://exemplo.com/post"
                  className="pl-10"
                />
              </div>
            </div>

            {/* Idioma */}
            <div className="space-y-2">
              <Label htmlFor="language">Idioma</Label>
              <Select
                value={formData.language}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, language: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o idioma" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="portugues">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">🇧🇷</span>
                      <span>Português</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="ingles">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">🇺🇸</span>
                      <span>Inglês</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="espanhol">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">🇪🇸</span>
                      <span>Espanhol</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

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
                        <div className="flex items-center space-x-2">
                          <Volume2 className="w-4 h-4" />
                          <span>{voice.label}</span>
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
            <div className="space-y-2 md:col-span-2">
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
                  <SelectItem value="eleven-multilingual-v2">
                    <div className="flex items-center space-x-2">
                      <Globe className="w-4 h-4" />
                      <span>Eleven Multilingual v2</span>
                      <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                        Recomendado
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="eleven-turbo-v2-5">
                    <div className="flex items-center space-x-2">
                      <Globe className="w-4 h-4" />
                      <span>Eleven Turbo v2.5</span>
                      <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                        Rápido
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="eleven-turbo-v2">
                    <div className="flex items-center space-x-2">
                      <Globe className="w-4 h-4" />
                      <span>Eleven Turbo v2</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="eleven-multilingual-v1">
                    <div className="flex items-center space-x-2">
                      <Globe className="w-4 h-4" />
                      <span>Eleven Multilingual v1</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="eleven-english-v1">
                    <div className="flex items-center space-x-2">
                      <Globe className="w-4 h-4" />
                      <span>Eleven English v1</span>
                      <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
                        Inglês apenas
                      </span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-6 border-t">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* Gerar Textos */}
              <Button
                onClick={() => setActiveView('gerar-textos')}
                className="h-16 bg-green-600 hover:bg-green-700 text-white flex flex-col items-center justify-center space-y-1 transition-all duration-200 hover:scale-105"
              >
                <FileText className="w-6 h-6" />
                <span className="text-sm font-medium">Gerar Textos</span>
              </Button>

              {/* Gerar Criativo */}
              <Button
                onClick={() => handleAction('gerar-criativo')}
                className="h-16 bg-yellow-600 hover:bg-yellow-700 text-white flex flex-col items-center justify-center space-y-1 transition-all duration-200 hover:scale-105"
              >
                <Wand2 className="w-6 h-6" />
                <span className="text-sm font-medium">Gerar Criativo</span>
              </Button>

              {/* Criar Vídeo */}
              <Button
                onClick={() => handleAction('criar-video')}
                className="h-16 bg-purple-600 hover:bg-purple-700 text-white flex flex-col items-center justify-center space-y-1 transition-all duration-200 hover:scale-105"
              >
                <Video className="w-6 h-6" />
                <span className="text-sm font-medium">Criar Vídeo</span>
              </Button>

              {/* Criar Campanha */}
              <Button
                onClick={() => handleAction('criar-campanha')}
                className="h-16 bg-blue-700 hover:bg-blue-800 text-white flex flex-col items-center justify-center space-y-1 transition-all duration-200 hover:scale-105"
              >
                <Target className="w-6 h-6" />
                <span className="text-sm font-medium">Criar Campanha</span>
              </Button>

              {/* Encurtador */}
              <Button
                onClick={() => setActiveView('encurtador')}
                className="h-16 bg-orange-600 hover:bg-orange-700 text-white flex flex-col items-center justify-center space-y-1 transition-all duration-200 hover:scale-105"
              >
                <Link className="w-6 h-6" />
                <span className="text-sm font-medium">Encurtador</span>
              </Button>

              {/* Elevenlabs */}
              <Button
                onClick={() => setActiveView('elevenlabs')}
                className="h-16 bg-indigo-600 hover:bg-indigo-700 text-white flex flex-col items-center justify-center space-y-1 transition-all duration-200 hover:scale-105"
              >
                <Mic className="w-6 h-6" />
                <span className="text-sm font-medium">Elevenlabs</span>
              </Button>
            </div>
          </div>

          {/* Info Section */}
          <div className="pt-4 border-t bg-muted/30 rounded-lg p-4">
            <h4 className="font-medium mb-2 flex items-center space-x-2">
              <Palette className="w-4 h-4" />
              <span>Como funciona</span>
            </h4>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 text-sm text-muted-foreground">
              <div>
                <strong className="text-green-600">Gerar Textos:</strong>{' '}
                Analisa o conteúdo do post e gera textos criativos para anúncios
              </div>
              <div>
                <strong className="text-yellow-600">Gerar Criativo:</strong>{' '}
                Cria elementos visuais e designs baseados no conteúdo
              </div>
              <div>
                <strong className="text-purple-600">Criar Vídeo:</strong> Produz
                vídeos promocionais usando IA e a voz selecionada
              </div>
              <div>
                <strong className="text-blue-700">Criar Campanha:</strong>{' '}
                Configura uma campanha completa com todos os elementos
              </div>
              <div>
                <strong className="text-orange-600">Encurtador:</strong>{' '}
                Encurte URLs longas e acompanhe estatísticas de cliques
              </div>
              <div>
                <strong className="text-indigo-600">Elevenlabs:</strong>{' '}
                Geração de voz com IA e tradução automática para múltiplos
                idiomas
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
