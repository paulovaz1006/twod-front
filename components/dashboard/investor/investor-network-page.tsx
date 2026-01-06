"use client";

import { useEffect, useState } from "react";
import { apiService } from '@/lib/api';
import {
  Card, CardHeader, CardTitle, CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter
} from "@/components/ui/dialog";

import { ChevronDown, ChevronRight, Edit, Search, Plus, MoreHorizontal, DollarSign } from "lucide-react";
import PerformanceChartsInvestor from "./component/performance-charts-investor";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@radix-ui/react-select";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "@/components/ui/select";
import { formatCurrency, formatDate, formatMonth } from "@/lib/utils";

export default function InvestorsPage() {
  const [investors, setInvestors] = useState<any>([]);
  const [roundsList, setRoundsList] = useState<any>([]);
  const [statusList, setStatusList] = useState<any>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [selectedInvestorId, setSelectedInvestorId] = useState<number | null>(null);
  const [depositForm, setDepositForm] = useState({
    monthlyReturn: "",
    value: "",
    round: "",
    status: ""
  });


  const fetchListInvestor = async () => {
    const response = await apiService.getListInvestor();
    setInvestors(response);
  }

  const fetchRoundsInvestor = async () => {
    const response = await apiService.getRoundsInvestor();
    setRoundsList(response);
  }

  const fetchStatusInvestor = async () => {
    const response = await apiService.geStatusInvestor();
    setStatusList(response);
  }

  

  useEffect(() => {
    fetchRoundsInvestor();
    fetchStatusInvestor();
    fetchListInvestor();
  }, [])

const handleEdit = (investor: any) => {
  setEditingId(investor.id);
  
  // Pegar o último investimento (mais recente) ou o primeiro se houver
  const latestInvestment = investor.investment?.[0] || {};
  
  setForm({
    name: investor.name,
    cpfCnpj: investor.cpf || investor.company?.cnpj || "",
    company: investor.company?.name || "",
    monthlyReturn: latestInvestment.monthly_return ? `${latestInvestment.monthly_return}%` : "",
    initialAmount: latestInvestment.value ? formatDollar(String(latestInvestment.value * 100)) : "",
    round: latestInvestment.round_id ? String(latestInvestment.round_id) : "",  
    password: "", // Deixar vazio por segurança - só atualiza se preenchido
    email: investor.email,
    roundStatus: latestInvestment.status_id ? String(latestInvestment.status_id) : ""
  });
};

// Máscara CPF: 000.000.000-00
const maskCPF = (v: string) => {
  return v
    .replace(/\D/g, '') 
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
    .substring(0, 14);
};

// Máscara CNPJ: 00.000.000/0000-00
const maskCNPJ = (v: string) => {
  return v
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2")
    .substring(0, 18);
};

// Detecta se é CPF ou CNPJ
const handleCpfCnpj = (v: string) => {
  const clean = v.replace(/\D/g, "");
  if (clean.length <= 11) return maskCPF(v);
  return maskCNPJ(v);
};

// Formatar para porcentagem
const formatPercentage = (v: string) => {
  let clean = v.replace(/\D/g, "");
  if (!clean) return "";
  return clean + "%";
};

// Formatar para dólar
const formatDollar = (value: string) => {
  const clean = value.replace(/\D/g, "");
  if (!clean) return "";
  return (Number(clean) / 100)
    .toLocaleString("en-US", { style: "currency", currency: "USD" });
};
const parseDollar = (value: string) => {
  if (!value) return 0;

  return Number(
    value
      .replace(/[^0-9.-]+/g, "") // remove $, vírgulas etc
  );
};


const handleUpdate = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!editingId) return;

  // mesmas validações do create
  if (!form.name.trim()) return alert("O nome é obrigatório.");
  if (!form.cpfCnpj.trim()) return alert("CPF ou CNPJ é obrigatório.");
  if (!form.monthlyReturn) return alert("O rendimento é obrigatório.");
  if (!form.initialAmount) return alert("O investimento inicial é obrigatório.");
  if (!form.round.trim()) return alert("A rodada de investimento é obrigatória.");
  if (!form.email.trim()) return alert("O email é obrigatório.");

  if (form.cpfCnpj.replace(/\D/g, '').length >= 14 && !form.company.trim())
    return alert("O nome da empresa é obrigatório com CNPJ.");

  const payload: any = {
    ...form,
    id: editingId,
    initialAmount: parseDollar(form.initialAmount)
  };
  
  // Se a senha estiver vazia, remover do payload (não atualiza)
  if (!form.password || form.password.trim() === "") {
    delete payload.password;
  }

  await apiService.postUpdateInvestor(payload);

  alert("Investidor atualizado com sucesso!");

  // Recarregar lista de investidores
  await fetchListInvestor();

  // reset
  setEditingId(null);
  setForm({
    name: "",
    cpfCnpj: "",
    company: "",
    monthlyReturn: "",
    initialAmount: "",
    round: "",
    roundStatus: "",
    email: "",
    password: ""
  });
};

  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

const handleOpenDepositModal = (investorId: number) => {
  setSelectedInvestorId(investorId);
  setIsDepositModalOpen(true);
};

const handleSaveDeposit = async () => {
  if (!selectedInvestorId) return;

  // Validações
  if (!depositForm.monthlyReturn.trim()) {
    alert("O rendimento mensal é obrigatório.");
    return;
  }

  if (!depositForm.value.trim()) {
    alert("O valor do investimento é obrigatório.");
    return;
  }

  if (!depositForm.round.trim()) {
    alert("A rodada de investimento é obrigatória.");
    return;
  }

  if (!depositForm.status.trim()) {
    alert("O status do investimento é obrigatório.");
    return;
  }

  const payload = {
    investor_id: selectedInvestorId,
    monthlyReturn: Number(depositForm.monthlyReturn.replace("%", "")),
    value: parseDollar(depositForm.value),
    round_id: Number(depositForm.round),
    status_id: Number(depositForm.status)
  };

  try {
    await apiService.postAddDeposit(payload);
    alert("Depósito adicionado com sucesso!");
    
    // Recarregar lista de investidores
    await fetchListInvestor();
    
    setIsDepositModalOpen(false);
    setSelectedInvestorId(null);
    setDepositForm({
      monthlyReturn: "",
      value: "",
      round: "",
      status: ""
    });
  } catch (error) {
    alert("Erro ao adicionar depósito. Tente novamente.");
    console.error(error);
  }
};

const [form, setForm] = useState({
  name: "",
  cpfCnpj: "",
  company: "",
  monthlyReturn: "",
  initialAmount: "",
  round: "",
  roundStatus: "",
  password: "",
  email: "",   // 👈 ADICIONADO
});



 // Envio do formulário de investidor
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  // Validação dos campos obrigatórios
  if (!form.name.trim()) {
    alert("O nome é obrigatório.");
    return;
  }

  if (!form.email.trim()) {
  alert("O email é obrigatório.");
  return;
}


  if (!form.cpfCnpj.trim()) {
    alert("CPF ou CNPJ é obrigatório.");
    return;
  }

  if (!form.monthlyReturn) {
    alert("O rendimento mensal é obrigatório.");
    return;
  }

  if (!form.initialAmount) {
    alert("O investimento inicial é obrigatório.");
    return;
  }

  if (!form.round.trim()) {
    alert("A rodada de investimento é obrigatória.");
    return;
  }

  // Quando for CNPJ, exigir nome da empresa:
  if (form.cpfCnpj.replace(/\D/g, '').length >= 14 && !form.company.trim()) {
    alert("O nome da empresa é obrigatório para CNPJ.");
    return;
  }

 const payload = {
  ...form,
  initialAmount: parseDollar(form.initialAmount).toString()
};
  // Chamada para sua API
  await apiService.postSendInvestor(payload);

  alert("Investidor salvo com sucesso!");

  // Reset do formulário
  setForm({
    name: "",
    cpfCnpj: "",
    company: "",
    monthlyReturn: "",
    initialAmount: "",
    round: "",
    email: "",
    password: "",
    roundStatus: "",
  });
};


  const filtered: any = investors.filter((i: any) => {
    return i.name.toLowerCase().includes(search.toLowerCase())
  }
  );

  return (
    <div className="space-y-6 fade-in">

      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Investidores</h1>
        <p className="text-muted-foreground">
          Cadastre e gerencie investidores e seus investimentos
        </p>
      </div>

      {/* FORMULÁRIO */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>Cadastrar Investidor</span>
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={editingId ? handleUpdate : handleSubmit} className="space-y-4">
            {/* nome / cpf cnpj */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Nome *</Label>
                <Input
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Nome do investidor"
                />
              </div>

              <div className="space-y-2">
                <Label>CPF ou CNPJ *</Label>
                {/* <Input
                  value={form.cpfCnpj}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, cpfCnpj: e.target.value }))
                  }
                  placeholder="CPF ou CNPJ"
                /> */}
                <Input
                  value={form.cpfCnpj}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, cpfCnpj: handleCpfCnpj(e.target.value) }))
                  }
                  placeholder="CPF ou CNPJ"
                />

              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Email *</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="email@exemplo.com"
              />
            </div>

            <div className="space-y-2">
              <Label>Senha {editingId ? "(deixe vazio para não alterar)" : "*"}</Label>
              <Input
                type="password"
                value={form.password || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, password: e.target.value }))
                }
                placeholder={editingId ? "Deixe vazio para manter a senha atual" : "Senha do investidor"}
              />
            </div>


            {/* Empresa */}
            {form.cpfCnpj && form.cpfCnpj.replace(/\D/g, '').length >= 14 && (
              <div className="space-y-2">
                <Label>Nome da empresa</Label>
                <Input
                  value={form.company}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, company: e.target.value }))
                  }
                  placeholder="Empresa (CNPJ preenchido)"
                />
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Rendimento mensal (%)</Label>
              <Input
                type="text"
                value={form.monthlyReturn}
                onChange={(e) =>
                  setForm((p) => ({ ...p, monthlyReturn: formatPercentage(e.target.value) }))
                }
                placeholder="Ex: 5%"
              />

              </div>

              <div className="space-y-2">
                <Label>Investimento inicial</Label>
                <Input
                  type="text"
                  value={form.initialAmount}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      initialAmount: formatDollar(e.target.value),
                    }))
                  }
                />

              </div>

            <div className="space-y-2">
              <Label>Rodada de investimento</Label>

              <Select
                value={form.round}
                disabled={roundsList.length === 0}
                onValueChange={(v) => setForm((p) => ({ ...p, round: v }))}
              >
                <SelectTrigger className="w-full">   {/* 👈 resolver alinhamento */}
                  <SelectValue placeholder="Selecione a rodada" />
                </SelectTrigger>

                <SelectContent>
                  {roundsList.map((item: any) => {
                    return (
                     <SelectItem key={item.id} value={String(item.id)}>{item.round}</SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Status do investimento</Label>

              <Select
                value={form.roundStatus}
                disabled={statusList.length === 0}
                onValueChange={(v) => setForm((p) => ({ ...p, roundStatus: v }))}
              >
                <SelectTrigger className="w-full">   {/* 👈 resolver alinhamento */}
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  {statusList.map((item: any) => {
                  
                    return (
                    <SelectItem key={item.id} value={String(item.id)}>{item.status}</SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>
      
          </div>


            <Button type="submit" className="w-full md:w-auto">
  {editingId ? (
    <>
      <Edit className="w-4 h-4 mr-2" />
      Salvar alterações
    </>
  ) : (
    <>
      <Plus className="w-4 h-4 mr-2" />
      Salvar
    </>
  )}
</Button>

{editingId && (
  <Button
    type="button"
    variant="outline"
    className="w-full md:w-auto ml-3"
    onClick={() => {
      setEditingId(null);
      setForm({
        name: "",
        cpfCnpj: "",
        company: "",
        monthlyReturn: "",
        initialAmount: "",
        round: "",
        password: "",
        email: "",  
        roundStatus: "",
      });
    }}
  >
    Cancelar edição
  </Button>
)}
          </form>
        </CardContent>
      </Card>

      {/* LISTAGEM */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Lista de Investidores</CardTitle>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 w-[260px]"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead></TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>CPF/CNPJ</TableHead>
                <TableHead>Empresa</TableHead>
                {/* <TableHead>Rendimento mensal</TableHead>
                <TableHead>Investimento inicial</TableHead>
                <TableHead>Rodada</TableHead> */}
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filtered.map((investor: any) => {
                const isOpen = expandedId === investor.id;
                return (
                  <>
                    <TableRow key={investor.id}>
                      <TableCell className="cursor-pointer w-5"
                        onClick={() =>
                          setExpandedId(isOpen ? null : investor.id)
                        }
                      >
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </TableCell>

                      <TableCell>{investor.name}</TableCell>
                      <TableCell>{investor.cpf || investor.company.cnpj}</TableCell>
                      <TableCell>{investor.company.name || "-"}</TableCell>
                      {/* <TableCell>{investor.investment[0].monthly_return}%</TableCell>
                      <TableCell>R$ {investor.investment[0].value}</TableCell>
                      <TableCell>{investor.investment[0].round}</TableCell> */}

                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(investor)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenDepositModal(investor.id)}>
                              <DollarSign className="mr-2 h-4 w-4" />
                              Adicionar depósito
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>

                    {/* LINHA EXPANDIDA COM GRÁFICOS */}
                    {isOpen && (
                      <TableRow>
                        <TableCell colSpan={14} className="p-0">
                          <div className="border-t bg-muted/20 p-6">
                            <div className="mt-6">
                              <div className="w-full overflow-x-auto">
                                <Table>
                                  <TableHeader>
                                    <TableRow className="bg-muted/50">
                                      <TableHead className="text-center font-semibold">
                                        Retorno mensal
                                      </TableHead>
                                      <TableHead className="text-center font-semibold">
                                        Valor depositado
                                      </TableHead>
                                       <TableHead className="text-center font-semibold">
                                        Data do deposito
                                      </TableHead>
                                      <TableHead className="text-center font-semibold">
                                        Rodada
                                      </TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {investor.investment.map((data: any, index: any) => (
                                      <TableRow
                                        key={index}
                                        className="hover:bg-muted/30"
                                      >
                                        <TableCell className="text-center font-medium bg-gray-50 dark:bg-gray-800/50">
                                          {data.monthly_return}%
                                        </TableCell>
                                        <TableCell className="text-center text-green-600 font-medium">
                                          {formatCurrency(data.value)}
                                        </TableCell>
                                        <TableCell className="text-center text-green-600 font-medium">
                                          {formatMonth(data.created_at)}
                                        </TableCell>
                                        <TableCell className="text-center text-green-600 font-medium">
                                          {data.round}
                                        </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                    )}
                  </>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* MODAL DE ADICIONAR DEPÓSITO */}
      <Dialog open={isDepositModalOpen} onOpenChange={setIsDepositModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Depósito</DialogTitle>
            <DialogDescription>
              Registre um novo depósito para este investidor
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Rendimento mensal (%) *</Label>
              <Input
                type="text"
                value={depositForm.monthlyReturn}
                onChange={(e) =>
                  setDepositForm((p) => ({ ...p, monthlyReturn: formatPercentage(e.target.value) }))
                }
                placeholder="Ex: 5%"
              />
            </div>

            <div className="space-y-2">
              <Label>Investimento *</Label>
              <Input
                type="text"
                value={depositForm.value}
                onChange={(e) =>
                  setDepositForm((p) => ({ ...p, value: formatDollar(e.target.value) }))
                }
                placeholder="$0.00"
              />
            </div>

            <div className="space-y-2">
              <Label>Rodada de investimento *</Label>
              <Select
                value={depositForm.round}
                disabled={roundsList.length === 0}
                onValueChange={(v) => setDepositForm((p) => ({ ...p, round: v }))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione a rodada" />
                </SelectTrigger>
                <SelectContent>
                  {roundsList.map((item: any) => (
                    <SelectItem key={item.id} value={String(item.id)}>
                      {item.round}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Status do investimento *</Label>
              <Select
                value={depositForm.status}
                disabled={statusList.length === 0}
                onValueChange={(v) => setDepositForm((p) => ({ ...p, status: v }))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  {statusList.map((item: any) => (
                    <SelectItem key={item.id} value={String(item.id)}>
                      {item.status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsDepositModalOpen(false);
                setDepositForm({
                  monthlyReturn: "",
                  value: "",
                  round: "",
                  status: ""
                });
              }}
            >
              Cancelar
            </Button>
            <Button type="button" onClick={handleSaveDeposit}>
              <Plus className="w-4 h-4 mr-2" />
              Salvar depósito
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
