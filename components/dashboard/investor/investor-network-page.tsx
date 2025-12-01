"use client";

import { useState } from "react";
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

import { ChevronDown, ChevronRight, Edit, Search, Plus, MoreHorizontal } from "lucide-react";
import PerformanceChartsInvestor from "./component/performance-charts-investor";


export default function InvestorsPage() {
  const [investors, setInvestors] = useState<any>([
  {
    id: 1,
    name: "João da Silva",
    cpfCnpj: "123.456.789-00",
    company: "-",
    monthlyReturn: 2.5,
    initialAmount: 50000,
    round: "Rodada 1",
    performance: {
      accumulatedAssets: [
        { name: "2024-01-01", accumulated: 50000, investment: 50000 },
        { name: "2024-02-01", accumulated: 51250, investment: 50000 },
        { name: "2024-03-01", accumulated: 52531, investment: 50000 },
        { name: "2024-04-01", accumulated: 53844, investment: 50000 },
        { name: "2024-05-01", accumulated: 55200, investment: 50000 },
      ],
      profitability: [
        { month: "2024-01-01", result: 2.5 },
        { month: "2024-02-01", result: 2.4 },
        { month: "2024-03-01", result: 2.3 },
        { month: "2024-04-01", result: 2.5 },
        { month: "2024-05-01", result: 2.7 },
      ],
    },
  },
  {
    id: 2,
    name: "Empresa XPTO Ltda",
    cpfCnpj: "12.345.678/0001-55",
    company: "XPTO Tecnologia",
    monthlyReturn: 3.1,
    initialAmount: 150000,
    round: "Rodada 2",
    performance: {
      accumulatedAssets: [
        { name: "2024-01-01", accumulated: 150000, investment: 150000 },
        { name: "2024-02-01", accumulated: 154650, investment: 150000 },
        { name: "2024-03-01", accumulated: 159439, investment: 150000 },
        { name: "2024-04-01", accumulated: 164363, investment: 150000 },
        { name: "2024-05-01", accumulated: 169436, investment: 150000 },
      ],
      profitability: [
        { month: "2024-01-01", result: 3.0 },
        { month: "2024-02-01", result: 3.1 },
        { month: "2024-03-01", result: 3.2 },
        { month: "2024-04-01", result: 3.1 },
        { month: "2024-05-01", result: 3.0 },
      ],
    },
  },
  {
    id: 3,
    name: "Maria Oliveira",
    cpfCnpj: "987.654.321-00",
    company: "-",
    monthlyReturn: 1.8,
    initialAmount: 30000,
    round: "Rodada 3",
    performance: {
      accumulatedAssets: [
        { name: "2024-01-01", accumulated: 30000, investment: 30000 },
        { name: "2024-02-01", accumulated: 30540, investment: 30000 },
        { name: "2024-03-01", accumulated: 31090, investment: 30000 },
        { name: "2024-04-01", accumulated: 31648, investment: 30000 },
        { name: "2024-05-01", accumulated: 32216, investment: 30000 },
      ],
      profitability: [
        { month: "2024-01-01", result: 1.8 },
        { month: "2024-02-01", result: 1.7 },
        { month: "2024-03-01", result: 1.9 },
        { month: "2024-04-01", result: 1.8 },
        { month: "2024-05-01", result: 1.9 },
      ],
    },
  },
]);

  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    name: "",
    cpfCnpj: "",
    company: "",
    monthlyReturn: "",
    initialAmount: "",
    round: "",
  });

  const handleSubmit = (e: any) => {
    e.preventDefault();
    const newInvestor = {
      id: Date.now(),
      ...form,
      performance: {
        accumulatedAssets: [],
        profitability: [],
      },
    };
    setInvestors((prev: any) => [...prev, newInvestor]);
    setForm({
      name: "",
      cpfCnpj: "",
      company: "",
      monthlyReturn: "",
      initialAmount: "",
      round: "",
    });
  };

  const filtered: any = investors.filter((i: any) =>
    i.name.toLowerCase().includes(search.toLowerCase())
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
          <form onSubmit={handleSubmit} className="space-y-4">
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
                <Input
                  value={form.cpfCnpj}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, cpfCnpj: e.target.value }))
                  }
                  placeholder="CPF ou CNPJ"
                />
              </div>
            </div>

            {/* Empresa */}
            {form.cpfCnpj.length >= 14 && (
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
                  type="number"
                  value={form.monthlyReturn}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, monthlyReturn: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Investimento inicial</Label>
                <Input
                  type="number"
                  value={form.initialAmount}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, initialAmount: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Rodada de investimento</Label>
                <Input
                  value={form.round}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, round: e.target.value }))
                  }
                  placeholder="Ex: Pré-Seed, Seed, Series A..."
                />
              </div>
            </div>

            <Button type="submit" className="w-full md:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Salvar
            </Button>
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
                <TableHead>Rendimento mensal</TableHead>
                <TableHead>Investimento inicial</TableHead>
                <TableHead>Rodada</TableHead>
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
                      <TableCell>{investor.cpfCnpj}</TableCell>
                      <TableCell>{investor.company || "-"}</TableCell>
                      <TableCell>{investor.monthlyReturn}%</TableCell>
                      <TableCell>R$ {investor.initialAmount}</TableCell>
                      <TableCell>{investor.round}</TableCell>

                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              Editar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>

                    {/* LINHA EXPANDIDA COM GRÁFICOS */}
                    {isOpen && (
                      <TableRow>
                        <TableCell colSpan={8}>
                          <div className="p-4 bg-muted rounded-lg">
                            <PerformanceChartsInvestor
                              accumulatedAssets={
                                investor.performance.accumulatedAssets
                              }
                              profitability={
                                investor.performance.profitability
                              }
                            />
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
    </div>
  );
}
