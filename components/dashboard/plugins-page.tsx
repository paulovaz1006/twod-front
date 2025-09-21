'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Search,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Puzzle,
  Download,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';

interface Plugin {
  name: string;
  latestVersion: string;
}

interface ProjectPlugin {
  name: string;
  version: string;
  isLatest: boolean;
}

interface Project {
  id: string;
  name: string;
  url: string;
  avatar?: string;
  plugins: {
    activePluginsApi: ProjectPlugin;
    adInserter: ProjectPlugin;
    appRedirectPage: ProjectPlugin;
    botoesInteligentesInternos: ProjectPlugin;
    codeSnippets: ProjectPlugin;
    continuarLendoPaginacao: ProjectPlugin;
    elementor: ProjectPlugin;
    elementorPro: ProjectPlugin;
    gTranslate: ProjectPlugin;
    headFooterCode: ProjectPlugin;
    imagify: ProjectPlugin;
  };
}

export default function PluginsPage() {
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);

  // Latest plugin versions for comparison
  const latestPluginVersions: Record<string, string> = {
    activePluginsApi: '2.5.3',
    adInserter: '3.7.1',
    appRedirectPage: '1.4.2',
    botoesInteligentesInternos: '2.1.0',
    codeSnippets: '4.2.1',
    continuarLendoPaginacao: '1.3.5',
    elementor: '3.18.2',
    elementorPro: '3.18.1',
    gTranslate: '2.9.8',
    headFooterCode: '1.6.3',
    imagify: '2.1.3',
  };

  // Mock projects data
  const mockProjects: Project[] = [
    {
      id: '1',
      name: 'Blog Corporativo',
      url: 'https://blog.empresa.com',
      avatar:
        'https://images.pexels.com/photos/265087/pexels-photo-265087.jpeg?auto=compress&cs=tinysrgb&w=100',
      plugins: {
        activePluginsApi: {
          name: 'Active Plugins API',
          version: '2.5.3',
          isLatest: true,
        },
        adInserter: { name: 'Ad Inserter', version: '3.7.1', isLatest: true },
        appRedirectPage: {
          name: 'App Redirect Page',
          version: '1.4.2',
          isLatest: true,
        },
        botoesInteligentesInternos: {
          name: 'Botões Inteligentes Internos',
          version: '2.1.0',
          isLatest: true,
        },
        codeSnippets: {
          name: 'Code Snippets',
          version: '4.2.1',
          isLatest: true,
        },
        continuarLendoPaginacao: {
          name: 'Continuar Lendo em Paginação',
          version: '1.3.5',
          isLatest: true,
        },
        elementor: { name: 'Elementor', version: '3.18.2', isLatest: true },
        elementorPro: {
          name: 'Elementor Pro',
          version: '3.18.1',
          isLatest: true,
        },
        gTranslate: { name: 'GTranslate', version: '2.9.8', isLatest: true },
        headFooterCode: {
          name: 'Head & Footer Code',
          version: '1.6.3',
          isLatest: true,
        },
        imagify: { name: 'Imagify', version: '2.1.3', isLatest: true },
      },
    },
    {
      id: '2',
      name: 'E-commerce Principal',
      url: 'https://loja.empresa.com',
      avatar:
        'https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg?auto=compress&cs=tinysrgb&w=100',
      plugins: {
        activePluginsApi: {
          name: 'Active Plugins API',
          version: '2.5.1',
          isLatest: false,
        },
        adInserter: { name: 'Ad Inserter', version: '3.7.1', isLatest: true },
        appRedirectPage: {
          name: 'App Redirect Page',
          version: '1.4.0',
          isLatest: false,
        },
        botoesInteligentesInternos: {
          name: 'Botões Inteligentes Internos',
          version: '2.1.0',
          isLatest: true,
        },
        codeSnippets: {
          name: 'Code Snippets',
          version: '4.2.1',
          isLatest: true,
        },
        continuarLendoPaginacao: {
          name: 'Continuar Lendo em Paginação',
          version: '1.3.5',
          isLatest: true,
        },
        elementor: { name: 'Elementor', version: '3.18.0', isLatest: false },
        elementorPro: {
          name: 'Elementor Pro',
          version: '3.18.1',
          isLatest: true,
        },
        gTranslate: { name: 'GTranslate', version: '2.9.8', isLatest: true },
        headFooterCode: {
          name: 'Head & Footer Code',
          version: '1.6.3',
          isLatest: true,
        },
        imagify: { name: 'Imagify', version: '2.1.3', isLatest: true },
      },
    },
    {
      id: '3',
      name: 'Site Institucional',
      url: 'https://empresa.com',
      avatar:
        'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=100',
      plugins: {
        activePluginsApi: {
          name: 'Active Plugins API',
          version: '2.5.3',
          isLatest: true,
        },
        adInserter: { name: 'Ad Inserter', version: '3.6.5', isLatest: false },
        appRedirectPage: {
          name: 'App Redirect Page',
          version: '1.4.2',
          isLatest: true,
        },
        botoesInteligentesInternos: {
          name: 'Botões Inteligentes Internos',
          version: '2.0.8',
          isLatest: false,
        },
        codeSnippets: {
          name: 'Code Snippets',
          version: '4.1.9',
          isLatest: false,
        },
        continuarLendoPaginacao: {
          name: 'Continuar Lendo em Paginação',
          version: '1.3.5',
          isLatest: true,
        },
        elementor: { name: 'Elementor', version: '3.18.2', isLatest: true },
        elementorPro: {
          name: 'Elementor Pro',
          version: '3.18.1',
          isLatest: true,
        },
        gTranslate: { name: 'GTranslate', version: '2.9.8', isLatest: true },
        headFooterCode: {
          name: 'Head & Footer Code',
          version: '1.6.3',
          isLatest: true,
        },
        imagify: { name: 'Imagify', version: '2.1.3', isLatest: true },
      },
    },
    {
      id: '4',
      name: 'Landing Page Produto',
      url: 'https://produto.empresa.com',
      avatar:
        'https://images.pexels.com/photos/5632402/pexels-photo-5632402.jpeg?auto=compress&cs=tinysrgb&w=100',
      plugins: {
        activePluginsApi: {
          name: 'Active Plugins API',
          version: '2.5.3',
          isLatest: true,
        },
        adInserter: { name: 'Ad Inserter', version: '3.7.1', isLatest: true },
        appRedirectPage: {
          name: 'App Redirect Page',
          version: '1.4.2',
          isLatest: true,
        },
        botoesInteligentesInternos: {
          name: 'Botões Inteligentes Internos',
          version: '2.1.0',
          isLatest: true,
        },
        codeSnippets: {
          name: 'Code Snippets',
          version: '4.2.1',
          isLatest: true,
        },
        continuarLendoPaginacao: {
          name: 'Continuar Lendo em Paginação',
          version: '1.3.5',
          isLatest: true,
        },
        elementor: { name: 'Elementor', version: '3.18.2', isLatest: true },
        elementorPro: {
          name: 'Elementor Pro',
          version: '3.18.1',
          isLatest: true,
        },
        gTranslate: { name: 'GTranslate', version: '2.9.8', isLatest: true },
        headFooterCode: {
          name: 'Head & Footer Code',
          version: '1.6.3',
          isLatest: true,
        },
        imagify: { name: 'Imagify', version: '2.1.3', isLatest: true },
      },
    },
    {
      id: '5',
      name: 'Blog de Notícias',
      url: 'https://noticias.empresa.com',
      avatar:
        'https://images.pexels.com/photos/518543/pexels-photo-518543.jpeg?auto=compress&cs=tinysrgb&w=100',
      plugins: {
        activePluginsApi: {
          name: 'Active Plugins API',
          version: '2.4.8',
          isLatest: false,
        },
        adInserter: { name: 'Ad Inserter', version: '3.6.9', isLatest: false },
        appRedirectPage: {
          name: 'App Redirect Page',
          version: '1.3.7',
          isLatest: false,
        },
        botoesInteligentesInternos: {
          name: 'Botões Inteligentes Internos',
          version: '2.0.5',
          isLatest: false,
        },
        codeSnippets: {
          name: 'Code Snippets',
          version: '4.1.8',
          isLatest: false,
        },
        continuarLendoPaginacao: {
          name: 'Continuar Lendo em Paginação',
          version: '1.3.2',
          isLatest: false,
        },
        elementor: { name: 'Elementor', version: '3.17.5', isLatest: false },
        elementorPro: {
          name: 'Elementor Pro',
          version: '3.17.4',
          isLatest: false,
        },
        gTranslate: { name: 'GTranslate', version: '2.9.5', isLatest: false },
        headFooterCode: {
          name: 'Head & Footer Code',
          version: '1.6.0',
          isLatest: false,
        },
        imagify: { name: 'Imagify', version: '2.0.9', isLatest: false },
      },
    },
    {
      id: '6',
      name: 'Portal de Suporte',
      url: 'https://suporte.empresa.com',
      avatar:
        'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=100',
      plugins: {
        activePluginsApi: {
          name: 'Active Plugins API',
          version: '2.5.2',
          isLatest: false,
        },
        adInserter: { name: 'Ad Inserter', version: '3.7.0', isLatest: false },
        appRedirectPage: {
          name: 'App Redirect Page',
          version: '1.4.1',
          isLatest: false,
        },
        botoesInteligentesInternos: {
          name: 'Botões Inteligentes Internos',
          version: '2.0.9',
          isLatest: false,
        },
        codeSnippets: {
          name: 'Code Snippets',
          version: '4.2.0',
          isLatest: false,
        },
        continuarLendoPaginacao: {
          name: 'Continuar Lendo em Paginação',
          version: '1.3.4',
          isLatest: false,
        },
        elementor: { name: 'Elementor', version: '3.18.1', isLatest: false },
        elementorPro: {
          name: 'Elementor Pro',
          version: '3.18.0',
          isLatest: false,
        },
        gTranslate: { name: 'GTranslate', version: '2.9.7', isLatest: false },
        headFooterCode: {
          name: 'Head & Footer Code',
          version: '1.6.2',
          isLatest: false,
        },
        imagify: { name: 'Imagify', version: '2.1.2', isLatest: false },
      },
    },
    {
      id: '7',
      name: 'Área de Membros',
      url: 'https://membros.empresa.com',
      avatar:
        'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=100',
      plugins: {
        activePluginsApi: {
          name: 'Active Plugins API',
          version: '2.5.3',
          isLatest: true,
        },
        adInserter: { name: 'Ad Inserter', version: '3.7.1', isLatest: true },
        appRedirectPage: {
          name: 'App Redirect Page',
          version: '1.4.2',
          isLatest: true,
        },
        botoesInteligentesInternos: {
          name: 'Botões Inteligentes Internos',
          version: '2.1.0',
          isLatest: true,
        },
        codeSnippets: {
          name: 'Code Snippets',
          version: '4.2.1',
          isLatest: true,
        },
        continuarLendoPaginacao: {
          name: 'Continuar Lendo em Paginação',
          version: '1.3.5',
          isLatest: true,
        },
        elementor: { name: 'Elementor', version: '3.18.2', isLatest: true },
        elementorPro: {
          name: 'Elementor Pro',
          version: '3.18.1',
          isLatest: true,
        },
        gTranslate: { name: 'GTranslate', version: '2.9.8', isLatest: true },
        headFooterCode: {
          name: 'Head & Footer Code',
          version: '1.6.3',
          isLatest: true,
        },
        imagify: { name: 'Imagify', version: '2.1.3', isLatest: true },
      },
    },
    {
      id: '8',
      name: 'Marketplace',
      url: 'https://marketplace.empresa.com',
      avatar:
        'https://images.pexels.com/photos/264507/pexels-photo-264507.jpeg?auto=compress&cs=tinysrgb&w=100',
      plugins: {
        activePluginsApi: {
          name: 'Active Plugins API',
          version: '2.5.0',
          isLatest: false,
        },
        adInserter: { name: 'Ad Inserter', version: '3.6.8', isLatest: false },
        appRedirectPage: {
          name: 'App Redirect Page',
          version: '1.4.0',
          isLatest: false,
        },
        botoesInteligentesInternos: {
          name: 'Botões Inteligentes Internos',
          version: '2.0.7',
          isLatest: false,
        },
        codeSnippets: {
          name: 'Code Snippets',
          version: '4.1.9',
          isLatest: false,
        },
        continuarLendoPaginacao: {
          name: 'Continuar Lendo em Paginação',
          version: '1.3.3',
          isLatest: false,
        },
        elementor: { name: 'Elementor', version: '3.17.8', isLatest: false },
        elementorPro: {
          name: 'Elementor Pro',
          version: '3.17.7',
          isLatest: false,
        },
        gTranslate: { name: 'GTranslate', version: '2.9.6', isLatest: false },
        headFooterCode: {
          name: 'Head & Footer Code',
          version: '1.6.1',
          isLatest: false,
        },
        imagify: { name: 'Imagify', version: '2.1.0', isLatest: false },
      },
    },
    {
      id: '9',
      name: 'Fórum da Comunidade',
      url: 'https://forum.empresa.com',
      avatar:
        'https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg?auto=compress&cs=tinysrgb&w=100',
      plugins: {
        activePluginsApi: {
          name: 'Active Plugins API',
          version: '2.5.3',
          isLatest: true,
        },
        adInserter: { name: 'Ad Inserter', version: '3.7.1', isLatest: true },
        appRedirectPage: {
          name: 'App Redirect Page',
          version: '1.4.2',
          isLatest: true,
        },
        botoesInteligentesInternos: {
          name: 'Botões Inteligentes Internos',
          version: '2.1.0',
          isLatest: true,
        },
        codeSnippets: {
          name: 'Code Snippets',
          version: '4.2.1',
          isLatest: true,
        },
        continuarLendoPaginacao: {
          name: 'Continuar Lendo em Paginação',
          version: '1.3.5',
          isLatest: true,
        },
        elementor: { name: 'Elementor', version: '3.18.2', isLatest: true },
        elementorPro: {
          name: 'Elementor Pro',
          version: '3.18.1',
          isLatest: true,
        },
        gTranslate: { name: 'GTranslate', version: '2.9.8', isLatest: true },
        headFooterCode: {
          name: 'Head & Footer Code',
          version: '1.6.3',
          isLatest: true,
        },
        imagify: { name: 'Imagify', version: '2.1.3', isLatest: true },
      },
    },
    {
      id: '10',
      name: 'Blog de Viagens',
      url: 'https://viagens.empresa.com',
      avatar:
        'https://images.pexels.com/photos/1271619/pexels-photo-1271619.jpeg?auto=compress&cs=tinysrgb&w=100',
      plugins: {
        activePluginsApi: {
          name: 'Active Plugins API',
          version: '2.5.2',
          isLatest: false,
        },
        adInserter: { name: 'Ad Inserter', version: '3.7.0', isLatest: false },
        appRedirectPage: {
          name: 'App Redirect Page',
          version: '1.4.1',
          isLatest: false,
        },
        botoesInteligentesInternos: {
          name: 'Botões Inteligentes Internos',
          version: '2.0.9',
          isLatest: false,
        },
        codeSnippets: {
          name: 'Code Snippets',
          version: '4.2.0',
          isLatest: false,
        },
        continuarLendoPaginacao: {
          name: 'Continuar Lendo em Paginação',
          version: '1.3.4',
          isLatest: false,
        },
        elementor: { name: 'Elementor', version: '3.18.1', isLatest: false },
        elementorPro: {
          name: 'Elementor Pro',
          version: '3.18.0',
          isLatest: false,
        },
        gTranslate: { name: 'GTranslate', version: '2.9.7', isLatest: false },
        headFooterCode: {
          name: 'Head & Footer Code',
          version: '1.6.2',
          isLatest: false,
        },
        imagify: { name: 'Imagify', version: '2.1.2', isLatest: false },
      },
    },
    {
      id: '11',
      name: 'Portal de Cursos',
      url: 'https://cursos.empresa.com',
      avatar:
        'https://images.pexels.com/photos/4145153/pexels-photo-4145153.jpeg?auto=compress&cs=tinysrgb&w=100',
      plugins: {
        activePluginsApi: {
          name: 'Active Plugins API',
          version: '2.5.3',
          isLatest: true,
        },
        adInserter: { name: 'Ad Inserter', version: '3.7.1', isLatest: true },
        appRedirectPage: {
          name: 'App Redirect Page',
          version: '1.4.2',
          isLatest: true,
        },
        botoesInteligentesInternos: {
          name: 'Botões Inteligentes Internos',
          version: '2.1.0',
          isLatest: true,
        },
        codeSnippets: {
          name: 'Code Snippets',
          version: '4.2.1',
          isLatest: true,
        },
        continuarLendoPaginacao: {
          name: 'Continuar Lendo em Paginação',
          version: '1.3.5',
          isLatest: true,
        },
        elementor: { name: 'Elementor', version: '3.18.2', isLatest: true },
        elementorPro: {
          name: 'Elementor Pro',
          version: '3.18.1',
          isLatest: true,
        },
        gTranslate: { name: 'GTranslate', version: '2.9.8', isLatest: true },
        headFooterCode: {
          name: 'Head & Footer Code',
          version: '1.6.3',
          isLatest: true,
        },
        imagify: { name: 'Imagify', version: '2.1.3', isLatest: true },
      },
    },
    {
      id: '12',
      name: 'Blog de Tecnologia',
      url: 'https://tech.empresa.com',
      avatar:
        'https://images.pexels.com/photos/2582937/pexels-photo-2582937.jpeg?auto=compress&cs=tinysrgb&w=100',
      plugins: {
        activePluginsApi: {
          name: 'Active Plugins API',
          version: '2.4.9',
          isLatest: false,
        },
        adInserter: { name: 'Ad Inserter', version: '3.6.7', isLatest: false },
        appRedirectPage: {
          name: 'App Redirect Page',
          version: '1.3.9',
          isLatest: false,
        },
        botoesInteligentesInternos: {
          name: 'Botões Inteligentes Internos',
          version: '2.0.6',
          isLatest: false,
        },
        codeSnippets: {
          name: 'Code Snippets',
          version: '4.1.8',
          isLatest: false,
        },
        continuarLendoPaginacao: {
          name: 'Continuar Lendo em Paginação',
          version: '1.3.2',
          isLatest: false,
        },
        elementor: { name: 'Elementor', version: '3.17.6', isLatest: false },
        elementorPro: {
          name: 'Elementor Pro',
          version: '3.17.5',
          isLatest: false,
        },
        gTranslate: { name: 'GTranslate', version: '2.9.5', isLatest: false },
        headFooterCode: {
          name: 'Head & Footer Code',
          version: '1.6.0',
          isLatest: false,
        },
        imagify: { name: 'Imagify', version: '2.0.9', isLatest: false },
      },
    },
  ];

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setProjects(mockProjects);
      setFilteredProjects(mockProjects);
      setLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    const filtered = projects.filter(
      (project) =>
        project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.url.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProjects(filtered);
    setCurrentPage(1);
  }, [projects, searchTerm]);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const handleUpdatePlugins = (projectId: string) => {
    toast.success(
      `Atualizando plugins para ${
        projects.find((p) => p.id === projectId)?.name
      }`,
      {
        description: 'Isso pode levar alguns minutos...',
      }
    );
  };

  const handleExportReport = () => {
    toast.success('Relatório de plugins exportado com sucesso!');
  };

  const handleRefreshData = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success('Dados atualizados com sucesso!');
    }, 1000);
  };

  // Pagination calculations
  const totalItems = filteredProjects.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = filteredProjects.slice(startIndex, endIndex);

  // Pagination component
  const renderPagination = () => {
    const getVisiblePages = () => {
      const delta = 2;
      const range = [];
      const rangeWithDots = [];

      for (
        let i = Math.max(2, currentPage - delta);
        i <= Math.min(totalPages - 1, currentPage + delta);
        i++
      ) {
        range.push(i);
      }

      if (currentPage - delta > 2) {
        rangeWithDots.push(1, '...');
      } else {
        rangeWithDots.push(1);
      }

      rangeWithDots.push(...range);

      if (currentPage + delta < totalPages - 1) {
        rangeWithDots.push('...', totalPages);
      } else if (totalPages > 1) {
        rangeWithDots.push(totalPages);
      }

      return rangeWithDots;
    };

    return (
      <div className="flex items-center justify-between space-x-2 py-4">
        <div className="text-sm text-muted-foreground">
          Mostrando {Math.min(startIndex + 1, totalItems)} a{' '}
          {Math.min(endIndex, totalItems)} de {totalItems} projetos
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <div className="flex items-center space-x-1">
            {getVisiblePages().map((page, index) => (
              <div key={index}>
                {page === '...' ? (
                  <span className="px-3 py-2 text-sm text-muted-foreground">
                    ...
                  </span>
                ) : (
                  <Button
                    variant={currentPage === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCurrentPage(page as number)}
                    className="min-w-[40px]"
                  >
                    {page}
                  </Button>
                )}
              </div>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        <div className="h-12 bg-muted rounded loading-skeleton" />
        <div className="h-96 bg-muted rounded loading-skeleton" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Plugins</h1>
          <p className="text-muted-foreground">
            Gerenciamento e monitoramento de plugins em todos os projetos
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={handleRefreshData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </Button>
          <Button variant="outline" onClick={handleExportReport}>
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar projetos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Plugins Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Puzzle className="w-5 h-5" />
            <span>Lista de Projetos & Plugins</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[250px]">Projeto</TableHead>
                  <TableHead className="w-[120px]">
                    Active Plugins API
                  </TableHead>
                  <TableHead className="w-[120px]">Ad Inserter</TableHead>
                  <TableHead className="w-[120px]">App Redirect Page</TableHead>
                  <TableHead className="w-[120px]">
                    Botões Inteligentes
                  </TableHead>
                  <TableHead className="w-[120px]">Code Snippets</TableHead>
                  <TableHead className="w-[120px]">Continuar Lendo</TableHead>
                  <TableHead className="w-[120px]">Elementor</TableHead>
                  <TableHead className="w-[120px]">Elementor Pro</TableHead>
                  <TableHead className="w-[120px]">GTranslate</TableHead>
                  <TableHead className="w-[120px]">
                    Head & Footer Code
                  </TableHead>
                  <TableHead className="w-[120px]">Imagify</TableHead>
                  <TableHead className="w-[100px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentData.map((project) => (
                  <TableRow key={project.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage
                            src={project.avatar}
                            alt={project.name}
                          />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {getInitials(project.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{project.name}</p>
                          <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:text-blue-800 truncate flex items-center"
                          >
                            {project.url}
                            <ExternalLink className="w-3 h-3 ml-1" />
                          </a>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="font-mono text-xs">
                          {project.plugins.activePluginsApi.version}
                        </Badge>
                        {project.plugins.activePluginsApi.isLatest ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="font-mono text-xs">
                          {project.plugins.adInserter.version}
                        </Badge>
                        {project.plugins.adInserter.isLatest ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="font-mono text-xs">
                          {project.plugins.appRedirectPage.version}
                        </Badge>
                        {project.plugins.appRedirectPage.isLatest ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="font-mono text-xs">
                          {project.plugins.botoesInteligentesInternos.version}
                        </Badge>
                        {project.plugins.botoesInteligentesInternos.isLatest ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="font-mono text-xs">
                          {project.plugins.codeSnippets.version}
                        </Badge>
                        {project.plugins.codeSnippets.isLatest ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="font-mono text-xs">
                          {project.plugins.continuarLendoPaginacao.version}
                        </Badge>
                        {project.plugins.continuarLendoPaginacao.isLatest ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="font-mono text-xs">
                          {project.plugins.elementor.version}
                        </Badge>
                        {project.plugins.elementor.isLatest ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="font-mono text-xs">
                          {project.plugins.elementorPro.version}
                        </Badge>
                        {project.plugins.elementorPro.isLatest ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="font-mono text-xs">
                          {project.plugins.gTranslate.version}
                        </Badge>
                        {project.plugins.gTranslate.isLatest ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="font-mono text-xs">
                          {project.plugins.headFooterCode.version}
                        </Badge>
                        {project.plugins.headFooterCode.isLatest ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="font-mono text-xs">
                          {project.plugins.imagify.version}
                        </Badge>
                        {project.plugins.imagify.isLatest ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUpdatePlugins(project.id)}
                        className="whitespace-nowrap"
                      >
                        <RefreshCw className="w-3 h-3 mr-1" />
                        Atualizar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {renderPagination()}
        </CardContent>
      </Card>

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Legenda</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm">Versão atualizada</span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-amber-500" />
              <span className="text-sm">Versão desatualizada</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Plugins Atualizados
                </p>
                <p className="text-2xl font-bold">
                  {projects.reduce((count, project) => {
                    const pluginCount = Object.values(project.plugins).filter(
                      (plugin) => plugin.isLatest
                    ).length;
                    return count + pluginCount;
                  }, 0)}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/20 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Plugins Desatualizados
                </p>
                <p className="text-2xl font-bold">
                  {projects.reduce((count, project) => {
                    const pluginCount = Object.values(project.plugins).filter(
                      (plugin) => !plugin.isLatest
                    ).length;
                    return count + pluginCount;
                  }, 0)}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                <Puzzle className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Total de Plugins
                </p>
                <p className="text-2xl font-bold">
                  {projects.reduce((count, project) => {
                    return count + Object.values(project.plugins).length;
                  }, 0)}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
