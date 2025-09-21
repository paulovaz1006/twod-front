'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Search,
  Filter,
  MoreHorizontal,
  UserPlus,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  Eye,
  Edit,
  Trash,
  UserCheck,
  UserX,
  Download,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import TeamDetails from './team-details';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: 'active' | 'inactive' | 'pending';
  avatar?: string;
  phone: string;
  location: string;
  joinDate: string;
  lastLogin: string;
  projects: number;
  performance: number;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'list' | 'team-details'>(
    'list'
  );

  // Mock users data
  const mockUsers: User[] = [
    {
      id: '1',
      name: 'Ana Silva',
      email: 'ana.silva@empresa.com',
      role: 'Gerente de Marketing',
      department: 'Marketing',
      status: 'active',
      phone: '+55 11 99999-0001',
      location: 'São Paulo, SP',
      joinDate: '2023-01-15',
      lastLogin: '2024-12-15T10:30:00',
      projects: 12,
      performance: 95,
    },
    {
      id: '2',
      name: 'Pedro Almeida',
      email: 'pedro.almeida@empresa.com',
      role: 'Tech Lead',
      department: 'Tecnologia',
      status: 'active',
      phone: '+55 11 99999-0002',
      location: 'São Paulo, SP',
      joinDate: '2022-08-20',
      lastLogin: '2024-12-15T09:15:00',
      projects: 8,
      performance: 92,
    },
    {
      id: '3',
      name: 'Juliana Mendes',
      email: 'juliana.mendes@empresa.com',
      role: 'Gerente de Vendas',
      department: 'Comercial',
      status: 'active',
      phone: '+55 11 99999-0003',
      location: 'Rio de Janeiro, RJ',
      joinDate: '2023-03-10',
      lastLogin: '2024-12-14T16:45:00',
      projects: 15,
      performance: 98,
    },
    {
      id: '4',
      name: 'Carlos Santos',
      email: 'carlos.santos@empresa.com',
      role: 'Designer',
      department: 'Marketing',
      status: 'active',
      phone: '+55 11 99999-0004',
      location: 'São Paulo, SP',
      joinDate: '2023-06-05',
      lastLogin: '2024-12-15T08:20:00',
      projects: 6,
      performance: 88,
    },
    {
      id: '5',
      name: 'Maria Oliveira',
      email: 'maria.oliveira@empresa.com',
      role: 'Copywriter',
      department: 'Marketing',
      status: 'inactive',
      phone: '+55 11 99999-0005',
      location: 'Belo Horizonte, MG',
      joinDate: '2023-02-28',
      lastLogin: '2024-12-10T14:30:00',
      projects: 4,
      performance: 85,
    },
    {
      id: '6',
      name: 'Rafael Lima',
      email: 'rafael.lima@empresa.com',
      role: 'Frontend Developer',
      department: 'Tecnologia',
      status: 'active',
      phone: '+55 11 99999-0006',
      location: 'São Paulo, SP',
      joinDate: '2023-04-12',
      lastLogin: '2024-12-15T11:00:00',
      projects: 10,
      performance: 90,
    },
    {
      id: '7',
      name: 'Fernanda Rocha',
      email: 'fernanda.rocha@empresa.com',
      role: 'Backend Developer',
      department: 'Tecnologia',
      status: 'pending',
      phone: '+55 11 99999-0007',
      location: 'Porto Alegre, RS',
      joinDate: '2024-12-01',
      lastLogin: '2024-12-15T07:45:00',
      projects: 2,
      performance: 75,
    },
    {
      id: '8',
      name: 'Bruno Martins',
      email: 'bruno.martins@empresa.com',
      role: 'DevOps Engineer',
      department: 'Tecnologia',
      status: 'active',
      phone: '+55 11 99999-0008',
      location: 'São Paulo, SP',
      joinDate: '2022-11-18',
      lastLogin: '2024-12-15T12:15:00',
      projects: 7,
      performance: 94,
    },
    {
      id: '9',
      name: 'Carla Rodrigues',
      email: 'carla.rodrigues@empresa.com',
      role: 'Supervisora de Suporte',
      department: 'Atendimento',
      status: 'active',
      phone: '+55 11 99999-0009',
      location: 'Belo Horizonte, MG',
      joinDate: '2023-05-22',
      lastLogin: '2024-12-14T18:30:00',
      projects: 9,
      performance: 91,
    },
    {
      id: '10',
      name: 'Leonardo Campos',
      email: 'leonardo.campos@empresa.com',
      role: 'Design Lead',
      department: 'Design',
      status: 'active',
      phone: '+55 11 99999-0010',
      location: 'São Paulo, SP',
      joinDate: '2022-09-14',
      lastLogin: '2024-12-15T13:45:00',
      projects: 11,
      performance: 96,
    },
    {
      id: '11',
      name: 'Beatriz Santos',
      email: 'beatriz.santos@empresa.com',
      role: 'Gerente de RH',
      department: 'RH',
      status: 'active',
      phone: '+55 11 99999-0011',
      location: 'São Paulo, SP',
      joinDate: '2022-07-08',
      lastLogin: '2024-12-15T09:30:00',
      projects: 5,
      performance: 93,
    },
    {
      id: '12',
      name: 'Roberto Silva',
      email: 'roberto.silva@empresa.com',
      role: 'Vendedor Senior',
      department: 'Comercial',
      status: 'inactive',
      phone: '+55 11 99999-0012',
      location: 'Rio de Janeiro, RJ',
      joinDate: '2023-01-30',
      lastLogin: '2024-12-08T15:20:00',
      projects: 8,
      performance: 82,
    },
  ];

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setUsers(mockUsers);
      setFilteredUsers(mockUsers);
      setLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    let filtered = users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesRole =
        roleFilter === 'all' ||
        user.role.toLowerCase().includes(roleFilter.toLowerCase());
      const matchesStatus =
        statusFilter === 'all' || user.status === statusFilter;
      const matchesDepartment =
        departmentFilter === 'all' || user.department === departmentFilter;

      return matchesSearch && matchesRole && matchesStatus && matchesDepartment;
    });

    setFilteredUsers(filtered);
  }, [users, searchTerm, roleFilter, statusFilter, departmentFilter]);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'inactive':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Ativo';
      case 'inactive':
        return 'Inativo';
      case 'pending':
        return 'Pendente';
      default:
        return 'Desconhecido';
    }
  };

  const getPerformanceColor = (performance: number) => {
    if (performance >= 90)
      return 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-300';
    if (performance >= 80)
      return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-300';
    return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-300';
  };

  const handleUserClick = (user: User) => {
    // Always redirect to Marketing Digital team (team ID '1')
    setSelectedUserId('1');
    setCurrentView('team-details');
  };

  const handleBackToUsers = () => {
    setSelectedUserId(null);
    setCurrentView('list');
  };

  const handleUserAction = (
    action: string,
    user: User,
    event: React.MouseEvent
  ) => {
    event.stopPropagation(); // Prevent card click
    toast.success(`Ação "${action}" executada para ${user.name}`);
  };

  const exportUsers = () => {
    toast.success('Lista de usuários exportada com sucesso!');
  };

  const refreshUsers = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success('Lista de usuários atualizada!');
    }, 1000);
  };

  const uniqueDepartments = Array.from(
    new Set(users.map((user) => user.department))
  );

  // If team details view is selected, show team details
  if (currentView === 'team-details' && selectedUserId) {
    return <TeamDetails teamId={selectedUserId} onBack={handleBackToUsers} />;
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        <div className="h-12 bg-muted rounded loading-skeleton" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-64 bg-muted rounded-lg loading-skeleton"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Usuários</h1>
          <p className="text-muted-foreground">
            Gerencie todos os usuários do sistema
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={refreshUsers}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </Button>
          <Button variant="outline" onClick={exportUsers}>
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          <Button>
            <UserPlus className="w-4 h-4 mr-2" />
            Novo Usuário
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome, email ou cargo..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex items-center space-x-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos Status</SelectItem>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="inactive">Inativo</SelectItem>
                  <SelectItem value="pending">Pendente</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={departmentFilter}
                onValueChange={setDepartmentFilter}
              >
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Departamento" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos Departamentos</SelectItem>
                  {uniqueDepartments.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filtros
              </Button>
            </div>
          </div>

          {/* Results Count */}
          <div className="mt-4 text-sm text-muted-foreground">
            Mostrando {filteredUsers.length} de {users.length} usuários
          </div>
        </CardContent>
      </Card>

      {/* Users Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredUsers.map((user, index) => (
          <Card
            key={user.id}
            className="group hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer border-0 shadow-md hover:shadow-primary/10"
            style={{
              animationDelay: `${index * 100}ms`,
              animation: 'fadeIn 0.6s ease-out forwards',
            }}
            onClick={() => handleUserClick(user)}
          >
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Avatar className="h-12 w-12 ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all">
                      <AvatarImage src={user.avatar} alt={user.name} />
                      <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/40 font-medium">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div
                      className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-background ${
                        user.status === 'active'
                          ? 'bg-green-500'
                          : user.status === 'pending'
                          ? 'bg-yellow-500'
                          : 'bg-gray-400'
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
                      {user.name}
                    </h3>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.role}
                    </p>
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={(e) => handleUserAction('visualizar', user, e)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      Visualizar
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={(e) => handleUserAction('editar', user, e)}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Editar
                    </DropdownMenuItem>
                    {user.status === 'active' ? (
                      <DropdownMenuItem
                        onClick={(e) => handleUserAction('desativar', user, e)}
                      >
                        <UserX className="mr-2 h-4 w-4" />
                        Desativar
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem
                        onClick={(e) => handleUserAction('ativar', user, e)}
                      >
                        <UserCheck className="mr-2 h-4 w-4" />
                        Ativar
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={(e) => handleUserAction('excluir', user, e)}
                      className="text-red-600"
                    >
                      <Trash className="mr-2 h-4 w-4" />
                      Excluir
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Status and Department */}
              <div className="flex items-center justify-between">
                <Badge className={getStatusColor(user.status)}>
                  {getStatusLabel(user.status)}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {user.department}
                </Badge>
              </div>

              {/* Contact Info */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                  <Mail className="w-3 h-3" />
                  <span className="truncate">{user.email}</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                  <Phone className="w-3 h-3" />
                  <span>{user.phone}</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                  <MapPin className="w-3 h-3" />
                  <span>{user.location}</span>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-muted/50">
                <div className="text-center">
                  <p className="text-lg font-bold">{user.projects}</p>
                  <p className="text-xs text-muted-foreground">Projetos</p>
                </div>
                <div className="text-center">
                  <div
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPerformanceColor(
                      user.performance
                    )}`}
                  >
                    {user.performance}%
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Performance
                  </p>
                </div>
              </div>

              {/* Last Login */}
              <div className="flex items-center space-x-2 text-xs text-muted-foreground pt-2 border-t border-muted/50">
                <Calendar className="w-3 h-3" />
                <span>
                  Último login:{' '}
                  {new Date(user.lastLogin).toLocaleDateString('pt-BR')}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredUsers.length === 0 && (
        <div className="flex items-center justify-center h-64 border-2 border-dashed border-muted-foreground/25 rounded-lg">
          <div className="text-center">
            <UserCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              Nenhum usuário encontrado
            </h3>
            <p className="text-sm text-muted-foreground">
              Tente ajustar os filtros de busca ou adicione novos usuários.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
