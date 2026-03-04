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
import GenerateTextPage from './generate-text-page';
import EncurtadorPage from './encurtador-page';
import ElevenlabsPage from './elevenlabs-page';
import GerarCriativoPage from './gerar-criativo-page';
import CriarVideoPage from './criar-video-page';
import CriarCampanhaPage from './criar-campanha-page';

type CreativeView =
  | 'hub'
  | 'gerar-textos'
  | 'gerar-criativo'
  | 'criar-video'
  | 'criar-campanha'
  | 'encurtador'
  | 'elevenlabs';

const tools = [
  {
    id: 'gerar-textos' as const,
    label: 'Gerar Textos',
    description:
      'Gere textos criativos para anúncios a partir do conteúdo de posts',
    icon: FileText,
    iconBg: 'bg-green-100 text-green-600',
  },
  {
    id: 'gerar-criativo' as const,
    label: 'Gerar Criativo',
    description: 'Crie elementos visuais e designs baseados no conteúdo',
    icon: Wand2,
    iconBg: 'bg-yellow-100 text-yellow-600',
  },
  {
    id: 'criar-video' as const,
    label: 'Criar Vídeo',
    description: 'Produza vídeos promocionais usando IA e vozes selecionadas',
    icon: Video,
    iconBg: 'bg-purple-100 text-purple-600',
  },
  {
    id: 'criar-campanha' as const,
    label: 'Criar Campanha',
    description: 'Configure uma campanha completa com todos os elementos',
    icon: Target,
    iconBg: 'bg-blue-100 text-blue-700',
  },
  {
    id: 'encurtador' as const,
    label: 'Encurtador',
    description: 'Encurte URLs longas e acompanhe estatísticas de cliques',
    icon: Link,
    iconBg: 'bg-orange-100 text-orange-600',
  },
  {
    id: 'elevenlabs' as const,
    label: 'Elevenlabs',
    description:
      'Geração de voz com IA e tradução automática para múltiplos idiomas',
    icon: Mic,
    iconBg: 'bg-indigo-100 text-indigo-600',
  },
];

const viewComponents: Record<Exclude<CreativeView, 'hub'>, React.ComponentType> = {
  'gerar-textos': GenerateTextPage,
  'gerar-criativo': GerarCriativoPage,
  'criar-video': CriarVideoPage,
  'criar-campanha': CriarCampanhaPage,
  encurtador: EncurtadorPage,
  elevenlabs: ElevenlabsPage,
};

export default function CreativePage() {
  const [activeView, setActiveView] = useState<CreativeView>('hub');

  if (activeView !== 'hub') {
    const ViewComponent = viewComponents[activeView];
    return (
      <div className="space-y-6 fade-in">
        <Button variant="ghost" size="sm" onClick={() => setActiveView('hub')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
        <ViewComponent />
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
            onClick={() => setActiveView(tool.id)}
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
