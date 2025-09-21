'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Calendar,
  Globe,
  FileText,
  AlertTriangle,
  CheckSquare,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';

interface ComplianceIssue {
  id: string;
  title: string;
  projectUrl: string;
  projectName: string;
  targetUrl: string;
  createdAt: string;
  reference: string;
  description: string;
  severity: 'simple' | 'medium' | 'critical';
  status: 'completed' | 'open' | 'urgent';
}

export default function CompliancePage() {
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  const [projectSearchTerm, setProjectSearchTerm] = useState('');
  const [isProjectFilterOpen, setIsProjectFilterOpen] = useState(false);

  const [selectedIssue, setSelectedIssue] = useState<ComplianceIssue | null>(
    null
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [sortColumn, setSortColumn] =
    useState<keyof ComplianceIssue>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const [issues, setIssues] = useState<ComplianceIssue[]>([]);
  const [filteredIssues, setFilteredIssues] = useState<ComplianceIssue[]>([]);

  // Mock data for compliance issues
  const mockIssues: ComplianceIssue[] = [
    {
      id: '1',
      title: 'Broken Link on Homepage',
      projectUrl: 'https://blog.empresa.com',
      projectName: 'Blog Corporativo',
      targetUrl: 'https://blog.empresa.com/about',
      createdAt: '2024-12-10',
      reference: 'REF-001',
      description: 'The "About Us" link on the homepage returns a 404 error.',
      severity: 'medium',
      status: 'open',
    },
    {
      id: '2',
      title: 'Missing Alt Text on Images',
      projectUrl: 'https://loja.empresa.com',
      projectName: 'E-commerce Principal',
      targetUrl: 'https://loja.empresa.com/products',
      createdAt: '2024-12-08',
      reference: 'REF-002',
      description:
        'Multiple product images are missing alt text, causing accessibility issues.',
      severity: 'simple',
      status: 'completed',
    },
    {
      id: '3',
      title: 'SSL Certificate Expiring',
      projectUrl: 'https://empresa.com',
      projectName: 'Site Institucional',
      targetUrl: 'https://empresa.com',
      createdAt: '2024-12-14',
      reference: 'REF-003',
      description:
        'The SSL certificate will expire in 5 days. Immediate renewal required.',
      severity: 'critical',
      status: 'urgent',
    },
    {
      id: '4',
      title: 'GDPR Compliance Issue',
      projectUrl: 'https://produto.empresa.com',
      projectName: 'Landing Page Produto',
      targetUrl: 'https://produto.empresa.com/signup',
      createdAt: '2024-12-05',
      reference: 'REF-004',
      description:
        'The signup form is collecting personal data without explicit consent.',
      severity: 'critical',
      status: 'open',
    },
    {
      id: '5',
      title: 'Slow Loading Time',
      projectUrl: 'https://noticias.empresa.com',
      projectName: 'Blog de Notícias',
      targetUrl: 'https://noticias.empresa.com/featured',
      createdAt: '2024-12-12',
      reference: 'REF-005',
      description:
        'The featured articles page takes more than 5 seconds to load.',
      severity: 'medium',
      status: 'open',
    },
    {
      id: '6',
      title: 'Duplicate Content',
      projectUrl: 'https://suporte.empresa.com',
      projectName: 'Portal de Suporte',
      targetUrl: 'https://suporte.empresa.com/faq',
      createdAt: '2024-12-07',
      reference: 'REF-006',
      description:
        'Multiple FAQ pages have identical content, potentially affecting SEO.',
      severity: 'simple',
      status: 'completed',
    },
    {
      id: '7',
      title: 'Mobile Responsiveness Issue',
      projectUrl: 'https://membros.empresa.com',
      projectName: 'Área de Membros',
      targetUrl: 'https://membros.empresa.com/dashboard',
      createdAt: '2024-12-13',
      reference: 'REF-007',
      description:
        'The dashboard is not properly responsive on mobile devices.',
      severity: 'medium',
      status: 'open',
    },
    {
      id: '8',
      title: 'Payment Gateway Error',
      projectUrl: 'https://marketplace.empresa.com',
      projectName: 'Marketplace',
      targetUrl: 'https://marketplace.empresa.com/checkout',
      createdAt: '2024-12-15',
      reference: 'REF-008',
      description: 'Users are experiencing errors during payment processing.',
      severity: 'critical',
      status: 'urgent',
    },
    {
      id: '9',
      title: 'Outdated Privacy Policy',
      projectUrl: 'https://forum.empresa.com',
      projectName: 'Fórum da Comunidade',
      targetUrl: 'https://forum.empresa.com/privacy',
      createdAt: '2024-12-09',
      reference: 'REF-009',
      description: 'The privacy policy has not been updated since 2022.',
      severity: 'medium',
      status: 'completed',
    },
    {
      id: '10',
      title: 'Broken Contact Form',
      projectUrl: 'https://viagens.empresa.com',
      projectName: 'Blog de Viagens',
      targetUrl: 'https://viagens.empresa.com/contact',
      createdAt: '2024-12-11',
      reference: 'REF-010',
      description: 'The contact form submissions are not being received.',
      severity: 'medium',
      status: 'urgent',
    },
    {
      id: '11',
      title: 'Missing Terms of Service',
      projectUrl: 'https://cursos.empresa.com',
      projectName: 'Portal de Cursos',
      targetUrl: 'https://cursos.empresa.com/terms',
      createdAt: '2024-12-06',
      reference: 'REF-011',
      description: 'The terms of service page returns a 404 error.',
      severity: 'simple',
      status: 'open',
    },
    {
      id: '12',
      title: 'Insecure Form Submission',
      projectUrl: 'https://tech.empresa.com',
      projectName: 'Blog de Tecnologia',
      targetUrl: 'https://tech.empresa.com/newsletter',
      createdAt: '2024-12-04',
      reference: 'REF-012',
      description:
        'The newsletter signup form is submitting data over HTTP instead of HTTPS.',
      severity: 'critical',
      status: 'completed',
    },
  ];

  // Get unique projects for filter
  const uniqueProjects = Array.from(
    new Set(issues.map((issue) => issue.projectName))
  )
    .map((name) => {
      const issue = issues.find((i) => i.projectName === name);
      return {
        name,
        url: issue?.projectUrl || '',
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  // Calculate metrics
  const totalIssues = issues.length;
  const completedIssues = issues.filter(
    (issue) => issue.status === 'completed'
  ).length;
  const openIssues = issues.filter((issue) => issue.status === 'open').length;
  const urgentIssues = issues.filter(
    (issue) => issue.status === 'urgent'
  ).length;

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setIssues(mockIssues);
      setFilteredIssues(mockIssues);
      setLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    let filtered = [...issues];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (issue) =>
          issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          issue.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          issue.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          issue.reference.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((issue) => issue.status === statusFilter);
    }

    // Apply project filter
    if (selectedProjects.length > 0) {
      filtered = filtered.filter((issue) =>
        selectedProjects.includes(issue.projectName)
      );
    }

    // Sort the filtered data
    const sorted = [...filtered].sort((a, b) => {
      const aValue = a[sortColumn];
      const bValue = b[sortColumn];

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      return 0;
    });

    setFilteredIssues(sorted);
  }, [
    issues,
    searchTerm,
    statusFilter,
    selectedProjects,
    sortColumn,
    sortDirection,
  ]);

  const handleSort = (column: keyof ComplianceIssue) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (column: keyof ComplianceIssue) => {
    if (sortColumn === column) {
      return sortDirection === 'asc' ? (
        <ChevronUp className="w-3 h-3" />
      ) : (
        <ChevronDown className="w-3 h-3" />
      );
    }
    return <ArrowUpDown className="w-3 h-3" />;
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'simple':
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
            Simples
          </Badge>
        );
      case 'medium':
        return (
          <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
            Mediano
          </Badge>
        );
      case 'critical':
        return (
          <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">
            Crítico
          </Badge>
        );
      default:
        return <Badge>Desconhecido</Badge>;
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'simple':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'medium':
        return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case 'critical':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
            Concluído
          </Badge>
        );
      case 'open':
        return (
          <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
            Aberto
          </Badge>
        );
      case 'urgent':
        return (
          <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">
            Urgente
          </Badge>
        );
      default:
        return <Badge>Desconhecido</Badge>;
    }
  };

  const toggleProjectSelection = (projectName: string) => {
    setSelectedProjects((prev) =>
      prev.includes(projectName)
        ? prev.filter((p) => p !== projectName)
        : [...prev, projectName]
    );
  };

  const clearFilters = () => {
    setStatusFilter('all');
    setSelectedProjects([]);
    setSearchTerm('');
    setProjectSearchTerm('');
  };

  const filteredProjects = uniqueProjects.filter((project) =>
    project.name.toLowerCase().includes(projectSearchTerm.toLowerCase())
  );

  const handleIssueClick = (issue: ComplianceIssue) => {
    setSelectedIssue(issue);
    setIsModalOpen(true);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        <div className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 bg-muted rounded-lg loading-skeleton"
            />
          ))}
        </div>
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
          <h1 className="text-3xl font-bold tracking-tight">Compliance</h1>
          <p className="text-muted-foreground">
            Monitoramento e gestão de conformidade para todos os projetos
          </p>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="hover:shadow-md transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total
                </p>
                <p className="text-2xl font-bold">{totalIssues}</p>
                <p className="text-xs text-muted-foreground">
                  Todos os problemas
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                <FileText className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Concluídos
                </p>
                <p className="text-2xl font-bold text-green-600">
                  {completedIssues}
                </p>
                <p className="text-xs text-muted-foreground">
                  Problemas resolvidos
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <CheckSquare className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Abertos
                </p>
                <p className="text-2xl font-bold text-blue-600">{openIssues}</p>
                <p className="text-xs text-muted-foreground">
                  Problemas em análise
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Urgentes
                </p>
                <p className="text-2xl font-bold text-red-600">
                  {urgentIssues}
                </p>
                <p className="text-xs text-muted-foreground">
                  Ação imediata necessária
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por título, descrição ou referência..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="flex items-center space-x-1"
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    <span>Status: </span>
                    <span className="font-medium">
                      {statusFilter === 'all'
                        ? 'Todos'
                        : statusFilter === 'completed'
                        ? 'Concluídos'
                        : statusFilter === 'open'
                        ? 'Abertos'
                        : 'Urgentes'}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setStatusFilter('all')}>
                    Todos
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setStatusFilter('completed')}
                  >
                    Concluídos
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('open')}>
                    Abertos
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('urgent')}>
                    Urgentes
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Popover
                open={isProjectFilterOpen}
                onOpenChange={setIsProjectFilterOpen}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="flex items-center space-x-1"
                  >
                    <Globe className="w-4 h-4 mr-2" />
                    <span>Projetos: </span>
                    <span className="font-medium">
                      {selectedProjects.length === 0
                        ? 'Todos'
                        : selectedProjects.length === 1
                        ? selectedProjects[0]
                        : `${selectedProjects.length} selecionados`}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0" align="start">
                  <div className="p-4 border-b">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Buscar projetos..."
                        value={projectSearchTerm}
                        onChange={(e) => setProjectSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="max-h-60 overflow-y-auto p-2">
                    {filteredProjects.length === 0 ? (
                      <div className="p-4 text-center text-muted-foreground">
                        Nenhum projeto encontrado
                      </div>
                    ) : (
                      filteredProjects.map((project) => (
                        <div
                          key={project.name}
                          className="flex items-center space-x-2 p-2 hover:bg-muted rounded"
                        >
                          <Checkbox
                            id={`project-${project.name}`}
                            checked={selectedProjects.includes(project.name)}
                            onCheckedChange={() =>
                              toggleProjectSelection(project.name)
                            }
                          />
                          <Label
                            htmlFor={`project-${project.name}`}
                            className="flex-1 cursor-pointer text-sm"
                          >
                            {project.name}
                          </Label>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-2 border-t flex justify-between">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedProjects([])}
                    >
                      Limpar
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setIsProjectFilterOpen(false)}
                    >
                      Aplicar
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>

              {(statusFilter !== 'all' ||
                selectedProjects.length > 0 ||
                searchTerm) && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="w-4 h-4 mr-1" />
                  Limpar Filtros
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Issues Table */}
      <Card>
        <CardHeader>
          <CardTitle>Casos de Compliance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('createdAt')}
                  >
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>Data</span>
                      {getSortIcon('createdAt')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('severity')}
                  >
                    <div className="flex items-center space-x-1">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Severidade</span>
                      {getSortIcon('severity')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('title')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Título</span>
                      {getSortIcon('title')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('projectName')}
                  >
                    <div className="flex items-center space-x-1">
                      <Globe className="w-4 h-4" />
                      <span>Projeto</span>
                      {getSortIcon('projectName')}
                    </div>
                  </TableHead>
                  <TableHead>URL de Destino</TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('reference')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Referência</span>
                      {getSortIcon('reference')}
                    </div>
                  </TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Status</span>
                      {getSortIcon('status')}
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredIssues.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <div className="flex flex-col items-center justify-center text-muted-foreground">
                        <FileText className="w-12 h-12 mb-2" />
                        <h3 className="text-lg font-medium">
                          Nenhum caso encontrado
                        </h3>
                        <p className="text-sm">
                          Tente ajustar os filtros ou adicione novos casos de
                          compliance.
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredIssues.map((issue) => (
                    <TableRow
                      key={issue.id}
                      className="hover:bg-muted/50 cursor-pointer"
                      onClick={() => handleIssueClick(issue)}
                    >
                      <TableCell className="whitespace-nowrap">
                        {new Date(issue.createdAt).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getSeverityIcon(issue.severity)}
                          {getSeverityBadge(issue.severity)}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {issue.title}
                      </TableCell>
                      <TableCell>
                        <a
                          href={issue.projectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center space-x-1 text-blue-600 hover:underline"
                        >
                          <span className="truncate max-w-[150px]">
                            {issue.projectName}
                          </span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </TableCell>
                      <TableCell>
                        <a
                          href={issue.targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center space-x-1 text-blue-600 hover:underline"
                        >
                          <span className="truncate max-w-[150px]">
                            {issue.targetUrl.replace(/^https?:\/\//, '')}
                          </span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </TableCell>
                      <TableCell>
                        <code className="bg-muted px-1 py-0.5 rounded text-xs">
                          {issue.reference}
                        </code>
                      </TableCell>
                      <TableCell>
                        <div
                          className="max-w-xs truncate"
                          title={issue.description}
                        >
                          {issue.description}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(issue.status)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Detail Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedIssue && (
            <>
              <DialogHeader>
                <div className="flex items-center space-x-2">
                  {getSeverityIcon(selectedIssue.severity)}
                  <DialogTitle className="text-xl">
                    {selectedIssue.title}
                  </DialogTitle>
                </div>
                <DialogDescription>
                  Referência:{' '}
                  <code className="bg-muted px-1 py-0.5 rounded text-xs">
                    {selectedIssue.reference}
                  </code>
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 py-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Projeto</h4>
                    <a
                      href={selectedIssue.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-2 text-blue-600 hover:underline"
                    >
                      <Globe className="w-4 h-4" />
                      <span>{selectedIssue.projectName}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">URL de Destino</h4>
                    <a
                      href={selectedIssue.targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-2 text-blue-600 hover:underline"
                    >
                      <Globe className="w-4 h-4" />
                      <span className="break-all">
                        {selectedIssue.targetUrl}
                      </span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Descrição</h4>
                  <p className="text-muted-foreground">
                    {selectedIssue.description}
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Data de Criação</h4>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span>
                        {new Date(selectedIssue.createdAt).toLocaleDateString(
                          'pt-BR'
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Severidade</h4>
                    <div>{getSeverityBadge(selectedIssue.severity)}</div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Status</h4>
                    <div>{getStatusBadge(selectedIssue.status)}</div>
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t">
                  <h4 className="font-medium text-sm">Ações Recomendadas</h4>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    {selectedIssue.severity === 'critical' && (
                      <>
                        <p>• Prioridade máxima - resolver imediatamente</p>
                        <p>• Notificar equipe de desenvolvimento</p>
                        <p>• Monitorar após correção para garantir resolução</p>
                      </>
                    )}
                    {selectedIssue.severity === 'medium' && (
                      <>
                        <p>• Resolver dentro de 48 horas</p>
                        <p>• Incluir na próxima sprint de desenvolvimento</p>
                        <p>• Verificar impacto em outros sistemas</p>
                      </>
                    )}
                    {selectedIssue.severity === 'simple' && (
                      <>
                        <p>• Resolver quando conveniente</p>
                        <p>• Documentar para futuras referências</p>
                        <p>• Verificar se é um problema recorrente</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                  Fechar
                </Button>
                <Button>
                  {selectedIssue.status === 'completed'
                    ? 'Reabrir Caso'
                    : 'Marcar como Resolvido'}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Summary Section */}
      <Card>
        <CardHeader>
          <CardTitle>Resumo de Compliance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <h3 className="font-medium text-sm flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span>Problemas Críticos</span>
              </h3>
              <p className="text-sm text-muted-foreground">
                {issues.filter((i) => i.severity === 'critical').length}{' '}
                problemas críticos identificados, dos quais{' '}
                {
                  issues.filter(
                    (i) => i.severity === 'critical' && i.status === 'completed'
                  ).length
                }{' '}
                foram resolvidos.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-medium text-sm flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-orange-600" />
                <span>Problemas Medianos</span>
              </h3>
              <p className="text-sm text-muted-foreground">
                {issues.filter((i) => i.severity === 'medium').length} problemas
                medianos identificados, dos quais{' '}
                {
                  issues.filter(
                    (i) => i.severity === 'medium' && i.status === 'completed'
                  ).length
                }{' '}
                foram resolvidos.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-medium text-sm flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Problemas Simples</span>
              </h3>
              <p className="text-sm text-muted-foreground">
                {issues.filter((i) => i.severity === 'simple').length} problemas
                simples identificados, dos quais{' '}
                {
                  issues.filter(
                    (i) => i.severity === 'simple' && i.status === 'completed'
                  ).length
                }{' '}
                foram resolvidos.
              </p>
            </div>
          </div>

          <Separator className="my-6" />

          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Taxa de resolução:{' '}
              <span className="font-medium text-green-600">
                {Math.round((completedIssues / totalIssues) * 100)}%
              </span>
            </div>
            <Button variant="outline">Exportar Relatório</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
