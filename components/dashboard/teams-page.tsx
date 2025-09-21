'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  Search,
  Users,
  DollarSign,
  Euro,
  TrendingUp,
  TrendingDown,
  Crown,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import TeamDetails from './team-details';
import { DateRange } from 'react-day-picker';

interface TeamMember {
  id: string;
  name: string;
  avatar?: string;
  role: string;
  email: string;
}

interface Team {
  id: string;
  name: string;
  manager: {
    id: string;
    name: string;
    avatar?: string;
    position: string;
    email: string;
    phone: string;
    location: string;
  };
  members: TeamMember[];
  description: string;
  department: string;
  performance: number;
}

interface TeamsPageProps {
  initialSelectedTeamId?: string;
}

export default function TeamsPage({ initialSelectedTeamId }: TeamsPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(
    initialSelectedTeamId || null
  );
  const [currencyRates, setCurrencyRates] = useState({
    usd: { rate: 5.42, change: 0.12, trend: 'up' },
    eur: { rate: 5.89, change: -0.08, trend: 'down' },
  });

  // Mock teams data
  const [teams] = useState<Team[]>([
    {
      id: '1',
      name: 'Marketing Digital',
      manager: {
        id: 'm1',
        name: 'Ana Silva',
        position: 'Gerente de Marketing',
        email: 'ana.silva@empresa.com',
        phone: '+55 11 99999-0001',
        location: 'São Paulo, SP',
      },
      members: [
        {
          id: '1',
          name: 'Carlos Santos',
          role: 'Designer',
          email: 'carlos@empresa.com',
        },
        {
          id: '2',
          name: 'Maria Oliveira',
          role: 'Copywriter',
          email: 'maria@empresa.com',
        },
        {
          id: '3',
          name: 'João Costa',
          role: 'Social Media',
          email: 'joao@empresa.com',
        },
        {
          id: '4',
          name: 'Lucia Ferreira',
          role: 'Analista',
          email: 'lucia@empresa.com',
        },
      ],
      description:
        'Equipe responsável por estratégias de marketing digital e campanhas online.',
      department: 'Marketing',
      performance: 92,
    },
    {
      id: '2',
      name: 'Desenvolvimento',
      manager: {
        id: 'm2',
        name: 'Pedro Almeida',
        position: 'Tech Lead',
        email: 'pedro.almeida@empresa.com',
        phone: '+55 11 99999-0002',
        location: 'São Paulo, SP',
      },
      members: [
        {
          id: '5',
          name: 'Rafael Lima',
          role: 'Frontend Dev',
          email: 'rafael@empresa.com',
        },
        {
          id: '6',
          name: 'Fernanda Rocha',
          role: 'Backend Dev',
          email: 'fernanda@empresa.com',
        },
        {
          id: '7',
          name: 'Bruno Martins',
          role: 'DevOps',
          email: 'bruno@empresa.com',
        },
        {
          id: '8',
          name: 'Camila Souza',
          role: 'QA Engineer',
          email: 'camila@empresa.com',
        },
        {
          id: '9',
          name: 'Diego Pereira',
          role: 'Mobile Dev',
          email: 'diego@empresa.com',
        },
      ],
      description:
        'Time de desenvolvimento responsável por criar e manter nossas plataformas.',
      department: 'Tecnologia',
      performance: 88,
    },
    {
      id: '3',
      name: 'Vendas',
      manager: {
        id: 'm3',
        name: 'Juliana Mendes',
        position: 'Gerente de Vendas',
        email: 'juliana.mendes@empresa.com',
        phone: '+55 11 99999-0003',
        location: 'Rio de Janeiro, RJ',
      },
      members: [
        {
          id: '10',
          name: 'Roberto Silva',
          role: 'Vendedor Sr.',
          email: 'roberto@empresa.com',
        },
        {
          id: '11',
          name: 'Patricia Gomes',
          role: 'Vendedora Jr.',
          email: 'patricia@empresa.com',
        },
        {
          id: '12',
          name: 'Marcos Ribeiro',
          role: 'SDR',
          email: 'marcos@empresa.com',
        },
      ],
      description:
        'Equipe comercial focada em prospecção e fechamento de novos negócios.',
      department: 'Comercial',
      performance: 95,
    },
    {
      id: '4',
      name: 'Suporte',
      manager: {
        id: 'm4',
        name: 'Carla Rodrigues',
        position: 'Supervisora de Suporte',
        email: 'carla.rodrigues@empresa.com',
        phone: '+55 11 99999-0004',
        location: 'Belo Horizonte, MG',
      },
      members: [
        {
          id: '13',
          name: 'André Barbosa',
          role: 'Suporte N2',
          email: 'andre@empresa.com',
        },
        {
          id: '14',
          name: 'Isabela Cruz',
          role: 'Suporte N1',
          email: 'isabela@empresa.com',
        },
        {
          id: '15',
          name: 'Thiago Nunes',
          role: 'Suporte N3',
          email: 'thiago@empresa.com',
        },
        {
          id: '16',
          name: 'Vanessa Lopes',
          role: 'Suporte N1',
          email: 'vanessa@empresa.com',
        },
      ],
      description:
        'Time dedicado ao atendimento e suporte técnico aos nossos clientes.',
      department: 'Atendimento',
      performance: 90,
    },
    {
      id: '5',
      name: 'Design',
      manager: {
        id: 'm5',
        name: 'Leonardo Campos',
        position: 'Design Lead',
        email: 'leonardo.campos@empresa.com',
        phone: '+55 11 99999-0005',
        location: 'São Paulo, SP',
      },
      members: [
        {
          id: '17',
          name: 'Gabriela Moura',
          role: 'UI Designer',
          email: 'gabriela@empresa.com',
        },
        {
          id: '18',
          name: 'Felipe Cardoso',
          role: 'UX Designer',
          email: 'felipe@empresa.com',
        },
        {
          id: '19',
          name: 'Natalia Freitas',
          role: 'Motion Designer',
          email: 'natalia@empresa.com',
        },
      ],
      description:
        'Equipe criativa responsável pela experiência visual e interface dos produtos.',
      department: 'Design',
      performance: 87,
    },
    {
      id: '6',
      name: 'Recursos Humanos',
      manager: {
        id: 'm6',
        name: 'Beatriz Santos',
        position: 'Gerente de RH',
        email: 'beatriz.santos@empresa.com',
        phone: '+55 11 99999-0006',
        location: 'São Paulo, SP',
      },
      members: [
        {
          id: '20',
          name: 'Ricardo Teixeira',
          role: 'Analista de RH',
          email: 'ricardo@empresa.com',
        },
        {
          id: '21',
          name: 'Amanda Silva',
          role: 'Recrutadora',
          email: 'amanda@empresa.com',
        },
      ],
      description:
        'Time responsável pela gestão de pessoas e desenvolvimento organizacional.',
      department: 'RH',
      performance: 93,
    },
  ]);

  const filteredTeams = teams.filter(
    (team) =>
      team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      team.manager.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      team.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setLoading(false);
    }, 1000);

    // Simulate currency rate updates
    const interval = setInterval(() => {
      setCurrencyRates((prev) => ({
        usd: {
          rate: prev.usd.rate + (Math.random() - 0.5) * 0.1,
          change: (Math.random() - 0.5) * 0.2,
          trend: Math.random() > 0.5 ? 'up' : 'down',
        },
        eur: {
          rate: prev.eur.rate + (Math.random() - 0.5) * 0.1,
          change: (Math.random() - 0.5) * 0.2,
          trend: Math.random() > 0.5 ? 'up' : 'down',
        },
      }));
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const getPerformanceColor = (performance: number) => {
    if (performance >= 90) return 'text-green-600 bg-green-100';
    if (performance >= 80) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const handleTeamClick = (teamId: string) => {
    setSelectedTeamId(teamId);
  };

  const handleBackToTeams = () => {
    setSelectedTeamId(null);
  };

  // If a team is selected, show team details
  if (selectedTeamId) {
    return <TeamDetails teamId={selectedTeamId} onBack={handleBackToTeams} />;
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        <div className="h-12 bg-muted rounded loading-skeleton" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-80 bg-muted rounded-lg loading-skeleton"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink
              href="#"
              className="hover:text-primary transition-colors"
            >
              Network
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Teams</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Teams</h1>
          <p className="text-muted-foreground">
            Gerencie suas equipes e colaboradores
          </p>
        </div>
      </div>

      {/* Search and Currency Info */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar equipes, gestores ou departamentos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 transition-all duration-200 focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Currency Rates */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 px-3 py-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
            <DollarSign className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium">USD</span>
            <span className="text-sm">
              R$ {currencyRates.usd.rate.toFixed(2)}
            </span>
            <div
              className={`flex items-center space-x-1 ${
                currencyRates.usd.trend === 'up'
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}
            >
              {currencyRates.usd.trend === 'up' ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              <span className="text-xs">
                {currencyRates.usd.change > 0 ? '+' : ''}
                {currencyRates.usd.change.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2 px-3 py-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
            <Euro className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium">EUR</span>
            <span className="text-sm">
              R$ {currencyRates.eur.rate.toFixed(2)}
            </span>
            <div
              className={`flex items-center space-x-1 ${
                currencyRates.eur.trend === 'up'
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}
            >
              {currencyRates.eur.trend === 'up' ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              <span className="text-xs">
                {currencyRates.eur.change > 0 ? '+' : ''}
                {currencyRates.eur.change.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Teams Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredTeams.map((team, index) => (
          <Card
            key={team.id}
            className="group hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer border-0 shadow-md hover:shadow-primary/10"
            style={{
              animationDelay: `${index * 100}ms`,
              animation: 'fadeIn 0.6s ease-out forwards',
            }}
            onClick={() => handleTeamClick(team.id)}
          >
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg group-hover:text-primary transition-colors">
                    {team.name}
                  </CardTitle>
                  <Badge variant="outline" className="mt-2">
                    {team.department}
                  </Badge>
                </div>
                <div
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getPerformanceColor(
                    team.performance
                  )}`}
                >
                  {team.performance}%
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Manager Info */}
              <div className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg group-hover:bg-muted/50 transition-colors">
                <div className="relative">
                  <Avatar className="h-12 w-12 ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all">
                    <AvatarImage
                      src={team.manager.avatar}
                      alt={team.manager.name}
                    />
                    <AvatarFallback className="bg-primary text-primary-foreground font-medium">
                      {getInitials(team.manager.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
                    <Crown className="h-2.5 w-2.5 text-white" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {team.manager.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {team.manager.position}
                  </p>
                  <div className="flex items-center space-x-2 mt-1">
                    <Mail className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground truncate">
                      {team.manager.email}
                    </span>
                  </div>
                </div>
              </div>

              {/* Team Description */}
              <p className="text-sm text-muted-foreground line-clamp-2">
                {team.description}
              </p>

              {/* Team Members */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium flex items-center space-x-1">
                    <Users className="h-4 w-4" />
                    <span>Membros ({team.members.length})</span>
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {team.members.slice(0, 8).map((member, memberIndex) => (
                    <div
                      key={member.id}
                      className="group/member relative"
                      style={{
                        animationDelay: `${index * 100 + memberIndex * 50}ms`,
                        animation: 'fadeIn 0.4s ease-out forwards',
                      }}
                    >
                      <Avatar className="h-8 w-8 hover:scale-110 transition-transform cursor-pointer ring-2 ring-background hover:ring-primary/50">
                        <AvatarImage src={member.avatar} alt={member.name} />
                        <AvatarFallback className="text-xs bg-gradient-to-br from-primary/20 to-primary/40">
                          {getInitials(member.name)}
                        </AvatarFallback>
                      </Avatar>

                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover/member:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                        <div className="font-medium">{member.name}</div>
                        <div className="text-gray-300">{member.role}</div>
                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-black"></div>
                      </div>
                    </div>
                  ))}

                  {team.members.length > 8 && (
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer">
                      +{team.members.length - 8}
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Info */}
              <div className="flex items-center justify-between pt-2 border-t border-muted/50">
                <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  <span>{team.manager.location}</span>
                </div>
                <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                  <Phone className="h-3 w-3" />
                  <span>{team.manager.phone}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredTeams.length === 0 && (
        <div className="flex items-center justify-center h-64 border-2 border-dashed border-muted-foreground/25 rounded-lg">
          <div className="text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              Nenhuma equipe encontrada
            </h3>
            <p className="text-sm text-muted-foreground">
              Tente ajustar os filtros de busca ou verifique se há equipes
              cadastradas.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
