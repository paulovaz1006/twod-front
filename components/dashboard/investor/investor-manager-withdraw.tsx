"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuItem, DropdownMenuContent } from "@/components/ui/dropdown-menu";
import { Dialog, DialogHeader, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

import {
  Search,
  Filter,
  DollarSign,
  User,
  Calendar,
  CheckCircle,
  XCircle,
} from "lucide-react";

import { useState, useMemo } from "react";

// MOCK DATA – substitua pela API
const withdrawalsMock = [
  {
    id: 1,
    investorName: "João Pedro",
    value: 2200,
    status: "pending",
    description: "Retirada mensal - Janeiro",
    reference: "REF-09231",
    createdAt: "2025-01-05",
  },
  {
    id: 2,
    investorName: "Lucas Ribeiro",
    value: 1500,
    status: "completed",
    description: "Retirada mensal - Janeiro",
    reference: "REF-09232",
    createdAt: "2025-01-07",
  },
  {
    id: 3,
    investorName: "Marcos Vinícius",
    value: 3700,
    status: "pending",
    description: "Retirada programada",
    reference: "REF-09233",
    createdAt: "2025-01-09",
  }
];

export default function InvestorWithdrawalsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // FILTERING
  const filteredWithdrawals = useMemo(() => {
    return withdrawalsMock
      .filter((w) =>
        statusFilter === "all" ? true : w.status === statusFilter
      )
      .filter((w) =>
        searchTerm.length === 0
          ? true
          : JSON.stringify(w).toLowerCase().includes(searchTerm.toLowerCase())
      );
  }, [searchTerm, statusFilter]);

  // METRICS
  const totalWithdrawals = withdrawalsMock.length;
  const totalValue = withdrawalsMock.reduce((acc, w) => acc + w.value, 0);
  const pendingCount = withdrawalsMock.filter((w) => w.status === "pending").length;
  const completedCount = withdrawalsMock.filter((w) => w.status === "completed").length;

  return (
    <div className="space-y-6 fade-in">

      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Retiradas de Investidores</h1>
        <p className="text-muted-foreground">Gestão de retiradas programadas e aprovadas</p>
      </div>

      {/* CARDS */}
      <div className="grid gap-4 md:grid-cols-3">
        
        {/* Total de retiradas */}
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total de Retiradas</p>
              <p className="text-3xl font-bold">{totalWithdrawals}</p>
            </div>
            <User className="w-10 h-10 p-2 rounded-full bg-gray-100 dark:bg-gray-800" />
          </CardContent>
        </Card>

        {/* Valor total */}
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Valor Total</p>
              <p className="text-3xl font-bold">
                R$ {totalValue.toLocaleString("pt-BR")}
              </p>
            </div>
            <DollarSign className="w-10 h-10 p-2 rounded-full bg-gray-100 dark:bg-gray-800" />
          </CardContent>
        </Card>

        {/* Pendentes */}
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pendentes de Aprovação</p>
              <p className="text-3xl font-bold text-orange-600">{pendingCount}</p>
            </div>
            <XCircle className="w-10 h-10 p-2 rounded-full bg-orange-100 dark:bg-orange-900/20" />
          </CardContent>
        </Card>
      </div>

      {/* FILTER BAR */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-start md:items-center">

          {/* SEARCH */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por investidor, referência ou descrição..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* STATUS FILTER */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Filter className="w-4 h-4 mr-2" />
                Status:{" "}
                {statusFilter === "all"
                  ? "Todos"
                  : statusFilter === "pending"
                  ? "Pendente"
                  : "Concluído"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setStatusFilter("all")}>
                Todos
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("pending")}>
                Pendentes
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("completed")}>
                Concluídas
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardContent>
      </Card>

      {/* TABLE */}
      <Card>
        <CardHeader>
          <CardTitle>Solicitações de Retirada</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Investidor</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Referência</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredWithdrawals.map((w) => (
                  <TableRow
                    key={w.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => {
                      setSelectedWithdrawal(w);
                      setIsModalOpen(true);
                    }}
                  >
                    <TableCell>{new Date(w.createdAt).toLocaleDateString("pt-BR")}</TableCell>
                    <TableCell>{w.investorName}</TableCell>
                    <TableCell>R$ {w.value.toLocaleString("pt-BR")}</TableCell>
                    <TableCell>{w.reference}</TableCell>
                    <TableCell>
                      {w.status === "pending" ? (
                        <span className="text-orange-600 font-medium">Pendente</span>
                      ) : (
                        <span className="text-green-600 font-medium">Concluída</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}

                {filteredWithdrawals.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-6">
                      Nenhuma retirada encontrada.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* MODAL */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-lg">
          {selectedWithdrawal && (
            <>
              <DialogHeader>
                <DialogTitle>Detalhes da Retirada</DialogTitle>
                <DialogDescription>
                  <strong>Referência:</strong> {selectedWithdrawal.reference}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <p><strong>Investidor:</strong> {selectedWithdrawal.investorName}</p>
                <p><strong>Valor:</strong> R$ {selectedWithdrawal.value.toLocaleString("pt-BR")}</p>
                <p><strong>Status:</strong> {selectedWithdrawal.status === "pending" ? "Pendente" : "Concluída"}</p>
                <p><strong>Criado em:</strong> {new Date(selectedWithdrawal.createdAt).toLocaleDateString("pt-BR")}</p>
                <p><strong>Descrição:</strong> {selectedWithdrawal.description}</p>
              </div>

              <Button onClick={() => setIsModalOpen(false)}>Fechar</Button>
            </>
          )}
        </DialogContent>
      </Dialog>

    </div>
  );
}
