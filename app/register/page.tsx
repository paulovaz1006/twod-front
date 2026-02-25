'use client';
import { useState, useRef, useEffect,  } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Save, Camera } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth-context';
import { apiService } from '@/lib/api';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Checkbox } from '@/components/ui/checkbox';
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { usePermissions } from '@/hooks/user-permissions';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';
// import { useRouter } from 'next/router';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;


const maskCPF = (value: string) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
    .substring(0, 14);
};

const maskWhatsapp = (value: string) => {
  return value
    .replace(/\D/g, '')
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .substring(0, 15);
};

export default function UserRegister() {
  const [emailToInvite, setEmailToInvite] = useState("");
   const [token, setToken] = useState<string | null>(null);
  const [nameToInvite, setNameToInvite] = useState("");
  const [profileToInvite, setProfileToInvite] = useState("admin");
  const [infoToSave, setInfoToSave] = useState({
    fullName: '',
    site: [] as string[],
    email: '',
    cpf: '',
    whatsapp: '',
    password: '',
    confirmPassword: '',
    bank: '',
    bankCode: '',
    bankType: 'national',
    agency: '',
    accountNumber: '',
    accountDigit: '',
    pixKey: '',
    city: '',
    state: '',
    address: '',
    complement: '',
    facebook: '',
    instagram: '',
    twitter: '',
    profilePhoto: '',
    profile: 'admin',
    profitPercentage: ''
  });
  
  const [openSiteSelect, setOpenSiteSelect] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const {user} = useAuth();
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let { name, value } = e.target;

    if (name === 'cpf') value = maskCPF(value);
    if (name === 'whatsapp') value = maskWhatsapp(value);
    if (['agency', 'accountNumber', 'accountDigit'].includes(name)) {
      value = value.replace(/\D/g, '');
    }
    if (name === 'profitPercentage') {
      value = value.replace(/\D/g, '').substring(0, 3);
    }

    setInfoToSave((prev) => ({ ...prev, [name]: value }));
  };
  
  const toggleSite = (siteValue: string) => {
    setInfoToSave((prev) => ({
      ...prev,
      site: prev.site.includes(siteValue)
        ? prev.site.filter((s) => s !== siteValue)
        : [...prev.site, siteValue]
    }));
  };
  
  const removeSite = (siteValue: string) => {
    setInfoToSave((prev) => ({
      ...prev,
      site: prev.site.filter((s) => s !== siteValue)
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setInfoToSave((prev) => ({ ...prev, profilePhoto: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const [activeViewSites, setActiveViewSites] = useState<any[]>([]);

   const fetchListSitesActiveView = async () => {
      const response = await apiService.getListSitesActiveView() as any[];
      setActiveViewSites(response)
    }
  
    useEffect(() => {
      fetchListSitesActiveView();
    }, []);

  const handleSubmit = async () => {
    const requiredFields = [
      'fullName',
      'email',
      'password',
      'confirmPassword',
      'cpf',
      'whatsapp',
    ];

    for (let field of requiredFields) {
      if (!infoToSave[field as keyof typeof infoToSave]) {
        toast.error('Preencha todos os campos obrigatórios.');
        return;
      }
    }

    if (infoToSave.password !== infoToSave.confirmPassword) {
      toast.error('As senhas não conferem.');
      return;
    }

    const payload = {
      user: {
        password: infoToSave.password,
        email: infoToSave.email,
        profileName: infoToSave.profile,
        isActive: true
      },
      infoUser: {
        fullName: infoToSave.fullName,
        bankName: infoToSave.bank,
        bankCode: infoToSave.bankCode,
        bankType: infoToSave.bankType,
        branch: infoToSave.agency,
        accountNumber: infoToSave.accountNumber,
        accountCheckDigit: infoToSave.accountDigit,
        pixKey: infoToSave.pixKey,
        whatsappNumber: infoToSave.whatsapp,
        profilePhoto: infoToSave.profilePhoto, 
        cpf: infoToSave.cpf,
        city: infoToSave.city,
        state: infoToSave.state,
        addres: infoToSave.address,
        site: infoToSave.site,
        percent: infoToSave.profitPercentage ? parseFloat(infoToSave.profitPercentage) : 0,
        complement: infoToSave.complement,
        socialMediaLinks: [
          infoToSave.instagram
            ? { social_media: 'Instagram', link: infoToSave.instagram }
            : null,
          infoToSave.facebook
            ? { social_media: 'Facebook', link: infoToSave.facebook }
            : null,
          infoToSave.twitter
            ? { social_media: 'Twitter', link: infoToSave.twitter }
            : null,
        ].filter(Boolean),
      },
    };

    try {
      await apiService.registerUser(payload);

      // Resetar o perfil conforme regra
      let resetProfile = 'user';
      if (isAdmin) {
        resetProfile = 'manager';
      }

      setInfoToSave({
        fullName: '',
        email: '',
        cpf: '',
        profile: resetProfile,
        whatsapp: '',
        password: '',
        confirmPassword: '',
        site: [],
        bankCode: '',
        bankType: 'national',
        bank: '',
        agency: '',
        accountNumber: '',
        accountDigit: '',
        pixKey: '',
        city: '',
        state: '',
        address: '',
        complement: '',
        facebook: '',
        instagram: '',
        twitter: '',
        profilePhoto: '',
        profitPercentage: ''
      });

      // Fecha o seletor de sites e limpa seleção de arquivo
      setOpenSiteSelect(false);
      if (fileInputRef.current) {
        try {
          (fileInputRef.current as HTMLInputElement).value = '';
        } catch {}
      }

      toast.success('Gestor cadastrado com sucesso!');
    } catch (error) {
      toast.error('Erro ao cadastrar usuário. Tente novamente.');
      // Não reseta os inputs
    }
  };

  const handleSubmitSendInvite = async () => {
    const payload = {
      to: emailToInvite,
      name: nameToInvite,
      profile: profileToInvite,
      template: "inviteToRegister",
      userManager: user
    };
 
    await fetch(`${API_BASE_URL}/notify/sendEmail`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Origin': window.location.origin
      },
      body: JSON.stringify(payload),
    }).finally(() => {
      setEmailToInvite("");
      setNameToInvite("");
      toast.success('Convite enviado com sucesso!');
    })
  }
 
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get("token"));
  }, []);
  const { hasPermission } = usePermissions();
  const isAdmin = hasPermission("dashboard", "create", "admin");
  const isManager = hasPermission("dashboard", "create", "manager");
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="space-y-6">
        {(isAdmin || isManager) && (
          <Card>
            <CardHeader>      
              <CardTitle>Envie um convite</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" name="email" type="email" value={emailToInvite} 
                  onChange={(e) => {setEmailToInvite(e.target.value)}} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Nome *</Label>
                  <Input id="name_invite" name="name" type="text" value={nameToInvite} 
                  onChange={(e) => {setNameToInvite(e.target.value)}} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Tipo de usuário *</Label>
                  <Select
                    value={profileToInvite}
                    onValueChange={(value) =>
                      setProfileToInvite(value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                       {isAdmin && (
                        <>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="manager">Gestor</SelectItem>
                          <SelectItem value="investor">Investidor</SelectItem>
                        </>
                      )}                     
                      <SelectItem value="user">Assistente</SelectItem>
                    </SelectContent>
                  </Select>

                </div>
                 <div className="pt-4">
                <Button onClick={handleSubmitSendInvite}>
                  <Save className="w-4 h-4 mr-2" />
                  Enviar
                </Button>
              </div>
              </div>            
            </CardContent>
          </Card>
        )}
         
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Cadastro painel TwoD</h1>
            <p className="text-muted-foreground">
              Realize o cadastro para acesso ao painel da TwoD, os campos com * são obrigatórios
            </p>
          </div>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <Avatar className="w-24 h-24">
                  {infoToSave.profilePhoto ? (
                    <AvatarImage src={infoToSave.profilePhoto} alt="Foto do usuário" />
                  ) : (
                    <AvatarFallback className="bg-primary text-primary-foreground text-1xl">
                      Foto
                    </AvatarFallback>
                  )}
                </Avatar>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <Button
                  size="sm"
                  className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0"
                  variant="secondary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h2 className="text-2xl font-bold">
                    {infoToSave.fullName || 'Nome do usuário'}
                  </h2>
                </div>
                {/* <p className="text-muted-foreground mb-1">Tipo de usuário</p> */}
                {(isAdmin || isManager) && (
                  <Select
                    value={infoToSave.profile}
                    onValueChange={(value) =>
                      setInfoToSave((prev) => ({ ...prev, profile: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {isAdmin && (
                        <>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="manager">Gestor</SelectItem>
                          <SelectItem value="investor">Investidor</SelectItem>
                        </>
                      )}
                      <SelectItem value="user">Assistente</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Informações Pessoais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Nome Completo *</Label>
                  <Input id="fullName" name="fullName" value={infoToSave.fullName} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" name="email" type="email" value={infoToSave.email} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cpf">CPF *</Label>
                  <Input id="cpf" name="cpf" value={infoToSave.cpf} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsapp">Whatsapp *</Label>
                  <Input id="whatsapp" name="whatsapp" value={infoToSave.whatsapp} onChange={handleChange} />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="password">Senha *</Label>
                  <Input id="password" name="password" type="password" value={infoToSave.password} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmar Senha *</Label>
                  <Input id="confirmPassword" name="confirmPassword" type="password" value={infoToSave.confirmPassword} onChange={handleChange} />
                </div>
              </div>
              {isAdmin && (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Sites *</Label>
                    <Popover open={openSiteSelect} onOpenChange={setOpenSiteSelect}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={openSiteSelect}
                          className="w-full justify-between"
                        >
                          <span className="truncate">
                            {infoToSave.site.length === 0
                              ? "Selecione os sites..."
                              : `${infoToSave.site.length} site(s) selecionado(s)`}
                          </span>
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Buscar site..." />
                          <CommandEmpty>Nenhum site encontrado.</CommandEmpty>
                          <CommandGroup className="max-h-64 overflow-auto">
                            {activeViewSites.map((site) => (
                              <CommandItem
                                key={site.id}
                                onSelect={() => toggleSite(site.id)}
                              >
                                <Checkbox
                                  checked={infoToSave.site.includes(site.id)}
                                  className="mr-2"
                                />
                                {site.domain}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    {infoToSave.site.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {infoToSave.site.map((siteId) => {
                          const siteObj = activeViewSites.find((s) => s.id === siteId);
                          const name = siteObj?.site || siteId;
                          return (
                            <Badge key={siteId} variant="secondary" className="gap-1">
                              {name}
                              <X
                                className="h-3 w-3 cursor-pointer"
                                onClick={() => removeSite(siteId)}
                              />
                            </Badge>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="profitPercentage">Porcentagem de Ganho (%)</Label>
                    <Input
                      id="profitPercentage"
                      name="profitPercentage"
                      type="text"
                      value={infoToSave.profitPercentage}
                      onChange={handleChange}
                      placeholder="Ex: 10"
                      maxLength={3}
                    />
                  </div>
                </div>
              )}
              <Separator />
            </CardContent>
            <CardHeader>
              <CardTitle>Dados Bancários</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-3 md:grid-cols-3">
                 <div className="space-y-2">
                  <Label htmlFor="bank">Tipo de banco</Label>
                  <Select
                    value={infoToSave.bankType}
                    onValueChange={(value) => {
                      const payload = {
                        target: {
                          name: 'bankType',
                          value: value as string
                        }
                      }
                      handleChange(payload as unknown as React.ChangeEvent<HTMLInputElement>)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>      
                      <SelectItem value="national">Nacional</SelectItem>
                      <SelectItem value="international">Internacional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bank">Banco</Label>
                  <Input id="bank" name="bank" value={infoToSave.bank} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="agency">Agência</Label>
                  <Input id="agency" name="agency" value={infoToSave.agency} onChange={handleChange} maxLength={5} />
                </div>
              </div>
            </CardContent>
             <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="accountNumber">Número da Conta</Label>
                  <Input id="accountNumber" name="accountNumber" value={infoToSave.accountNumber} onChange={handleChange}  maxLength={10} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accountDigit">Dígito da Conta</Label>
                  <Input id="accountDigit" name="accountDigit" value={infoToSave.accountDigit} onChange={handleChange}  maxLength={2} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pixKey">Chave PIX</Label>
                  <Input id="pixKey" name="pixKey" value={infoToSave.pixKey} onChange={handleChange} />
                </div>
              </div>
              <Separator />
            </CardContent>

            {/* Endereço */}
            <CardHeader>
              <CardTitle>Endereço</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-4">
                <div className="space-y-2">
                  <Label htmlFor="city">Cidade</Label>
                  <Input id="city" name="city" value={infoToSave.city} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">Estado</Label>
                  <Input id="state" name="state" value={infoToSave.state} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Endereço</Label>
                  <Input id="address" name="address" value={infoToSave.address} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="complement">Complemento</Label>
                  <Input id="complement" name="complement" value={infoToSave.complement} onChange={handleChange} />
                </div>
              </div>
              <Separator />
            </CardContent>

            {/* Redes Sociais */}
            <CardHeader>
              <CardTitle>Redes Sociais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="facebook">Facebook</Label>
                  <Input id="facebook" name="facebook" value={infoToSave.facebook} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instagram">Instagram</Label>
                  <Input id="instagram" name="instagram" value={infoToSave.instagram} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="twitter">Twitter</Label>
                  <Input id="twitter" name="twitter" value={infoToSave.twitter} onChange={handleChange} />
                </div>
              </div>
              <div className="pt-4">
                <Button onClick={handleSubmit}>
                  <Save className="w-4 h-4 mr-2" />
                  Cadastrar
                </Button>
              </div>
            </CardContent>
          </Card>
        </Tabs>
      </div>
    </div>
  );
}
