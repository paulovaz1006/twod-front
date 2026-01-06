'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ChevronUp, ChevronDown, ArrowUpDown, Globe, TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency, formatDate, formatMonth } from '@/lib/utils';
import { DateRange } from 'react-day-picker';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@radix-ui/react-tabs';
import { apiService } from '@/lib/api';
import { STATUS_TRANSLATIONS } from '@/lib/status-translations';

interface CurrencyRate {
  rate: number;
  change: number;
  trend: 'up' | 'down';
}

interface CurrencyRates {
  usd: CurrencyRate;
  eur: CurrencyRate;
}

interface GestorInvestimento {
  id: string;
  mes: string;
  gestor: {
    avatar?: string;
    nome: string;
  };
  moeda: 'USD' | 'BRL';
  investimento: number;
}

interface ContaInvestimento {
  id: string;
  mes: string;
  nomeConta: string;
  idConta: string;
  gestor: {
    avatar?: string;
    nome: string;
  };
  projeto: {
    avatar?: string;
    nome: string;
  };
  moeda: 'USD' | 'BRL';
  investimento: number;
}

// New table types
interface Withdrawal {
  id: any;
  date: any; // e.g. '01 Mai'
  value: number;
  round: any;
  status: any;
}

interface ResultMonth {
  id: string;
  mes: string;
  valor_inicial: number;
  rentabilidade: number;
  lucro_do_mes: number;
  retiradas: number;
  valor_final: number;
  referencia: string;
}
interface Patrimonial {
  id: string;
  mes: string;
  evolucao_patrimonial: number;
  lucro: number;
  retiradas: number;
  acumulado: number;
}

export default function TableInvestor() {
  const [loading, setLoading] = useState(true);

  const [dateRange] = useState<DateRange>({
    from: new Date(2024, 11, 1),
    to: new Date(2024, 11, 15),
  });

  const [currencyRates, setCurrencyRates] = useState<CurrencyRates>({
    usd: { rate: 5.42, change: 0.12, trend: 'up' },
    eur: { rate: 5.89, change: -0.08, trend: 'down' },
  });


  const [contasData, setContasData] = useState<ContaInvestimento[]>([]);
  const [withdrawalsData, setWithdrawalsData] = useState<Withdrawal[]>([]);
  const [resultMonthData, setResultMonthData] = useState<ResultMonth[]>([]);
  const [patrimonialData, setPatrimonialData] = useState<Patrimonial[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const [dep, wit, res, pat]: any = await Promise.all([
          apiService.getDeposits(),
          apiService.getWithdrawals(),
          apiService.getResultMonth(),
          apiService.getPatrimonial(),
        ]);

        setContasData(dep);
        setWithdrawalsData(wit);
        setResultMonthData(res);
        setPatrimonialData(pat);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);
  // sorting states for each table
  const [sortColumnConta, setSortColumnConta] = useState<keyof ContaInvestimento>('mes');
  const [sortDirectionConta, setSortDirectionConta] = useState<'asc' | 'desc'>('asc');

  const [sortColumnWithdrawal, setSortColumnWithdrawal] = useState<keyof Withdrawal>('date');
  const [sortDirectionWithdrawal, setSortDirectionWithdrawal] = useState<'asc' | 'desc'>('asc');

  const [sortColumnResult, setSortColumnResult] = useState<keyof ResultMonth>('mes');
  const [sortDirectionResult, setSortDirectionResult] = useState<'asc' | 'desc'>('asc');

  const [sortColumnPatr, setSortColumnPatr] = useState<keyof Patrimonial>('mes');
  const [sortDirectionPatr, setSortDirectionPatr] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  // handlers
  const handleSortConta = (column: keyof ContaInvestimento) => {
    if (sortColumnConta === column) {
      setSortDirectionConta(sortDirectionConta === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumnConta(column);
      setSortDirectionConta('asc');
    }
  };

  const handleSortWithdrawal = (column: keyof Withdrawal) => {
    if (sortColumnWithdrawal === column) {
      setSortDirectionWithdrawal(sortDirectionWithdrawal === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumnWithdrawal(column);
      setSortDirectionWithdrawal('asc');
    }
  };

  const handleSortResult = (column: keyof ResultMonth) => {
    if (sortColumnResult === column) {
      setSortDirectionResult(sortDirectionResult === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumnResult(column);
      setSortDirectionResult('asc');
    }
  };

  const handleSortPatr = (column: keyof Patrimonial) => {
    if (sortColumnPatr === column) {
      setSortDirectionPatr(sortDirectionPatr === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumnPatr(column);
      setSortDirectionPatr('asc');
    }
  };

  const getSortIcon = (column: string, currentColumn: string, direction: 'asc' | 'desc') => {
    if (column === currentColumn) {
      return direction === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />;
    }
    return <ArrowUpDown className="w-3 h-3" />;
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();

  // sorted copies
  const sortedContas: any = [...contasData].sort((a, b) => {
    let aVal: any = (a as any)[sortColumnConta];
    let bVal: any = (b as any)[sortColumnConta];

    if (sortColumnConta === 'gestor') {
      aVal = a.gestor.nome;
      bVal = b.gestor.nome;
    }
    if (sortColumnConta === 'projeto') {
      aVal = a.projeto.nome;
      bVal = b.projeto.nome;
    }

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortDirectionConta === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }

    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDirectionConta === 'asc' ? aVal - bVal : bVal - aVal;
    }

    return 0;
  });

  const sortedWithdrawals = [...withdrawalsData].sort((a, b) => {
    let aVal: any = (a as any)[sortColumnWithdrawal];
    let bVal: any = (b as any)[sortColumnWithdrawal];

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortDirectionWithdrawal === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDirectionWithdrawal === 'asc' ? aVal - bVal : bVal - aVal;
    }
    return 0;
  });

  const sortedResults = [...resultMonthData].sort((a, b) => {
    let aVal: any = (a as any)[sortColumnResult];
    let bVal: any = (b as any)[sortColumnResult];

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortDirectionResult === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDirectionResult === 'asc' ? aVal - bVal : bVal - aVal;
    }
    return 0;
  });

  const sortedPatr = [...patrimonialData].sort((a, b) => {
    let aVal: any = (a as any)[sortColumnPatr];
    let bVal: any = (b as any)[sortColumnPatr];

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortDirectionPatr === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDirectionPatr === 'asc' ? aVal - bVal : bVal - aVal;
    }
    return 0;
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        <div className="h-32 bg-muted rounded loading-skeleton" />
        <div className="h-96 bg-muted rounded loading-skeleton" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="deposit" className="space-y-4">
        <TabsList className="flex gap-2 bg-[#0d1117] p-1 rounded-lg">
          <TabsTrigger
            value="deposit"
            className="data-[state=active]:bg-[#1a1f25] data-[state=active]:text-white px-4 py-2 rounded-md text-sm text-gray-300 hover:bg-[#161b22] transition"
          >
            Depósito
          </TabsTrigger>
          <TabsTrigger
            value="withdraw"
            className="data-[state=active]:bg-[#1a1f25] data-[state=active]:text-white px-4 py-2 rounded-md text-sm text-gray-300 hover:bg-[#161b22] transition"
          >
            Retirada
          </TabsTrigger>
          <TabsTrigger
            value="result_month"
            className="data-[state=active]:bg-[#1a1f25] data-[state=active]:text-white px-4 py-2 rounded-md text-sm text-gray-300 hover:bg-[#161b22] transition"
          >
            Resultado mensal
          </TabsTrigger>
          <TabsTrigger
            value="patrimonial"
            className="data-[state=active]:bg-[#1a1f25] data-[state=active]:text-white px-4 py-2 rounded-md text-sm text-gray-300 hover:bg-[#161b22] transition"
          >
            Evolução Patrimonial
          </TabsTrigger>
        </TabsList>

        {/* DEPÓSITO (contas) - existente */}
        <TabsContent value="deposit" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Globe className="w-5 h-5" />
                  <span>Depósitos</span>
                </CardTitle>
              </div>
            </CardHeader>

            <CardContent>
              <div className="w-full overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortConta('mes')}>
                        <div className="flex items-center space-x-1">
                          <span>Data</span>
                          {getSortIcon('mes', sortColumnConta, sortDirectionConta)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortConta('nomeConta')}>
                        <div className="flex items-center space-x-1">
                          <span>Valor</span>
                          {getSortIcon('nomeConta', sortColumnConta, sortDirectionConta)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortConta('idConta')}>
                        <div className="flex items-center space-x-1">
                          <span>Rodada</span>
                          {getSortIcon('idConta', sortColumnConta, sortDirectionConta)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortConta('gestor')}>
                        <div className="flex items-center space-x-1">
                          <span>Status</span>
                          {getSortIcon('gestor', sortColumnConta, sortDirectionConta)}
                        </div>
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {sortedContas.map((conta: any) => (
                      <TableRow key={conta.id} className="hover:bg-muted/50">
                        <TableCell className="font-medium">{formatMonth(conta.date)}</TableCell>

                        <TableCell className="font-medium">{conta.value}</TableCell>

                        <TableCell>
                          <code className="bg-muted px-2 py-1 rounded text-xs font-mono">{conta.round.round}</code>
                        </TableCell>

                        <TableCell>
                         {STATUS_TRANSLATIONS[conta.status.status]}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* RETIRADAS */}
        <TabsContent value="withdraw" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Retiradas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortWithdrawal('date')}>
                        <div className="flex items-center space-x-1">
                          <span>DATA</span>
                          {getSortIcon('data', sortColumnWithdrawal, sortDirectionWithdrawal)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortWithdrawal('value')}>
                        <div className="flex items-center space-x-1">
                          <span>VALOR</span>
                          {getSortIcon('valor', sortColumnWithdrawal, sortDirectionWithdrawal)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortWithdrawal('round')}>
                        <div className="flex items-center space-x-1">
                          <span>REFERENCIA</span>
                          {getSortIcon('referencia', sortColumnWithdrawal, sortDirectionWithdrawal)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortWithdrawal('status')}>
                        <div className="flex items-center space-x-1">
                          <span>STATUS</span>
                          {getSortIcon('status', sortColumnWithdrawal, sortDirectionWithdrawal)}
                        </div>
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {sortedWithdrawals.map((w) => (
                      <TableRow key={w.id} className="hover:bg-muted/50">
                        <TableCell>{formatDate(w.date)}</TableCell>
                        <TableCell>{formatCurrency(w.value)}</TableCell>
                        <TableCell>
                          <code className="bg-muted px-2 py-1 rounded text-xs font-mono">{w.round.round}</code>
                        </TableCell>
                        <TableCell>{STATUS_TRANSLATIONS[w.status.status]}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* RESULTADO MÊS */}
        <TabsContent value="result_month" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Resultado Mensal</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortResult('mes')}>
                        <div className="flex items-center space-x-1">
                          <span>MÊS</span>
                          {getSortIcon('mes', sortColumnResult, sortDirectionResult)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortResult('valor_final')}>
                        <div className="flex items-center space-x-1">
                          <span>VALOR INICIAL</span>
                          {getSortIcon('valorInicial', sortColumnResult, sortDirectionResult)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortResult('rentabilidade')}>
                        <div className="flex items-center space-x-1">
                          <span>RENTABILIDADE %</span>
                          {getSortIcon('rentabilidade', sortColumnResult, sortDirectionResult)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortResult('lucro_do_mes')}>
                        <div className="flex items-center space-x-1">
                          <span>LUCRO ($)</span>
                          {getSortIcon('lucro', sortColumnResult, sortDirectionResult)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortResult('retiradas')}>
                        <div className="flex items-center space-x-1">
                          <span>RETIRADAS</span>
                          {getSortIcon('retiradas', sortColumnResult, sortDirectionResult)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortResult('valor_final')}>
                        <div className="flex items-center space-x-1">
                          <span>VALOR FINAL</span>
                          {getSortIcon('valorFinal', sortColumnResult, sortDirectionResult)}
                        </div>
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {sortedResults.map((r) => (
                      <TableRow key={r.id} className="hover:bg-muted/50">
                        <TableCell>{r.mes}</TableCell>
                        <TableCell>{formatCurrency(r.valor_inicial)}</TableCell>
                        <TableCell>{r.rentabilidade}%</TableCell>
                        <TableCell>{formatCurrency(r.lucro_do_mes)}</TableCell>
                        <TableCell>{formatCurrency(r.retiradas)}</TableCell>
                        <TableCell>{formatCurrency(r.valor_final)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* EVOLUÇÃO PATRIMONIAL */}
        <TabsContent value="patrimonial" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Evolução Patrimonial</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortPatr('mes')}>
                        <div className="flex items-center space-x-1">
                          <span>mês</span>
                          {getSortIcon('mes', sortColumnPatr, sortDirectionPatr)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortPatr('evolucao_patrimonial')}>
                        <div className="flex items-center space-x-1">
                          <span>evolucao patrimonial</span>
                          {getSortIcon('evolucaoPatrimonial', sortColumnPatr, sortDirectionPatr)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortPatr('lucro')}>
                        <div className="flex items-center space-x-1">
                          <span>lucro</span>
                          {getSortIcon('lucro', sortColumnPatr, sortDirectionPatr)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortPatr('retiradas')}>
                        <div className="flex items-center space-x-1">
                          <span>retirada</span>
                          {getSortIcon('retirada', sortColumnPatr, sortDirectionPatr)}
                        </div>
                      </TableHead>

                      <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSortPatr('acumulado')}>
                        <div className="flex items-center space-x-1">
                          <span>acumulado</span>
                          {getSortIcon('acumulado', sortColumnPatr, sortDirectionPatr)}
                        </div>
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {sortedPatr.map((p) => (
                      <TableRow key={p.id} className="hover:bg-muted/50">
                        <TableCell>{p.mes}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {p.evolucao_patrimonial > 0 ? (
                              <TrendingUp className="w-4 h-4 text-green-500" />
                            ) : p.evolucao_patrimonial < 0 ? (
                              <TrendingDown className="w-4 h-4 text-red-500" />
                            ) : (
                              <ArrowUpDown className="w-4 h-4 text-gray-500" />
                            )}
                            <span className={
                              p.evolucao_patrimonial > 0 
                                ? 'text-green-500' 
                                : p.evolucao_patrimonial < 0 
                                ? 'text-red-500' 
                                : 'text-gray-500'
                            }>
                              {formatCurrency(p.evolucao_patrimonial)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>{formatCurrency(p.lucro)}</TableCell>
                        <TableCell>{formatCurrency(p.retiradas)}</TableCell>
                        <TableCell>{formatCurrency(p.acumulado)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
