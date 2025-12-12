'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { apiService, MetaIsLogged, type UserProfile } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  Bell,
  Lock,
  Eye,
  EyeOff,
  Save,
  Camera,
  Activity,
  Settings,
} from 'lucide-react';
import { toast } from 'sonner';
import { hasPermission } from '@/lib/utils';

interface ProfileData {
  name: string;
  email: string;
  whatsapp: string;
  cpf: string;
  location: string;
  bio: string;
  cnpj: string;
  company: string;
  position: string;
  joinDate: string;
  timezone: string;
  language: string;
  city: string;
  state: string;
  address: string;
  bankType: string;
  bankName: string;
  branch: string;
  accountNumber: string;
  accountDigit: string;
  pix: string;
  password: string;
}

export default function UserProfile() {
  const { user, isAuthenticated } = useAuth();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userProfileData, setUserProfileData] = useState<UserProfile | null>(null);
   const [metaIsLogged, setMetaIsLogged] = useState<MetaIsLogged | any>(false);
 
   
  const renderButtonMeta = () => {
    if(metaIsLogged?.valid) {
      return (
        <>
          <p style={{marginRight: "14px"}}>Conta do meta conectada</p>
          <button onClick={loginToMetaDisconnect}>Desconectar</button>
        </>
      ) 
    } 

    if((!metaIsLogged?.valid && metaIsLogged?.status === "not_found") || !metaIsLogged) {
      return (
        <button onClick={loginToMeta}>Conectar com Facebook</button>
      )
    }

    if(!metaIsLogged?.valid && metaIsLogged?.status === "unauthorized") {
      return (
        <button onClick={loginToMeta}>Refresh Token</button>
      )
    }
  }

  const fetchMetaIsLogged = async () => {
    const response = await apiService.metaIsLogged();
  
    setMetaIsLogged(response)
    renderButtonMeta()
  }

  useEffect(() => {
    fetchMetaIsLogged()
  }, [])
 const [profileData, setProfileData] = useState<ProfileData>({
    name: '',
    email: '',
    whatsapp: '',
    location: '',
    cpf: "",
    cnpj: "",
    bio: '',
    company: '',
    position: '',
    joinDate: '',
    timezone: 'America/Sao_Paulo',
    language: 'pt-BR',
    city: "",
    state: "",
    address: "",
    bankType: "",
    bankName: "",
    branch: "",
    accountNumber: "",
    accountDigit: "",
    pix: "",
    password: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [notifications, setNotifications] = useState({
    emailReports: true,
    campaignAlerts: true,
    systemUpdates: false,
    marketingEmails: false,
    smsNotifications: false,
    pushNotifications: true,
  });

  const [privacy, setPrivacy] = useState({
    profileVisibility: 'team',
    activityStatus: true,
    dataSharing: false,
    analyticsTracking: true,
  });


  const loginToMetaDisconnect = async () => {
    await apiService.loginMetaDisconnect();

      setMetaIsLogged(false)
  };

  const loginToMeta = async () => {
    const data: any = await apiService.loginMeta();

    if (data?.url) {
      window.location.href = data.url;
    } else {
      console.error("URL de login não encontrada:", data);
    }
  };

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
  const loadUserProfile = async () => {
      if (!isAuthenticated || !user) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const profiles = await apiService.getUserProfile(parseInt(user.id));
        console.log(profiles)
         if (profiles[0].permissions.permissions) {
            localStorage.setItem('permissions', JSON.stringify(profiles[0].permissions.permissions));
          }
        if (profiles.length) {
          const profile = profiles[0] || null;
          setProfileData((prev) => ({
            ...prev,
            id: profile?.user.id || '',
            name: profile?.user.name || '',
            password: profile?.user.password || '',
            photo: profile?.user.photo || '',
            whatsapp: profile?.user.whatsapp || '',
            cpf: profile?.user.cpf || '',
            email: profile?.user.email || '',
            isActive: profile?.user.isActive || '',
            bankName: profile?.bank.bankName || '',
            bankType: profile?.bank.bankType || '',
            joinDate: profile?.user.joinDate || '',
            bankCode: profile?.bank.bankCode || '',
            branch: profile?.bank.branch || '',
            accountNumber: profile?.bank.accountNumber || '',
            accountDigit: profile?.bank.accountDigit || '',
            pix: profile?.bank.pix || '',
            company: profile?.company?.name || '',
            cnpj: profile?.company?.cnpj || '',
            position: profile?.profile?.name || '' ,
            city: profile?.address.city || '',
            state: profile?.address.state || '',
            address: profile?.address.address || '',
            complement: profile?.address.complement || '',
          }));
        }
      } catch (error) {
        console.error('Error loading user profile:', error);
        toast.error('Erro ao carregar perfil do usuário');

        // Fallback to user data from auth context
        setProfileData((prev) => ({
          ...prev,
          name: user.name || '',
          email: user.email || '',
        }));
      } finally {
        setIsLoading(false);
      }
    };
  // Load user profile data
  useEffect(() => {
    loadUserProfile();
  }, [isAuthenticated, user]);

  const activityHistory = [
    {
      id: 1,
      action: 'Login realizado',
      timestamp: '2024-12-15T10:30:00',
      ip: '192.168.1.100',
      device: 'Chrome - Windows',
    },
    {
      id: 2,
      action: 'Relatório exportado',
      timestamp: '2024-12-15T09:15:00',
      ip: '192.168.1.100',
      device: 'Chrome - Windows',
    },
    {
      id: 3,
      action: 'Perfil atualizado',
      timestamp: '2024-12-14T16:45:00',
      ip: '192.168.1.100',
      device: 'Chrome - Windows',
    },
    {
      id: 4,
      action: 'Login realizado',
      timestamp: '2024-12-14T08:20:00',
      ip: '192.168.1.100',
      device: 'Chrome - Windows',
    },
  ];

  const handleProfileUpdate = () => {
    toast.success('Perfil atualizado com sucesso!');
  };

  const handlePasswordChange = () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('As senhas não coincidem');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('A nova senha deve ter pelo menos 6 caracteres');
      return;
    }

    toast.success('Senha alterada com sucesso!');
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
  };

  const handleNotificationUpdate = () => {
    toast.success('Preferências de notificação atualizadas!');
  };

  const handlePrivacyUpdate = () => {
    toast.success('Configurações de privacidade atualizadas!');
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

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Administrador';
      case 'manager':
        return 'Gestor';
      case 'user':
        return 'Usuário';
      default:
        return 'Usuário';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Meu Perfil</h1>
            <p className="text-muted-foreground">
              Carregando informações do perfil...
            </p>
          </div>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center space-x-2">
            <Activity className="w-6 h-6 animate-spin" />
            <span>Carregando dados do perfil...</span>
          </div>
        </div>
      </div>
    );
  }
  // const isManager = hasPermission("network_users", "create", "manager");
  // const isAdmin = hasPermission("network_users", "create", "manager");
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meu Perfil</h1>
          <p className="text-muted-foreground">
            Gerencie suas informações pessoais e configurações de conta
          </p>
        </div>
      </div>

      {/* Profile Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-6">
            <div className="relative">
              <Avatar className="w-24 h-24">
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                  {user?.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <Button
                size="sm"
                className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0"
                variant="secondary"
              >
                <Camera className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <h2 className="text-2xl font-bold">{user?.name}</h2>
                <Badge className={getRoleColor(user?.role || '')}>
                  {getRoleLabel(profileData.position || '')}
                </Badge>
              </div>
              {/* <p className="text-muted-foreground mb-1">
                {profileData.position}
              </p> */}
              <p className="text-muted-foreground">{profileData.company}</p>
              <div className="flex items-center space-x-4 mt-3 text-sm text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <Mail className="w-4 h-4" />
                  <span>{user?.email}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>
                    Membro desde{' '}
                    {new Date(profileData.joinDate).toLocaleDateString('pt-BR')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList>
          <TabsTrigger value="profile">
            <User className="w-4 h-4 mr-2" />
            Informações Pessoais
          </TabsTrigger>
          <TabsTrigger value="security">
            <Lock className="w-4 h-4 mr-2" />
            Segurança
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="w-4 h-4 mr-2" />
            Notificações
          </TabsTrigger>
          {/* <TabsTrigger value="privacy">
            <Shield className="w-4 h-4 mr-2" />
            Privacidade
          </TabsTrigger> */}
          <TabsTrigger value="activity">
            <Activity className="w-4 h-4 mr-2" />
            Atividade
          </TabsTrigger>
          {/* {isManager || isAdmin && ( */}
            <TabsTrigger value="configuration">
              <Activity className="w-4 h-4 mr-2" />
              Configurações
            </TabsTrigger>
          {/* )} */}
        </TabsList>

      <TabsContent value="profile" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Informações</CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo</Label>
                <Input
                  id="name"
                  value={profileData.name}
                  disabled
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={profileData.email}
                  disabled
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Whatsapp</Label>
                <Input
                  id="phone"
                  value={profileData.whatsapp}
                  disabled
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">CPF</Label>
                <Input
                  id="location"
                  value={profileData.cpf}
                  disabled
                />
              </div>
            </div>
          </CardContent>

          <CardHeader>
            <CardTitle>Endereço</CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="company">Cidade</Label>
                <Input
                  id="company"
                  value={profileData.city}
                  disabled
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="position">Estado</Label>
                <Input
                  id="position"
                  value={profileData.state}
                  disabled
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Endereço</Label>
                <Input
                  id="address"
                  value={profileData.address}
                  disabled
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="complement">Complemento</Label>
                <Input
                  id="complement"
                  value={profileData.position}
                  disabled
                />
              </div>
            </div>

            {/* <div className="pt-4">
              <Button onClick={handleProfileUpdate}>
                <Save className="w-4 h-4 mr-2" />
                Salvar Alterações
              </Button>
            </div> */}
          </CardContent>
        </Card>
      </TabsContent>


     <TabsContent value="security" className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Dados Bancários</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="current-password">Tipo de banco</Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type="text"
                  value={profileData.bankType}
                  disabled
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="current-password">Banco</Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type="text"
                  value={profileData.bankName}
                  disabled
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="current-password">Agência</Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type="text"
                  value={profileData.branch}
                  disabled
                />
              </div>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            
            <div className="space-y-2">
              <Label htmlFor="current-password">Número da Conta</Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type="text"
                  value={profileData.accountNumber}
                  disabled
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="current-password">Dígito da Conta</Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type="text"
                  value={profileData.accountDigit}
                  disabled
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="current-password">Chave PIX</Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type="text"
                  value={profileData.pix}
                  disabled
                />
              </div>
            </div>
          </div>
           
        </CardContent>

        <Separator />

        <CardHeader>
          <CardTitle>Alterar Senha</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-password">Senha Atual</Label>
            <Input
              id="current-password"
              type="password"
              value={profileData.password}
              disabled
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-password">Nova Senha</Label>
            <Input
              id="new-password"
              type="password"
              value={passwordData.newPassword}
              disabled
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirmar Nova Senha</Label>
            <Input
              id="confirm-password"
              type="password"
              value={passwordData.confirmPassword}
              disabled
            />
          </div>

          {/* <div className="pt-4">
            <Button onClick={handlePasswordChange}>
              <Lock className="w-4 h-4 mr-2" />
              Alterar Senha
            </Button>
          </div> */}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sessões Ativas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Sessão Atual</p>
                <p className="text-sm text-muted-foreground">
                  Chrome - Windows • São Paulo, SP
                </p>
                <p className="text-sm text-muted-foreground">
                  IP: 192.168.1.100 • Ativo agora
                </p>
              </div>
              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                Atual
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </TabsContent>


       <TabsContent value="notifications" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Preferências de Notificação</CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="email-reports">Relatórios por Email</Label>
                  <p className="text-sm text-muted-foreground">
                    Receba relatórios semanais e mensais por email
                  </p>
                </div>
                <Switch
                  id="email-reports"
                  checked={notifications.emailReports}
                  disabled
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="campaign-alerts">Alertas de Campanha</Label>
                  <p className="text-sm text-muted-foreground">
                    Notificações sobre performance e problemas nas campanhas
                  </p>
                </div>
                <Switch
                  id="campaign-alerts"
                  checked={notifications.campaignAlerts}
                  disabled
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="system-updates">Atualizações do Sistema</Label>
                  <p className="text-sm text-muted-foreground">
                    Notificações sobre novas funcionalidades e manutenções
                  </p>
                </div>
                <Switch
                  id="system-updates"
                  checked={notifications.systemUpdates}
                  disabled
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="marketing-emails">Emails de Marketing</Label>
                  <p className="text-sm text-muted-foreground">
                    Dicas, tutoriais e conteúdo educativo
                  </p>
                </div>
                <Switch
                  id="marketing-emails"
                  checked={notifications.marketingEmails}
                  disabled
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="sms-notifications">Notificações SMS</Label>
                  <p className="text-sm text-muted-foreground">
                    Alertas críticos via SMS
                  </p>
                </div>
                <Switch
                  id="sms-notifications"
                  checked={notifications.smsNotifications}
                  disabled
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="push-notifications">Notificações Push</Label>
                  <p className="text-sm text-muted-foreground">
                    Notificações no navegador
                  </p>
                </div>
                <Switch
                  id="push-notifications"
                  checked={notifications.pushNotifications}
                  disabled
                />
              </div>
            </div>

            {/* <div className="pt-4">
              <Button onClick={handleNotificationUpdate}>
                <Save className="w-4 h-4 mr-2" />
                Salvar Preferências
              </Button>
            </div> */}
          </CardContent>
        </Card>
      </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Histórico de Atividades</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activityHistory.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{activity.action}</p>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>
                          {new Date(activity.timestamp).toLocaleString('pt-BR')}
                        </span>
                        <span>{activity.device}</span>
                        <span className="font-mono">{activity.ip}</span>
                      </div>
                    </div>
                    <Badge variant="outline">
                      {activity.action.includes('Login')
                        ? 'Autenticação'
                        : activity.action.includes('Relatório')
                        ? 'Relatório'
                        : 'Perfil'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="configuration" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configurações</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                  <div
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">Logar no facebook</p>
                    </div>
                    <Badge variant="outline">
                      {renderButtonMeta()}
                    </Badge>
                  </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
