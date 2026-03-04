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
  Video,
  Play,
  Volume2,
  Clock,
  Film,
  Download,
  RefreshCw,
  Link as LinkIcon,
  Globe,
} from 'lucide-react';
import { toast } from 'sonner';

interface VideoFormData {
  postUrl: string;
  voice: string;
  model: string;
  duration: string;
  orientation: string;
  script: string;
}

interface GeneratedVideo {
  id: string;
  duration: string;
  orientation: string;
  voice: string;
  status: 'processing' | 'done';
  createdAt: string;
}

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
];

const durationOptions = [
  { value: '15', label: '15 segundos' },
  { value: '30', label: '30 segundos' },
  { value: '60', label: '60 segundos' },
  { value: '90', label: '90 segundos' },
];

const orientationOptions = [
  { value: 'landscape', label: 'Paisagem (16:9)' },
  { value: 'portrait', label: 'Retrato (9:16)' },
  { value: 'square', label: 'Quadrado (1:1)' },
];

export default function CriarVideoPage() {
  const [formData, setFormData] = useState<VideoFormData>({
    postUrl: '',
    voice: '',
    model: '',
    duration: '',
    orientation: '',
    script: '',
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videos, setVideos] = useState<GeneratedVideo[]>([]);

  const handlePlayVoice = () => {
    if (!formData.voice) {
      toast.error('Selecione uma voz primeiro');
      return;
    }

    setIsPlaying(true);
    const selectedVoice = voiceOptions.find((v) => v.value === formData.voice);
    toast.info(`Reproduzindo voz: ${selectedVoice?.label}`);

    setTimeout(() => {
      setIsPlaying(false);
      toast.success('Reprodução concluída');
    }, 3000);
  };

  const handleGenerate = async () => {
    if (!formData.postUrl.trim()) {
      toast.error('Preencha a URL do post');
      return;
    }
    if (!formData.voice) {
      toast.error('Selecione uma voz');
      return;
    }
    if (!formData.duration) {
      toast.error('Selecione a duração');
      return;
    }
    if (!formData.orientation) {
      toast.error('Selecione a orientação');
      return;
    }

    setIsProcessing(true);

    const newVideo: GeneratedVideo = {
      id: Date.now().toString(),
      duration:
        durationOptions.find((d) => d.value === formData.duration)?.label ||
        formData.duration,
      orientation:
        orientationOptions.find((o) => o.value === formData.orientation)
          ?.label || formData.orientation,
      voice:
        voiceOptions.find((v) => v.value === formData.voice)?.label ||
        formData.voice,
      status: 'processing',
      createdAt: new Date().toISOString(),
    };

    setVideos((prev) => [newVideo, ...prev]);

    toast.success('Criando vídeo...', {
      description: 'Processando conteúdo e gerando vídeo com IA',
    });

    await new Promise((resolve) => setTimeout(resolve, 4000));

    setVideos((prev) =>
      prev.map((v) =>
        v.id === newVideo.id ? { ...v, status: 'done' as const } : v
      )
    );

    setIsProcessing(false);
    toast.success('Vídeo criado com sucesso!');
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Criar Vídeo</h1>
        <p className="text-muted-foreground">
          Produza vídeos promocionais usando IA e vozes selecionadas
        </p>
      </div>

      {/* Form */}
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Video className="w-5 h-5" />
            <span>Configurar Vídeo</span>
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
                  disabled={isProcessing}
                />
              </div>
            </div>

            {/* Voz */}
            <div className="space-y-2">
              <Label>Voz</Label>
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
            <div className="space-y-2">
              <Label>Modelo de IA</Label>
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
                </SelectContent>
              </Select>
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
                        <Clock className="w-4 h-4" />
                        <span>{opt.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Orientação */}
            <div className="space-y-2">
              <Label>Orientação</Label>
              <Select
                value={formData.orientation}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, orientation: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a orientação" />
                </SelectTrigger>
                <SelectContent>
                  {orientationOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <div className="flex items-center space-x-2">
                        <Film className="w-4 h-4" />
                        <span>{opt.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Roteiro personalizado */}
            <div className="space-y-2 md:col-span-2">
              <Label>Roteiro Personalizado (opcional)</Label>
              <Textarea
                value={formData.script}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, script: e.target.value }))
                }
                placeholder="Descreva um roteiro ou instruções adicionais para o vídeo..."
                rows={3}
                className="resize-none"
                disabled={isProcessing}
              />
            </div>
          </div>

          <div className="flex justify-center">
            <Button
              onClick={handleGenerate}
              disabled={isProcessing}
              className="min-w-[200px]"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Processando...
                </>
              ) : (
                <>
                  <Video className="w-4 h-4 mr-2" />
                  Criar Vídeo
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Generated Videos */}
      {videos.length > 0 && (
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Film className="w-5 h-5" />
              <span>Vídeos Gerados</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {videos.map((video) => (
                <div
                  key={video.id}
                  className="border rounded-lg p-4 space-y-3"
                >
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                    {video.status === 'processing' ? (
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <RefreshCw className="w-8 h-8 animate-spin" />
                        <span className="text-sm">Processando...</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <Play className="w-8 h-8" />
                        <span className="text-sm">Preview do Vídeo</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">
                        {video.duration} - {video.orientation}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Voz: {video.voice}
                      </p>
                    </div>
                    {video.status === 'done' && (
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
