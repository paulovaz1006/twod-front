'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
  Users,
  Shield,
  Settings,
  Activity,
  Edit,
  Trash,
  Plus,
  Plug,
  CheckCircle,
  XCircle,
  RefreshCw,
  Key,
  Globe,
  Facebook,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminPanel() {
  const [users] = useState([
    {
      id: '1',
      name: 'João Silva',
      email: 'admin@agencia.com',
      role: 'admin',
      status: 'active',
      lastLogin: '2024-12-15T10:30:00',
      permissions: [
        'view_all',
        'edit_all',
        'manage_users',
        'export_reports',
        'view_costs',
      ],
    },
    {
      id: '2',
      name: 'Maria Santos',
      email: 'gestor@agencia.com',
      role: 'gestor',
      status: 'active',
      lastLogin: '2024-12-15T09:15:00',
      permissions: ['view_all', 'export_reports', 'view_costs'],
    },
    {
      id: '3',
      name: 'Pedro Costa',
      email: 'usuario@agencia.com',
      role: 'usuario',
      status: 'active',
      lastLogin: '2024-12-14T16:45:00',
      permissions: ['view_assigned'],
    },
    {
      id: '4',
      name: 'Ana Oliveira',
      email: 'ana@agencia.com',
      role: 'gestor',
      status: 'inactive',
      lastLogin: '2024-12-10T14:20:00',
      permissions: ['view_all', 'export_reports'],
    },
  ]);

  const [systemSettings] = useState({
    companyName: 'Agência Marketing Digital',
    timezone: 'America/Sao_Paulo',
    currency: 'BRL',
    language: 'pt-BR',
    dataRetention: '365',
    autoBackup: true,
    emailNotifications: true,
    smsNotifications: false,
  });

  const [activityLogs] = useState([
    {
      id: 1,
      user: 'João Silva',
      action: 'Criou nova campanha',
      target: 'Google Search Brand 5',
      timestamp: '2024-12-15T11:30:00',
      ip: '192.168.1.1',
    },
    {
      id: 2,
      user: 'Maria Santos',
      action: 'Gerou relatório',
      target: 'Relatório Mensal',
      timestamp: '2024-12-15T10:15:00',
      ip: '192.168.1.2',
    },
    {
      id: 3,
      user: 'Pedro Costa',
      action: 'Visualizou dashboard',
      target: 'Dashboard Principal',
      timestamp: '2024-12-15T09:45:00',
      ip: '192.168.1.3',
    },
    {
      id: 4,
      user: 'João Silva',
      action: 'Alterou permissões',
      target: 'Usuário Ana Oliveira',
      timestamp: '2024-12-14T16:20:00',
      ip: '192.168.1.1',
    },
  ]);

  // Integration states
  const [integrations, setIntegrations] = useState({
    googleAds: {
      enabled: true,
      connected: true,
      clientId: 'google-client-id-****',
      clientSecret: '****',
      refreshToken: '****',
      lastSync: '2024-12-15T10:30:00' as string | null,
      accounts: [
        { id: '123-456-7890', name: 'Conta Principal', status: 'active' },
        { id: '098-765-4321', name: 'Conta Secundária', status: 'active' },
      ],
    },
    facebook: {
      enabled: true,
      connected: false,
      appId: 'facebook-app-id-****',
      appSecret: '****',
      accessToken: '',
      lastSync: null as string | null,
      accounts: [] as Array<{ id: string; name: string; status: string }>,
    },
  });

  const [newGoogleCredentials, setNewGoogleCredentials] = useState({
    clientId: '',
    clientSecret: '',
    refreshToken: '',
  });

  const [newFacebookCredentials, setNewFacebookCredentials] = useState({
    appId: '',
    appSecret: '',
    accessToken: '',
  });

  const handleUserAction = (action: string, userId: string) => {
    toast.success(`Ação "${action}" executada para o usuário`);
  };

  const handleSettingsUpdate = () => {
    toast.success('Configurações atualizadas com sucesso!');
  };

  const handleGoogleAdsConnect = () => {
    if (!newGoogleCredentials.clientId || !newGoogleCredentials.clientSecret) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    setIntegrations((prev) => ({
      ...prev,
      googleAds: {
        ...prev.googleAds,
        connected: true,
        clientId: newGoogleCredentials.clientId,
        clientSecret: newGoogleCredentials.clientSecret,
        refreshToken: newGoogleCredentials.refreshToken,
        lastSync: new Date().toISOString(),
      },
    }));

    setNewGoogleCredentials({
      clientId: '',
      clientSecret: '',
      refreshToken: '',
    });
    toast.success('Google Ads conectado com sucesso!');
  };

  const handleFacebookConnect = () => {
    if (!newFacebookCredentials.appId || !newFacebookCredentials.appSecret) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    setIntegrations((prev) => ({
      ...prev,
      facebook: {
        ...prev.facebook,
        connected: true,
        appId: newFacebookCredentials.appId,
        appSecret: newFacebookCredentials.appSecret,
        accessToken: newFacebookCredentials.accessToken,
        lastSync: new Date().toISOString(),
        accounts: [
          {
            id: 'act_123456789',
            name: 'Conta de Anúncios Principal',
            status: 'active',
          },
        ],
      },
    }));

    setNewFacebookCredentials({ appId: '', appSecret: '', accessToken: '' });
    toast.success('Facebook Ads conectado com sucesso!');
  };

  const handleDisconnectIntegration = (platform: 'googleAds' | 'facebook') => {
    setIntegrations((prev) => ({
      ...prev,
      [platform]: {
        ...prev[platform],
        connected: false,
        lastSync: null,
        accounts: [],
      },
    }));

    toast.success(
      `${platform === 'googleAds' ? 'Google Ads' : 'Facebook Ads'} desconectado`
    );
  };

  const handleSyncData = (platform: 'googleAds' | 'facebook') => {
    setIntegrations((prev) => ({
      ...prev,
      [platform]: {
        ...prev[platform],
        lastSync: new Date().toISOString(),
      },
    }));

    toast.success(
      `Sincronização do ${
        platform === 'googleAds' ? 'Google Ads' : 'Facebook Ads'
      } iniciada`
    );
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'gestor':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'usuario':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'inactive':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Administração</h1>
          <p className="text-muted-foreground">
            Gerencie usuários, permissões, integrações e configurações do
            sistema
          </p>
        </div>
      </div>

      <Tabs defaultValue="users" className="space-y-4">
        <TabsList>
          <TabsTrigger value="users">
            <Users className="w-4 h-4 mr-2" />
            Usuários
          </TabsTrigger>
          <TabsTrigger value="permissions">
            <Shield className="w-4 h-4 mr-2" />
            Permissões
          </TabsTrigger>
          <TabsTrigger value="integrations">
            <Plug className="w-4 h-4 mr-2" />
            Integrações
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="w-4 h-4 mr-2" />
            Configurações
          </TabsTrigger>
          <TabsTrigger value="activity">
            <Activity className="w-4 h-4 mr-2" />
            Atividade
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Gerenciamento de Usuários</CardTitle>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Novo Usuário
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Função</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Último Login</TableHead>
                    <TableHead className="w-[100px]">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge className={getRoleColor(user.role)}>
                          {user.role === 'admin'
                            ? 'Administrador'
                            : user.role === 'gestor'
                            ? 'Gestor'
                            : 'Usuário'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(user.status)}>
                          {user.status === 'active' ? 'Ativo' : 'Inativo'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(user.lastLogin).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleUserAction('editar', user.id)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleUserAction('excluir', user.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="permissions" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Administrador</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>Visualizar todos os dados</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>Editar todas as campanhas</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>Gerenciar usuários</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>Exportar relatórios</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>Visualizar custos</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Gestor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>Visualizar todos os dados</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                    <span>Editar campanhas</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                    <span>Gerenciar usuários</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>Exportar relatórios</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>Visualizar custos</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Usuário</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                    <span>Visualizar dados atribuídos</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                    <span>Editar campanhas</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                    <span>Gerenciar usuários</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                    <span>Exportar relatórios</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                    <span>Visualizar custos</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          {/* Google Ads Integration */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <span>Google Ads</span>
                      {integrations.googleAds.connected ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Integração com Google Ads para importação automática de
                      dados
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={integrations.googleAds.enabled}
                    onCheckedChange={(checked) =>
                      setIntegrations((prev) => ({
                        ...prev,
                        googleAds: { ...prev.googleAds, enabled: checked },
                      }))
                    }
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {integrations.googleAds.connected ? (
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <Label className="text-sm font-medium">
                        Status da Conexão
                      </Label>
                      <div className="flex items-center space-x-2 mt-1">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-green-600 dark:text-green-400">
                          Conectado
                        </span>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">
                        Última Sincronização
                      </Label>
                      <p className="text-sm text-muted-foreground mt-1">
                        {integrations.googleAds.lastSync
                          ? new Date(
                              integrations.googleAds.lastSync
                            ).toLocaleString('pt-BR')
                          : 'Nunca sincronizado'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">
                      Contas Conectadas
                    </Label>
                    <div className="mt-2 space-y-2">
                      {integrations.googleAds.accounts.map((account) => (
                        <div
                          key={account.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div>
                            <p className="font-medium">{account.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {account.id}
                            </p>
                          </div>
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                            {account.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 pt-4 border-t">
                    <Button
                      variant="outline"
                      onClick={() => handleSyncData('googleAds')}
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Sincronizar Agora
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive">Desconectar</Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Desconectar Google Ads?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta ação irá desconectar sua conta do Google Ads.
                            Você precisará reconectar para continuar importando
                            dados.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() =>
                              handleDisconnectIntegration('googleAds')
                            }
                          >
                            Desconectar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-yellow-800 dark:text-yellow-200">
                          Configuração Necessária
                        </h4>
                        <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                          Para conectar com o Google Ads, você precisa
                          configurar as credenciais da API.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="google-client-id">Client ID *</Label>
                      <Input
                        id="google-client-id"
                        placeholder="Seu Google Client ID"
                        value={newGoogleCredentials.clientId}
                        onChange={(e) =>
                          setNewGoogleCredentials((prev) => ({
                            ...prev,
                            clientId: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="google-client-secret">
                        Client Secret *
                      </Label>
                      <Input
                        id="google-client-secret"
                        type="password"
                        placeholder="Seu Google Client Secret"
                        value={newGoogleCredentials.clientSecret}
                        onChange={(e) =>
                          setNewGoogleCredentials((prev) => ({
                            ...prev,
                            clientSecret: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="google-refresh-token">
                      Refresh Token (Opcional)
                    </Label>
                    <Input
                      id="google-refresh-token"
                      placeholder="Refresh Token para renovação automática"
                      value={newGoogleCredentials.refreshToken}
                      onChange={(e) =>
                        setNewGoogleCredentials((prev) => ({
                          ...prev,
                          refreshToken: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="pt-4">
                    <Button onClick={handleGoogleAdsConnect}>
                      <Key className="w-4 h-4 mr-2" />
                      Conectar Google Ads
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Facebook Ads Integration */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                    <Facebook className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <span>Facebook Ads</span>
                      {integrations.facebook.connected ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Integração com Facebook Ads para importação automática de
                      dados
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={integrations.facebook.enabled}
                    onCheckedChange={(checked) =>
                      setIntegrations((prev) => ({
                        ...prev,
                        facebook: { ...prev.facebook, enabled: checked },
                      }))
                    }
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {integrations.facebook.connected ? (
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <Label className="text-sm font-medium">
                        Status da Conexão
                      </Label>
                      <div className="flex items-center space-x-2 mt-1">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-green-600 dark:text-green-400">
                          Conectado
                        </span>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">
                        Última Sincronização
                      </Label>
                      <p className="text-sm text-muted-foreground mt-1">
                        {integrations.facebook.lastSync
                          ? new Date(
                              integrations.facebook.lastSync
                            ).toLocaleString('pt-BR')
                          : 'Nunca sincronizado'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">
                      Contas de Anúncios
                    </Label>
                    <div className="mt-2 space-y-2">
                      {integrations.facebook.accounts.map((account) => (
                        <div
                          key={account.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div>
                            <p className="font-medium">{account.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {account.id}
                            </p>
                          </div>
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                            {account.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 pt-4 border-t">
                    <Button
                      variant="outline"
                      onClick={() => handleSyncData('facebook')}
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Sincronizar Agora
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive">Desconectar</Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Desconectar Facebook Ads?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta ação irá desconectar sua conta do Facebook Ads.
                            Você precisará reconectar para continuar importando
                            dados.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() =>
                              handleDisconnectIntegration('facebook')
                            }
                          >
                            Desconectar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-yellow-800 dark:text-yellow-200">
                          Configuração Necessária
                        </h4>
                        <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                          Para conectar com o Facebook Ads, você precisa
                          configurar as credenciais da API.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="facebook-app-id">App ID *</Label>
                      <Input
                        id="facebook-app-id"
                        placeholder="Seu Facebook App ID"
                        value={newFacebookCredentials.appId}
                        onChange={(e) =>
                          setNewFacebookCredentials((prev) => ({
                            ...prev,
                            appId: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="facebook-app-secret">App Secret *</Label>
                      <Input
                        id="facebook-app-secret"
                        type="password"
                        placeholder="Seu Facebook App Secret"
                        value={newFacebookCredentials.appSecret}
                        onChange={(e) =>
                          setNewFacebookCredentials((prev) => ({
                            ...prev,
                            appSecret: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="facebook-access-token">Access Token</Label>
                    <Textarea
                      id="facebook-access-token"
                      placeholder="Long-lived Access Token do Facebook"
                      value={newFacebookCredentials.accessToken}
                      onChange={(e) =>
                        setNewFacebookCredentials((prev) => ({
                          ...prev,
                          accessToken: e.target.value,
                        }))
                      }
                      rows={3}
                    />
                  </div>

                  <div className="pt-4">
                    <Button onClick={handleFacebookConnect}>
                      <Key className="w-4 h-4 mr-2" />
                      Conectar Facebook Ads
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Integration Instructions */}
          <Card>
            <CardHeader>
              <CardTitle>Instruções de Configuração</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Google Ads API</h4>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                    <li>
                      Acesse o{' '}
                      <a
                        href="https://console.developers.google.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        Google Cloud Console
                      </a>
                    </li>
                    <li>Crie um novo projeto ou selecione um existente</li>
                    <li>Ative a Google Ads API</li>
                    <li>Crie credenciais OAuth 2.0</li>
                    <li>Configure o redirect URI para sua aplicação</li>
                    <li>Copie o Client ID e Client Secret</li>
                  </ol>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Facebook Marketing API</h4>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                    <li>
                      Acesse o{' '}
                      <a
                        href="https://developers.facebook.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        Facebook for Developers
                      </a>
                    </li>
                    <li>Crie um novo app ou selecione um existente</li>
                    <li>Adicione o produto "Marketing API"</li>
                    <li>Configure as permissões necessárias</li>
                    <li>Gere um Access Token de longa duração</li>
                    <li>Copie o App ID, App Secret e Access Token</li>
                  </ol>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configurações do Sistema</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Nome da Empresa</Label>
                  <Input
                    id="companyName"
                    defaultValue={systemSettings.companyName}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Fuso Horário</Label>
                  <Select defaultValue={systemSettings.timezone}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="America/Sao_Paulo">
                        São Paulo (UTC-3)
                      </SelectItem>
                      <SelectItem value="America/New_York">
                        Nova York (UTC-5)
                      </SelectItem>
                      <SelectItem value="Europe/London">
                        Londres (UTC+0)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Moeda</Label>
                  <Select defaultValue={systemSettings.currency}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BRL">Real Brasileiro (BRL)</SelectItem>
                      <SelectItem value="USD">Dólar Americano (USD)</SelectItem>
                      <SelectItem value="EUR">Euro (EUR)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="language">Idioma</Label>
                  <Select defaultValue={systemSettings.language}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                      <SelectItem value="en-US">English (US)</SelectItem>
                      <SelectItem value="es-ES">Español (España)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={handleSettingsUpdate}>
                Salvar Configurações
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Log de Atividades</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuário</TableHead>
                    <TableHead>Ação</TableHead>
                    <TableHead>Alvo</TableHead>
                    <TableHead>Data/Hora</TableHead>
                    <TableHead>IP</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activityLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-medium">{log.user}</TableCell>
                      <TableCell>{log.action}</TableCell>
                      <TableCell>{log.target}</TableCell>
                      <TableCell>
                        {new Date(log.timestamp).toLocaleString('pt-BR')}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {log.ip}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
