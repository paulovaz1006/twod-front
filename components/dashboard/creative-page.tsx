'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Palette,
  FileText,
  Wand2,
  Video,
  Target,
  Link,
  ArrowLeft,
  Mic,
} from 'lucide-react';
import { toast } from 'sonner';
import GenerateTextPage from './generate-text-page';
import EncurtadorPage from './encurtador-page';
import ElevenlabsPage from './elevenlabs-page';

type CreativeView = 'hub' | 'gerar-textos' | 'encurtador' | 'elevenlabs';

const tools = [
  {
    id: 'gerar-textos' as const,
    label: 'Gerar Textos',
    description: 'Gere textos criativos para anúncios a partir do conteúdo de posts',
    icon: FileText,
    color: 'bg-green-600 hover:bg-green-700',
    iconBg: 'bg-green-100 text-green-600',
    navigates: true,
  },
  {
    id: 'gerar-criativo' as const,
    label: 'Gerar Criativo',
    description: 'Crie elementos visuais e designs baseados no conteúdo',
    icon: Wand2,
    color: 'bg-yellow-600 hover:bg-yellow-700',
    iconBg: 'bg-yellow-100 text-yellow-600',
    navigates: false,
  },
  {
    id: 'criar-video' as const,
    label: 'Criar Vídeo',
    description: 'Produza vídeos promocionais usando IA e vozes selecionadas',
    icon: Video,
    color: 'bg-purple-600 hover:bg-purple-700',
    iconBg: 'bg-purple-100 text-purple-600',
    navigates: false,
  },
  {
    id: 'criar-campanha' as const,
    label: 'Criar Campanha',
    description: 'Configure uma campanha completa com todos os elementos',
    icon: Target,
    color: 'bg-blue-700 hover:bg-blue-800',
    iconBg: 'bg-blue-100 text-blue-700',
    navigates: false,
  },
  {
    id: 'encurtador' as const,
    label: 'Encurtador',
    description: 'Encurte URLs longas e acompanhe estatísticas de cliques',
    icon: Link,
    color: 'bg-orange-600 hover:bg-orange-700',
    iconBg: 'bg-orange-100 text-orange-600',
    navigates: true,
  },
  {
    id: 'elevenlabs' as const,
    label: 'Elevenlabs',
    description: 'Geração de voz com IA e tradução automática para múltiplos idiomas',
    icon: Mic,
    color: 'bg-indigo-600 hover:bg-indigo-700',
    iconBg: 'bg-indigo-100 text-indigo-600',
    navigates: true,
  },
];

export default function CreativePage() {
  const [activeView, setActiveView] = useState<CreativeView>('hub');

  const handleToolClick = (toolId: string) => {
    const navigableViews: CreativeView[] = ['gerar-textos', 'encurtador', 'elevenlabs'];
    if (navigableViews.includes(toolId as CreativeView)) {
      setActiveView(toolId as CreativeView);
      return;
    }

    switch (toolId) {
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
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Palette className="w-8 h-8" />
          Creative
        </h1>
        <p className="text-muted-foreground mt-1">
          Ferramentas criativas para geração de conteúdo e campanhas
        </p>
      </div>

      {/* Tool Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Card
            key={tool.id}
            className="group cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-1"
            onClick={() => handleToolClick(tool.id)}
          >
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg ${tool.iconBg}`}>
                  <tool.icon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-base">{tool.label}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {tool.description}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
