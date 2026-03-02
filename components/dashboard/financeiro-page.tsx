'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { Progress } from '@/components/ui/progress';
import {
  DollarSign,
  Euro,
  TrendingUp,
  TrendingDown,
  Copy,
  Eye,
  EyeOff,
  CheckCircle,
  CreditCard,
  Receipt,
  MoreHorizontal,
  Plus,
  Building,
  Users,
  Briefcase,
  PiggyBank,
  Target,
  BarChart3,
  Trash,
  Edit,
  AlertTriangle,
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { formatCurrency, formatPercentage } from '@/lib/utils';
import {
  apiService,
  type FinanceCompanyInfo,
  type FinanceExpense,
  type FinanceGoal,
  type FinanceGrossValues,
  type FinanceManagerRow,
} from '@/lib/api';
import { toast } from 'sonner';

interface CurrencyRate {
  rate: number;
  change: number;
  trend: 'up' | 'down';
}

interface CurrencyRates {
  usd: CurrencyRate;
  eur: CurrencyRate;
}

interface ExpenseFormData {
  expense_type_id: string;
  title: string;
  amount: string;
  referenceMonth: string;
  description: string;
}

const EMPTY_COMPANY_DATA: FinanceCompanyInfo = {
  id: 'company-0',
  company: {
    avatarUrl: '',
    name: '',
  },
  revenue: 0,
  investment: 0,
  profit: 0,
  commissions: 0,
  contingency: 0,
  roi: 0,
  revshare: 0,
  hidden: false,
};

export default function FinanceiroPage() {
      // Estado para valores absolutos do fechamento
      const [dashboardValues, setDashboardValues] = useState<any>(null);
    const [expenseTypes, setExpenseTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));

  const [sortColumn, setSortColumn] = useState<string>('manager.name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const [currencyRates, setCurrencyRates] = useState<CurrencyRates>({
    usd: { rate: 5.42, change: 0.12, trend: 'up' },
    eur: { rate: 5.89, change: -0.08, trend: 'down' },
  });

  // expensesData agora é um objeto: { [categoria]: Expense[] }
  const [expensesData, setExpensesData] = useState<Record<string, any[]>>({});
  const [expenseForm, setExpenseForm] = useState<ExpenseFormData>({
    expense_type_id: '',
    title: '',
    amount: '',
    referenceMonth: '',
    description: '',
  });

  const [managersData, setManagersData] = useState<FinanceManagerRow[]>([]);
  const [companyData, setCompanyData] =
    useState<FinanceCompanyInfo>(EMPTY_COMPANY_DATA);
  const [grossValues, setGrossValues] = useState<FinanceGrossValues | null>(
    null
  );
  const [financeGoal, setFinanceGoal] = useState<FinanceGoal>({
    roi_percentage: 0,
    target_percentage: 150,
    id: 0, // Adiciona id para meta
  });

  const monthOptions: Array<{ value: string; label: string }> = [
    { value: 'january', label: 'Janeiro' },
    { value: 'february', label: 'Fevereiro' },
    { value: 'march', label: 'Março' },
    { value: 'april', label: 'Abril' },
    { value: 'may', label: 'Maio' },
    { value: 'june', label: 'Junho' },
    { value: 'july', label: 'Julho' },
    { value: 'august', label: 'Agosto' },
    { value: 'september', label: 'Setembro' },
    { value: 'october', label: 'Outubro' },
    { value: 'november', label: 'Novembro' },
    { value: 'december', label: 'Dezembro' },
  ];

  useEffect(() => {
        // Busca tipos de gasto
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/finance/expense-types`, {
          method: 'GET',
          headers: {
            'authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
        })
          .then(res => res.json())
          .then(data => setExpenseTypes(data))
          .catch(() => setExpenseTypes([]));
    let isActive = true;

    const loadFinanceData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [year, month] = selectedMonth.split('-').map(Number);
        const monthStart = new Date(year, month - 1, 1);
        const monthEnd = new Date(year, month, 0);
        const monthDateRange = { from: monthStart, to: monthEnd };

        const [monthlyClosing, dashboardData] = await Promise.all([
          apiService.getFinanceMonthlyClosingByMonth(month),
          apiService.getFinanceDashboardValues(month),
        ]);
        // GET expenses from new API
        const allExpenses = await apiService.getFinanceExpenses(month);
        if (!isActive) return;
        setManagersData(monthlyClosing || []);
        // setCompanyData(companyInfo || EMPTY_COMPANY_DATA);
        setExpensesData(allExpenses || []);
        setGrossValues(dashboardData || null);
        console.log("dashboardData", dashboardData)
        setDashboardValues(dashboardData || null);
        // Atualiza o id da meta com o id retornado de dashboardValues
        if (dashboardData && dashboardData.id) {
          setFinanceGoal((prev) => ({ ...prev, id: dashboardData.id }));
        }
      } catch (err) {
        if (!isActive) return;
        console.error('Error loading finance data:', err);
        setError('Erro ao carregar dados financeiros');
        toast.error('Erro ao carregar dados', {
          description: 'Nao foi possivel carregar os dados financeiros',
        });
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadFinanceData();

    return () => {
      isActive = false;
    };
  }, [selectedMonth]);

  useEffect(() => {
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
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  console.log(expensesData)

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'closed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'paid':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'inactive':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'closed':
        return 'Finalizado';
      case 'pending':
        return 'Pendente';
      case 'paid':
        return 'Pago';
      case 'active':
        return 'Ativo';
      case 'inactive':
        return 'Inativo';
      default:
        return status;
    }
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (column: string) => {
    if (sortColumn === column) {
      return sortDirection === 'asc' ? (
        <ChevronUp className="w-3 h-3" />
      ) : (
        <ChevronDown className="w-3 h-3" />
      );
    }
    return <ArrowUpDown className="w-3 h-3" />;
  };

  // Function to get nested property value
  const getNestedValue = (obj: any, path: string) => {
    return path.split('.').reduce((prev, curr) => {
      return prev ? prev[curr] : null;
    }, obj);
  };

  // Sort managers data
  const sortedManagers = [...managersData].sort((a, b) => {
    const aValue = getNestedValue(a, sortColumn);
    const bValue = getNestedValue(b, sortColumn);

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }

    return 0;
  });

  const handleCopyPayoneer = async (payoneer: string) => {
    try {
      await navigator.clipboard.writeText(payoneer);
      toast.success('Payoneer copiado para a área de transferência!');
    } catch (error) {
      toast.error('Erro ao copiar Payoneer');
    }
  };

  const handleManagerAction = (action: string, managerId: string) => {
    switch (action) {
      case 'hide':
        setManagersData((prev) =>
          prev.map((g) =>
            g.id === managerId ? { ...g, hidden: !g.hidden } : g
          )
        );
        toast.success('Linha ocultada temporariamente');
        break;
      case 'close':
        setManagersData((prev) =>
          prev.map((g) =>
            g.id === managerId ? { ...g, status: 'closed' } : g
          )
        );
        toast.success('Marcado como finalizado');
        break;
      case 'pay':
        setManagersData((prev) =>
          prev.map((g) => (g.id === managerId ? { ...g, status: 'paid' } : g))
        );
        toast.success('Pagamento informado com sucesso');
        break;
      default:
        toast.info(`Ação "${action}" executada`);
    }
  };

  const handleExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseForm.expense_type_id || !expenseForm.title || !expenseForm.amount || !expenseForm.referenceMonth) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }
    try {
      // Corrige para ISO 8601 (yyyy-MM-dd)
      let isoMonth = '';
      if (expenseForm.referenceMonth) {
        const monthMap: { [key: string]: number } = {
          january: 1,
          february: 2,
          march: 3,
          april: 4,
          may: 5,
          june: 6,
          july: 7,
          august: 8,
          september: 9,
          october: 10,
          november: 11,
          december: 12,
        };
        const year = new Date().getFullYear();
        const monthNum = monthMap[expenseForm.referenceMonth];
        isoMonth = `${year}-${String(monthNum).padStart(2, '0')}-01`;
      }
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/finance/expenses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({
          expense_type_id: expenseForm.expense_type_id, // Corrigido para expense_type
          title: expenseForm.title,
          amount: parseFloat(expenseForm.amount),
          referenceMonth: isoMonth,
        }),
      });
      if (!res.ok) throw new Error('Erro ao inserir gasto');
      const created = await res.json();
      
      // Recarregar gastos após criar com sucesso
      const [year, month] = selectedMonth.split('-').map(Number);
      const updatedExpenses = await apiService.getFinanceExpenses(month);
      setExpensesData(updatedExpenses || {});
      
      setExpenseForm({
        expense_type_id: '',
        title: '',
        amount: '',
        referenceMonth: '',
        description: '',
      });
      toast.success('Gasto inserido com sucesso!');
    } catch (error) {
      toast.error('Erro ao inserir gasto');
    }
  };

  const handleExpenseAction = (action: string, expenseId: string) => {
    switch (action) {
      case 'remove':
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/finance/expenses/${expenseId}`, {
          method: 'DELETE',
          headers: {
            'authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
        }).then(() => {
          toast.success('Gasto removido com sucesso');
        }).catch(() => toast.error('Erro ao remover gasto'));
        break;
      case 'edit':
        // Implementar edição (PUT)
        break;
      default:
        toast.info(`Ação "${action}" executada`);
    }
  };

  const handleUpdateGoal = async () => {
    const value = window.prompt(
      'Nova meta de ROI (%)',
      financeGoal.target_percentage.toString()
    );

    if (!value) return;

    const parsed = Number(value.replace(',', '.'));

    if (Number.isNaN(parsed)) {
      toast.error('Valor inválido');
      return;
    }

    try {
      // PATCH para /finance/monthly-closing/meta
      const [year, month] = selectedMonth.split('-').map(Number);
      await apiService.updateFinanceMeta({
        roiTarget: parsed,
        month: month,
        companyName: 'twod',
      });

      setDashboardValues((prev: any) => ({
        ...(prev || {}),
        roi_target: parsed,
      }));

      const refreshedDashboardValues =
        await apiService.getFinanceDashboardValues(month);

      if (refreshedDashboardValues) {
        setDashboardValues((prev: any) => ({
          ...(prev || {}),
          ...refreshedDashboardValues,
          roi_target: parsed,
        }));
      } else {
        setDashboardValues((prev: any) => ({
          ...(prev || {}),
          roi_target: parsed,
        }));
      }

      setFinanceGoal((prev) => ({
        ...prev,
        target_percentage: parsed,
      }));
      toast.success('Meta atualizada');
    } catch (error) {
      toast.error('Erro ao atualizar meta');
    }
  };

  const getExpensesByType = (type: string) => {
    
    // Se expensesData for um objeto agrupado por categoria
    if (typeof expensesData === 'object' && !Array.isArray(expensesData)) {
      // type pode ser o nome da categoria
      return expensesData[type] || [];
    }
    // fallback para array vazio
    return [];
  };

  const getTotalExpensesByType = (type: FinanceExpense['type']) => {
    return getExpensesByType(type)
      .filter((g) => g.status === 'active')
      .reduce((total, g) => total + g.amount, 0);
  };

  // Usar valores do endpoint getFinanceDashboardValues
  const totalRevenueFromManagers = dashboardValues?.total_revenue ?? 0;
  const totalInvestmentFromManagers = dashboardValues?.total_investment ?? 0;
  const totalComissionsFromManagers = dashboardValues?.total_commission ?? 0;
  const totalFixedExpenses = dashboardValues?.fixed_expenses ?? 0;
  const totalPayrollExpenses = dashboardValues?.employee_expenses ?? 0;
  const totalExtraExpenses = dashboardValues?.extra_expenses ?? 0;
  const netProfit = dashboardValues?.net_profit ?? 0;
  const roiEmpresa = dashboardValues?.roi_percentage ?? 0;

  // Meta de ROI
  const metaRoi =
    dashboardValues &&
    typeof dashboardValues.roi_target === 'number' &&
    dashboardValues.roi_target > 0
      ? dashboardValues.roi_target
      : financeGoal.target_percentage;
 

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded loading-skeleton w-64" />
        <div className="h-32 bg-muted rounded loading-skeleton" />
        <div className="h-96 bg-muted rounded loading-skeleton" />
      </div>
    );
  }

  console.log(expensesData["Fixed Expenses"])
  if (error) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Erro ao carregar dados</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Financeiro</h1>
          <p className="text-muted-foreground">
            Gestão financeira completa e fechamento mensal
          </p>
        </div>
      </div>

      {/* Filters and Currency */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        {/* Month Filter */}
        <div className="w-[240px]">
          <Input
            type="month"
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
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

      {/* Fechamento Mensal Table */}
      <Card>
        <CardHeader>
          <CardTitle>Fechamento Mensal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('manager.name')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Gestor</span>
                      {getSortIcon('manager.name')}
                    </div>
                  </TableHead>
                  {/* <TableHead>Projetos</TableHead> */}
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('revenue')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Receita</span>
                      {getSortIcon('revenue')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('investment')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Investimento</span>
                      {getSortIcon('investment')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('profit')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Lucro</span>
                      {getSortIcon('profit')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('commission')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Comissão</span>
                      {getSortIcon('commission')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('roi')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>ROI</span>
                      {getSortIcon('roi')}
                    </div>
                  </TableHead>
                  {/* <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('payoneer')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Payoneer</span>
                      {getSortIcon('payoneer')}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Status</span>
                      {getSortIcon('status')}
                    </div>
                  </TableHead>
                  <TableHead className="w-[120px]">Ações</TableHead> */}
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedManagers.map((manager) => (
                  <TableRow
                    key={manager.id}
                    className={cn(
                      'hover:bg-muted/50',
                      manager.hidden && 'opacity-30 blur-sm'
                    )}
                  >
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage
                            src={manager.manager.avatarUrl}
                            alt={manager.manager.name}
                          />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {getInitials(manager.manager.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{manager.manager.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {manager.manager.role}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    {/* <TableCell>
                      <div className="flex -space-x-2">
                        {manager.projects.slice(0, 3).map((project) => (
                          <div
                            key={project.id}
                            className="w-8 h-8 rounded-full border-2 border-background overflow-hidden"
                            title={project.name}
                          >
                            {project.thumbnailUrl ? (
                              <img
                                src={project.thumbnailUrl}
                                alt={project.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                                {project.name.charAt(0)}
                              </div>
                            )}
                          </div>
                        ))}
                        {manager.projects.length > 3 && (
                          <div className="w-8 h-8 rounded-full border-2 border-background bg-muted flex items-center justify-center text-xs font-medium">
                            +{manager.projects.length - 3}
                          </div>
                        )}
                      </div>
                    </TableCell> */}
                    <TableCell className="text-green-600 font-medium">
                      {formatCurrency(manager.revenue)}
                    </TableCell>
                    <TableCell className="text-red-600 font-medium">
                      {formatCurrency(manager.investment)}
                    </TableCell>
                    <TableCell className="text-blue-600 font-medium">
                      {formatCurrency(manager.profit)}
                    </TableCell>
                    <TableCell className="text-orange-600 font-medium">
                      {formatCurrency(manager.commission)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          manager.roi >= 150
                            ? 'bg-green-100 text-green-800'
                            : manager.roi >= 100
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }
                      >
                        {formatPercentage(manager.roi)}
                      </Badge>
                    </TableCell>
                    {/* <TableCell>
                      <div className="flex items-center space-x-2">
                        <code className="bg-muted px-2 py-1 rounded text-sm font-mono">
                          {manager.payoneer}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyPayoneer(manager.payoneer)}
                          className="h-8 w-8 p-0"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(manager.status)}>
                        {getStatusLabel(manager.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() =>
                              handleManagerAction('hide', manager.id)
                            }
                          >
                            {manager.hidden ? (
                              <Eye className="mr-2 h-4 w-4" />
                            ) : (
                              <EyeOff className="mr-2 h-4 w-4" />
                            )}
                            {manager.hidden ? 'Mostrar linha' : 'Esconder linha'}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              handleManagerAction('close', manager.id)
                            }
                          >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Marcar como finalizado
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              handleManagerAction('pay', manager.id)
                            }
                          >
                            <CreditCard className="mr-2 h-4 w-4" />
                            Informar pagamento realizado
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell> */}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Empresa Section */}
      {/* <Card>
        <CardHeader>
          <CardTitle>Informações da Empresa</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[200px]">Empresa</TableHead>
                  <TableHead className="w-[120px]">Receita</TableHead>
                  <TableHead className="w-[120px]">Investimento</TableHead>
                  <TableHead className="w-[120px]">Lucro</TableHead>
                  <TableHead className="w-[120px]">Comissões</TableHead>
                  <TableHead className="w-[120px]">Contingência</TableHead>
                  <TableHead className="w-[100px]">ROI</TableHead>
                  <TableHead className="w-[120px]">Revshare</TableHead>
                   <TableHead className="w-[100px]">Ações</TableHead> 
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow
                  className={cn(
                    'hover:bg-muted/50',
                    companyData.hidden && 'opacity-30 blur-sm'
                  )}
                >
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage
                          src={companyData.company.avatarUrl}
                          alt={companyData.company.name}
                        />
                        <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                          {getInitials(companyData.company.name || 'Empresa')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-lg">
                          {companyData.company.name || 'Empresa'}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-green-600 font-medium text-lg">
                    {formatCurrency(companyData.revenue)}
                  </TableCell>
                  <TableCell className="text-red-600 font-medium text-lg">
                    {formatCurrency(companyData.investment)}
                  </TableCell>
                  <TableCell className="text-blue-600 font-medium text-lg">
                    {formatCurrency(companyData.profit)}
                  </TableCell>
                  <TableCell className="text-orange-600 font-medium text-lg">
                    {formatCurrency(companyData.commissions)}
                  </TableCell>
                  <TableCell className="text-purple-600 font-medium text-lg">
                    {formatCurrency(companyData.contingency)}
                  </TableCell>
                  <TableCell>
                    <Badge className="text-lg px-3 py-1 bg-green-100 text-green-800">
                      {formatPercentage(companyData.roi)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-indigo-600 font-medium text-lg">
                    {formatCurrency(companyData.revshare)}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      <EyeOff className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card> */}

      {/* Inserir Gasto Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>Inserir Gasto</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleExpenseSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="tipo">Tipo *</Label>
                <Select
                  value={expenseForm.expense_type_id}
                  onValueChange={(value) =>
                    setExpenseForm((prev) => ({ ...prev, expense_type_id: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {expenseTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        <div className="flex items-center space-x-2">
                          {type.name.includes('Fixed') && <Building className="w-4 h-4" />}
                          {type.name.includes('Employee') && <Users className="w-4 h-4" />}
                          {type.name.includes('Extra') && <Briefcase className="w-4 h-4" />}
                          <span>{type.name}</span>
                        </div>
                        <div className="text-xs text-muted-foreground">{type.description}</div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="titulo">Título *</Label>
                <Input
                  id="titulo"
                  value={expenseForm.title}
                  onChange={(e) =>
                    setExpenseForm((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  placeholder="Digite o título do gasto"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="valor">Valor *</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="valor"
                    type="number"
                    step="0.01"
                    value={expenseForm.amount}
                    onChange={(e) =>
                      setExpenseForm((prev) => ({
                        ...prev,
                        amount: e.target.value,
                      }))
                    }
                    placeholder="0,00"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="mes">Mês de referência *</Label>
                <Select
                  value={expenseForm.referenceMonth}
                  onValueChange={(value) =>
                    setExpenseForm((prev) => ({ ...prev, referenceMonth: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o mês" />
                  </SelectTrigger>
                  <SelectContent>
                    {monthOptions.map((month) => (
                      <SelectItem key={month.value} value={month.value}>
                        {month.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição</Label>
              <Textarea
                id="descricao"
                value={expenseForm.description}
                onChange={(e) =>
                  setExpenseForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Observações sobre o gasto..."
                rows={3}
              />
            </div>

            <Button type="submit" className="w-full md:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Enviar
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Gastos Tables */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* {expensesData.map(item => {console.log(item); return true})} */}
        {/* Gastos Fixos */}
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Building className="w-5 h-5" />
                <span>Gastos Fixos</span>
              </div>
              <Badge variant="outline">
                {formatCurrency(totalFixedExpenses)}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expensesData["Fixed Expenses"]?.map((expense) => (
                <div key={expense.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">{expense.title}</h4>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleExpenseAction('toggle-status', expense.id)
                        }
                        className="h-6 w-6 p-0"
                      >
                        {expense.status === 'active' ? (
                          <EyeOff className="w-3 h-3" />
                        ) : (
                          <Eye className="w-3 h-3" />
                        )}
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-red-600"
                          >
                            <Trash className="w-3 h-3" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover Gasto</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja remover este gasto? Esta
                              ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                handleExpenseAction('remove', expense.id)
                              }
                            >
                              Remover
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {expense.note}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-green-600">
                      {formatCurrency(expense.amount)}
                    </span>
                    <Badge className={getStatusColor(expense.status)}>
                      {getStatusLabel(expense.status)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Gastos com Funcionários */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>Gastos com Funcionários</span>
              </div>
              <Badge variant="outline">
                {formatCurrency(totalPayrollExpenses)}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expensesData["Employee Expenses"]?.map((expense) => (
                <div key={expense.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">{expense.title}</h4>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleExpenseAction('toggle-status', expense.id)
                        }
                        className="h-6 w-6 p-0"
                      >
                        {expense.status === 'active' ? (
                          <EyeOff className="w-3 h-3" />
                        ) : (
                          <Eye className="w-3 h-3" />
                        )}
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-red-600"
                          >
                            <Trash className="w-3 h-3" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover Gasto</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja remover este gasto? Esta
                              ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                handleExpenseAction('remove', expense.id)
                              }
                            >
                              Remover
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {expense.note}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-blue-600">
                      {formatCurrency(expense.amount)}
                    </span>
                    <Badge className={getStatusColor(expense.status)}>
                      {getStatusLabel(expense.status)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Gastos Extras */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Briefcase className="w-5 h-5" />
                <span>Gastos Extras</span>
              </div>
              <Badge variant="outline">
                {formatCurrency(totalExtraExpenses)}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expensesData["Extra Expenses"]?.map((expense) => (
                <div key={expense.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">{expense.title}</h4>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleExpenseAction('toggle-status', expense.id)
                        }
                        className="h-6 w-6 p-0"
                      >
                        {expense.status === 'active' ? (
                          <EyeOff className="w-3 h-3" />
                        ) : (
                          <Eye className="w-3 h-3" />
                        )}
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-red-600"
                          >
                            <Trash className="w-3 h-3" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover Gasto</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja remover este gasto? Esta
                              ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                handleExpenseAction('remove', expense.id)
                              }
                            >
                              Remover
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {expense.note}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-purple-600">
                      {formatCurrency(expense.amount)}
                    </span>
                    <Badge className={getStatusColor(expense.status)}>
                      {getStatusLabel(expense.status)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Valores Brutos Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <div className="flex items-center space-x-3">
              <Avatar className="h-12 w-12">
                <AvatarImage
                  src={companyData.company.avatarUrl}
                  alt={companyData.company.name}
                />
                <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                  {getInitials(companyData.company.name || 'Empresa')}
                </AvatarFallback>
              </Avatar>
              <div>
                <span className="text-xl">
                  {companyData.company.name || 'Empresa'}
                </span>
                <Badge className="ml-3 bg-blue-100 text-blue-800">
                  Fechamento
                </Badge>
              </div>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Valores Absolutos */}
          <div>
            <h3 className="text-lg font-semibold mb-4">
              Valores absolutos lançados no fechamento
            </h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-green-700 dark:text-green-300">
                    Receita
                  </span>
                  <Receipt className="w-4 h-4 text-green-600" />
                </div>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(totalRevenueFromManagers)}
                </p>
              </div>

              <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-red-700 dark:text-red-300">
                    Investimento
                  </span>
                  <DollarSign className="w-4 h-4 text-red-600" />
                </div>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(totalInvestmentFromManagers)}
                </p>
              </div>

              <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-orange-700 dark:text-orange-300">
                    Comissões Pagas
                  </span>
                  <CreditCard className="w-4 h-4 text-orange-600" />
                </div>
                <p className="text-2xl font-bold text-orange-600">
                  {formatCurrency(totalComissionsFromManagers)}
                </p>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Gastos Fixos
                  </span>
                  <Building className="w-4 h-4 text-gray-600" />
                </div>
                <p className="text-2xl font-bold text-gray-600">
                  {formatCurrency(totalFixedExpenses)}
                </p>
              </div>

              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                    Gastos com Funcionários
                  </span>
                  <Users className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(totalPayrollExpenses)}
                </p>
              </div>

              <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
                    Gastos Extras
                  </span>
                  <Briefcase className="w-4 h-4 text-purple-600" />
                </div>
                <p className="text-2xl font-bold text-purple-600">
                  {formatCurrency(totalExtraExpenses)}
                </p>
              </div>

              {/* <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-yellow-700 dark:text-yellow-300">
                    Contingência
                  </span>
                  <PiggyBank className="w-4 h-4 text-yellow-600" />
                </div>
                <p className="text-2xl font-bold text-yellow-600">
                  {formatCurrency(dashboardValues?.contingencia ?? 0)}
                </p>
              </div> */}

              {/* <div className="p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-teal-700 dark:text-teal-300">
                    Andhy
                  </span>
                  <AlertTriangle className="w-4 h-4 text-teal-600" />
                </div>
                <p className="text-2xl font-bold text-teal-600">
                  {formatCurrency(dashboardValues?.andhy ?? 0)}
                </p>
              </div> */}

            
            </div>

            {/* Lucro Líquido - Destaque */}
            <div className="mt-6 p-6 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg text-white">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-lg font-medium opacity-90">
                    Lucro Líquido
                  </span>
                  <p className="text-4xl font-bold">
                    {formatCurrency(netProfit)}
                  </p>
                </div>
                <BarChart3 className="w-12 h-12 opacity-80" />
              </div>
            </div>
          </div>

          {/* ROI Chart */}
          <div>
            <h3 className="text-lg font-semibold mb-4">
              Retorno sobre Investimento
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">ROI da Empresa</span>
                <span className="text-2xl font-bold text-green-600">
                  {formatPercentage(roiEmpresa)}
                </span>
              </div>
              <Progress
                value={
                  metaRoi > 0
                    ? Math.min(Math.max((roiEmpresa / metaRoi) * 100, 0), 200)
                    : 0
                }
                className="h-4"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0%</span>
                <span className="flex items-center gap-2">
                  Meta: {formatPercentage(metaRoi)}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleUpdateGoal}
                    className="h-6 w-6 p-0"
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                </span>
                <span>200%</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
