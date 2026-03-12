import { format } from 'date-fns';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '';

export interface LoginRequest {
  login: string;
  password: string;
}

export interface MetaAccounts {
  id: string;
  account_id: string;
  name: string;
  account_status: number;
  balance: string;
  currency: string;
  timezone_name: string;
  status: string;
}

export interface MetaCampaignsResponse extends MetaCampaigns {}

export interface MetaAccount {
  id: string;
  name: string;
  account_status: number;
}

export interface MetaCampaigns {
  id: string;
  name: string;
  status: string;
  objective: string;
  effective_status: string;
  start_time: string; // formato ISO com timezone, ex: "2025-09-24T10:59:35-0800"
}
export interface MetaIsLogged {
  status: string;
  message: string;
  valid: boolean;
}

export interface LoginResponse {
  id: number;
  profile: string;
  access_token: string;
  type: string;
}

export interface UserProfile {
  name: string;
  cpf: string;
  email: string;
  phone: string;
  company: string | null;
  cnpj: string | null;
  profile: string;
  permissions: string;
}

interface CountryData {
  id?: string;
  revenue: number;
  country: string;
  investment: number;
  cpc: number;
  ctr: number;
  url?: string;
  ecpm: number;
  impressions: number;
  profit: number;
  roi: number;
  activeViewValue?: number;
}

interface ReportData {
  id: string;
  url: string | undefined;
  segment: string;
  totalInvestment: number;
  totalRevenue?: number;
  ctr: number;
  ecpm: number;
  impressions: number;
  cpc: number;
  countries: CountryData[];
}

export interface CampaignMetric {
  id: string;
  url: string | undefined;
  default_url?: string;
  segment: string;
  totalInvestment: number;
  totalInvestmentCountries: number;
  totalCtr: number;
  totalRevenue?: number;
  ctr: number;
  ecpm: number;
  impressions: number;
  cpc: number;
  roi: number;
  profit: number;
  activeViewValue?: number;
  countries: CountryData[];
  countriesTotals: number;
}

export interface CampaignMetricsSummary {
  totalRevenue: number;
  totalInvestment: number;
  profitManager: number;
  profit: number;
}

export interface CampaignMetricsResponse {
  data: CampaignMetric[];
  summary: CampaignMetricsSummary;
}

export interface TicketPayload {
  title: string;
  description: string;
  statusId: string;
  typeId: string;
}

export interface TicketItem {
  id: string;
  title: string;
  description: string;
  status_id: number;
  user_id_created: string;
  user_name?: string;
  type_id: number;
  type_name?: string;
  created_at: string;
  updated_at?: string;
}

export interface TicketTypeItem {
  id: number | string;
  name: string;
}

export interface TeamCreatePayload {
  name: string;
  description?: string;
  tags?: string[];
  idManagerUser: number;
  memberIds?: number[];
  siteIds?: number[];
}

export interface TeamResponse {
  id: number;
  name: string;
  description?: string;
  tags?: string[];
  id_manager_user?: number;
  idManagerUser?: number;
  manager?: {
    id: number;
    name?: string;
    fullName?: string;
    email?: string;
    phone?: string;
    address?: string;
    role?: string;
    profilePhoto?: string;
    profile?: { name?: string };
    infoUsers?: Array<{
      fullName?: string;
      profilePhoto?: string;
      whatsappNumber?: string;
      address?: string;
      city?: string;
      state?: string;
    }>;
  };
  members?: Array<{
    id: number;
    name?: string;
    abbreviation?: string;
    profilePhoto?: string;
    email?: string;
    phone?: string;
    profile?: { name?: string };
    tooltip?: { name?: string; role?: string };
    infoUsers?: Array<{
      fullName?: string;
      profilePhoto?: string;
      whatsappNumber?: string;
    }>;
  }>;
  sites?: Array<{
    id: number;
    domain: string;
    name?: string;
    cover_photo?: string;
  }>;
  is_active?: boolean;
  isActive?: boolean;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
}

export interface SiteResponse {
  id: number;
  domain: string;
  name?: string;
  cover_photo?: string;
  status: string;
  manager?: { id: number; email?: string };
  revenue?: number;
  investment?: number;
  profit?: number;
  commission?: number;
  roi?: number;
  price_rule?: string;
  translation?: string;
  language?: string;
  one_press_login_url?: string;
}

export interface SiteCreatePayload {
  domain: string;
  name?: string;
  cover_photo?: string;
  status?: string;
  idManagerUser?: number;
  price_rule?: string;
  translation?: string;
  language?: string;
}

export interface PluginAuditItem {
  plugin: string;
  name: string;
  version: string;
  latestVersion: string | null;
  isLatestVersion: boolean | null;
  status: 'active' | 'inactive';
}

export interface SitePluginsAudit {
  id: number;
  domain: string;
  plugins: PluginAuditItem[];
  error: string | null;
}

export interface PluginsAuditResponse {
  sites: SitePluginsAudit[];
  summary: {
    totalPlugins: number;
    pluginsAtualizados: number;
    pluginsDesatualizados: number;
  };
}

export interface ComplianceUser {
  id: number;
  full_name: string;
}

export interface ComplianceItem {
  id: number;
  created_at: string;
  severity: 'critico' | 'urgente' | 'mediano' | 'simples';
  title: string;
  project_domain: string;
  destination_url?: string;
  reference?: string;
  description?: string;
  status: 'em_aberto' | 'em_analise' | 'concluido';
  responsible?: ComplianceUser;
  creator?: ComplianceUser;
}

export interface ComplianceDetailItem extends ComplianceItem {
  updated_at: string;
}

export interface ComplianceIndices {
  total: number;
  concluidos: number;
  abertos: number;
  urgentes: number;
  resumo_compliance: {
    criticos: number;
    medianos: number;
    simples: number;
  };
}

export interface ComplianceListResponse {
  items: ComplianceItem[];
  indices: ComplianceIndices;
}

export interface ComplianceCreatePayload {
  title: string;
  severity: string;
  project_domain: string;
  destination_url?: string;
  reference?: string;
  description?: string;
  status?: string;
  responsible_id?: number;
}
export type FinanceManagerStatus = 'pending' | 'closed' | 'paid' | 'active';
export type FinanceExpenseType = 'fixed' | 'payroll' | 'extra';
export type FinanceExpenseStatus = 'active' | 'inactive';

export interface FinanceManagerRow {
  id: string;
  manager: {
    avatarUrl?: string;
    name: string;
    role: string;
  };
  projects: Array<{
    id: string;
    name: string;
    thumbnailUrl?: string;
  }>;
  revenue: number;
  investment: number;
  profit: number;
  commission: number;
  roi: number;
  payoneer: string;
  status: FinanceManagerStatus;
  hidden: boolean;
}

export interface FinanceCompanyInfo {
  id: string;
  company: {
    avatarUrl?: string;
    name: string;
  };
  revenue: number;
  investment: number;
  profit: number;
  commissions: number;
  contingency: number;
  roi: number;
  revshare: number;
  hidden: boolean;
}

export interface FinanceExpense {
  id: string;
  type: FinanceExpenseType;
  title: string;
  amount: number;
  month: string;
  note: string;
  status: FinanceExpenseStatus;
}

export interface FinanceGrossValues {
  revenue: number;
  revshare: number;
  investment: number;
  fixedCosts: number;
  payrollCosts: number;
  extraCosts: number;
  contingency: number;
  andhy: number;
  commissionsPaid: number;
  netProfit?: number;
}

export interface FinanceGoal {
  id?: number;
  roi_percentage: number;
  target_percentage: number;
  target_completed?: boolean;
  reference_month?: string;
  created_at?: string;
  updated_at?: string;
}

export interface FinanceManagerDailyClosingItem {
  id: string;
  manager_id: string;
  manager_name: string;
  domain: string;
  total_revenue: string;
  total_investment: string;
  total_profit: string;
  total_commission: string;
  roi_percentage: string;
  total_active_view: string;
  total_roi: string | null;
  date_reference: string;
  created_at: string;
  updated_at: string;
}

class ApiService {
  private unauthorizedHandler: (() => void) | null = null;

    // Valores absolutos lançados no fechamento
    async getFinanceDashboardValues(month?: number): Promise<any> {
      const query = new URLSearchParams();
      if (month) {
        query.set('month', month.toString());
      }
      const url = `${this.baseURL}/finance/dashboard-values${query.toString() ? '?' + query.toString() : ''}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders(true),
      });
      return this.handleResponse<any>(response);
    }
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.loadToken();
  }

  private loadToken() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('access_token');
    }
  }

  private getHeaders(includeAuth = true): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (typeof window !== 'undefined') {
      headers['Origin'] = window.location.origin;
    }

    if (includeAuth && this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    return headers;
  }

  private buildDateRangeQuery(dateRange?: { from?: Date; to?: Date }) {
    const from = dateRange?.from ? format(dateRange.from, 'yyyy-MM-dd') : undefined;
    const to = dateRange?.to ? format(dateRange.to, 'yyyy-MM-dd') : undefined;

    const query = new URLSearchParams();

    if (from) query.set('start_date', from);
    if (to) query.set('end_date', to);

    return query;
  }


  private async handleResponse<T>(response: Response): Promise<T> {
    if (response.status === 401) {
      this.unauthorizedHandler?.();
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    return response.json();
  }

  // Auth endpoints
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const url = `${this.baseURL}/login`;

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(false),
      body: JSON.stringify(credentials),
    });

    const data = await this.handleResponse<LoginResponse>(response);

    // Store token
    this.token = data.access_token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', data.access_token);
    }

    return data;
  }

  async getUserProfile(userId: number): Promise<any[]> {
    const url = `${this.baseURL}/profile/${userId}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    const result = await this.handleResponse<any[]>(response);

    return result;
  }

  async checkToken(): Promise<void> {
    const url = `${this.baseURL}/check-token`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    await this.handleResponse(response);
  }

  async getUserBankData(): Promise<{}> {
    const url = `${this.baseURL}/investor/bank-account`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    const result = await this.handleResponse<{}>(response);

    return result;
  }

  // Campaign endpoints

  async getCampaignMetrics(
    idAccount?: string,
    dateRange?: any,
  ): Promise<CampaignMetricsResponse> {
    const from = dateRange?.from
      ? format(dateRange.from, 'yyyy-MM-dd')
      : undefined;

    const to = dateRange?.to ? format(dateRange.to, 'yyyy-MM-dd') : undefined;

    const query = new URLSearchParams();

    if (from) query.set('start_date', from);
    if (to) query.set('end_date', to);

    const url = `${this.baseURL}/campaigns/metrics/${idAccount}?${query.toString()}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse<CampaignMetricsResponse>(response);
  }

  async getDashboardCards(dateRange?: any, sites?: string[]): Promise<any[]> {
    const from = dateRange?.from
      ? format(dateRange.from, 'yyyy-MM-dd')
      : undefined;

    const to = dateRange?.to ? format(dateRange.to, 'yyyy-MM-dd') : undefined;

    const query = new URLSearchParams();

    if (from) query.set('start_date', from);
    if (to) query.set('end_date', to);
    if (sites && sites.length > 0) query.set('sites', sites.join(','));

    const url = `${this.baseURL}/dashboard/cards?${query.toString()}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse<any[]>(response);
  }

  async getDashboardCharts(dateRange?: any, sites?: string[]): Promise<any> {
    const from = dateRange?.from
      ? format(dateRange.from, 'yyyy-MM-dd')
      : undefined;

    const to = dateRange?.to ? format(dateRange.to, 'yyyy-MM-dd') : undefined;

    const query = new URLSearchParams();

    if (from) query.set('start_date', from);
    if (to) query.set('end_date', to);
    if (sites && sites.length > 0) query.set('sites', sites.join(','));

    const url = `${this.baseURL}/dashboard/charts?${query.toString()}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    // O retorno agora é um objeto, não array
    return this.handleResponse<any>(response);
  }

  async getDashboardTable(dateRange?: any, sites?: string[]): Promise<any[]> {
    const from = dateRange?.from
      ? format(dateRange.from, 'yyyy-MM-dd')
      : undefined;

    const to = dateRange?.to ? format(dateRange.to, 'yyyy-MM-dd') : undefined;

    const query = new URLSearchParams();

    if (from) query.set('start_date', from);
    if (to) query.set('end_date', to);
    if (sites && sites.length > 0) query.set('sites', sites.join(','));

    const url = `${this.baseURL}/dashboard/table?${query.toString()}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse<any[]>(response);
  }

  async getFinanceMonthlyClosing(
    dateRange?: any
  ): Promise<FinanceManagerRow[]> {
    if (!this.baseURL) {
      return this.getFinanceMonthlyClosingMock();
    }

    const query = this.buildDateRangeQuery(dateRange);
    const url = `${this.baseURL}/finance/monthly-closing?${query.toString()}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders(true),
      });

      const result = await this.handleResponse<any>(response);

      if (Array.isArray(result)) {
        return result as FinanceManagerRow[];
      }

      if (Array.isArray(result?.data)) {
        return result.data as FinanceManagerRow[];
      }

      return this.getFinanceMonthlyClosingMock();
    } catch (error) {
      return this.getFinanceMonthlyClosingMock();
    }
  }

  async getFinanceManagerDailyClosing(month: number): Promise<FinanceManagerDailyClosingItem[]> {
    if (!this.baseURL) {
      return [];
    }

    const query = new URLSearchParams();
    query.set('month', month.toString());

    const url = `${this.baseURL}/finance/manager-daily-closing?${query.toString()}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders(true),
      });

      const result = await this.handleResponse<any>(response);

      // Transformar a nova estrutura em um array simples
      if (Array.isArray(result)) {
        const flattened: FinanceManagerDailyClosingItem[] = [];
        
        result.forEach((dayData: any) => {
          if (dayData.managers && typeof dayData.managers === 'object') {
            Object.entries(dayData.managers).forEach(([managerName, managerData]: [string, any]) => {
              flattened.push({
                id: `${managerData.manager_id}-${dayData.data}`,
                manager_id: managerData.manager_id,
                manager_name: managerName,
                domain: dayData.data,
                total_revenue: managerData.total_revenue?.toString() || '0',
                total_investment: managerData.total_investment?.toString() || '0',
                total_profit: managerData.total_profit?.toString() || '0',
                total_commission: managerData.total_commission?.toString() || '0',
                roi_percentage: managerData.roi_percentage?.toString() || '0',
                total_active_view: '0',
                total_roi: managerData.roi_percentage?.toString() || '0',
                date_reference: managerData.date_reference,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              });
            });
          }
        });
        
        return flattened;
      }

      if (Array.isArray(result?.data)) {
        return result.data as FinanceManagerDailyClosingItem[];
      }

      return [];
    } catch (error) {
      return [];
    }
  }

  async getFinanceMonthlyClosingByMonth(month: number): Promise<FinanceManagerRow[]> {
    if (!this.baseURL) {
      return this.getFinanceMonthlyClosingMock();
    }

    const query = new URLSearchParams();
    query.set('month', month.toString());

    const url = `${this.baseURL}/finance/monthly-closing?${query.toString()}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders(true),
      });

      const result = await this.handleResponse<any>(response);

      if (Array.isArray(result)) {
        return result as FinanceManagerRow[];
      }

      if (Array.isArray(result?.data)) {
        return result.data as FinanceManagerRow[];
      }

      return this.getFinanceMonthlyClosingMock();
    } catch (error) {
      return this.getFinanceMonthlyClosingMock();
    }
  }

  async getFinanceCompanyInfo(dateRange?: any): Promise<FinanceCompanyInfo> {
    if (!this.baseURL) {
      return this.getFinanceCompanyInfoMock();
    }

    const query = this.buildDateRangeQuery(dateRange);
    const url = `${this.baseURL}/finance/company?${query.toString()}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders(true),
      });

      const result = await this.handleResponse<any>(response);

      if (result?.company) {
        return result as FinanceCompanyInfo;
      }

      if (result?.data?.company) {
        return result.data as FinanceCompanyInfo;
      }

      return this.getFinanceCompanyInfoMock();
    } catch (error) {
      return this.getFinanceCompanyInfoMock();
    }
  }

  async getFinanceExpenses(month?: number): Promise<any> {
    if (!this.baseURL) {
      return this.getFinanceExpensesMock();
    }

    const query = new URLSearchParams();
    if (month) {
      query.set('month', month.toString());
    }

    const url = `${this.baseURL}/finance/expenses-month?${query.toString()}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders(true),
      });

      const result = await this.handleResponse<any>(response);

      return result || {};
    } catch (error) {
      return {};
    }
  }

  async createFinanceExpense(payload: {
    type: FinanceExpenseType;
    title: string;
    amount: number;
    month: string;
    note: string;
  }): Promise<FinanceExpense> {
    const url = `${this.baseURL}/finance/expenses`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: this.getHeaders(true),
        body: JSON.stringify(payload),
      });

      const result = await this.handleResponse<any>(response);

      if (result?.data) {
        return result.data as FinanceExpense;
      }

      return result as FinanceExpense;
    } catch (error) {
      return (error as any)?.message || 'Erro ao criar despesa' as unknown as FinanceExpense;
    }
  }

  async updateFinanceMeta(payload: {
    roiTarget: number;
    month: number;
    companyName?: string;
  }): Promise<any> {
    const url = `${this.baseURL}/finance/monthly-closing/meta`;

    try {
      const response = await fetch(url, {
        method: 'PATCH',
        headers: this.getHeaders(true),
        body: JSON.stringify({
          companyName: payload.companyName || 'twod',
          roiTarget: payload.roiTarget,
          month: payload.month,
        }),
      });

      return this.handleResponse<any>(response);
    } catch (error) {
      throw new Error('Erro ao atualizar meta');
    }
  }

  private getFinanceMonthlyClosingMock(): FinanceManagerRow[] {
    return [
      {
        id: '1',
        manager: {
          avatarUrl: '',
          name: 'Ana Silva',
          role: 'Marketing Manager',
        },
        projects: [
          {
            id: '1',
            name: 'Black Friday',
            thumbnailUrl:
              'https://images.pexels.com/photos/5632402/pexels-photo-5632402.jpeg?auto=compress&cs=tinysrgb&w=100',
          },
          {
            id: '2',
            name: 'Holiday 2024',
            thumbnailUrl:
              'https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg?auto=compress&cs=tinysrgb&w=100',
          },
        ],
        revenue: 125000,
        investment: 45000,
        profit: 80000,
        commission: 12500,
        roi: 177.8,
        payoneer: '@ana.silva.marketing',
        status: 'closed',
        hidden: false,
      },
      {
        id: '2',
        manager: {
          avatarUrl: '',
          name: 'Pedro Almeida',
          role: 'Campaign Specialist',
        },
        projects: [
          {
            id: '3',
            name: 'Tech Gadgets',
            thumbnailUrl:
              'https://images.pexels.com/photos/356056/pexels-photo-356056.jpeg?auto=compress&cs=tinysrgb&w=100',
          },
        ],
        revenue: 89000,
        investment: 32000,
        profit: 57000,
        commission: 8900,
        roi: 178.1,
        payoneer: '@pedro.almeida.ads',
        status: 'pending',
        hidden: false,
      },
      {
        id: '3',
        manager: {
          avatarUrl: '',
          name: 'Juliana Mendes',
          role: 'Performance Analyst',
        },
        projects: [
          {
            id: '4',
            name: 'Fitness Equipment',
            thumbnailUrl:
              'https://images.pexels.com/photos/416778/pexels-photo-416778.jpeg?auto=compress&cs=tinysrgb&w=100',
          },
          {
            id: '5',
            name: 'Beauty Premium',
            thumbnailUrl:
              'https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg?auto=compress&cs=tinysrgb&w=100',
          },
        ],
        revenue: 156000,
        investment: 68000,
        profit: 88000,
        commission: 15600,
        roi: 129.4,
        payoneer: '@juliana.performance',
        status: 'paid',
        hidden: false,
      },
    ];
  }

  private getFinanceCompanyInfoMock(): FinanceCompanyInfo {
    return {
      id: '1',
      company: {
        avatarUrl: '',
        name: 'TwoD Marketing Agency',
      },
      revenue: 370000,
      investment: 145000,
      profit: 225000,
      commissions: 37000,
      contingency: 18500,
      roi: 155.2,
      revshare: 74000,
      hidden: false,
    };
  }

  private getFinanceExpensesMock(): FinanceExpense[] {
    return [
      {
        id: '1',
        type: 'fixed',
        title: 'Office Rent',
        amount: 8500,
        month: 'december',
        note: 'Main office Sao Paulo',
        status: 'active',
      },
      {
        id: '2',
        type: 'fixed',
        title: 'Internet and Phone',
        amount: 1200,
        month: 'december',
        note: 'Business plan',
        status: 'active',
      },
      {
        id: '3',
        type: 'fixed',
        title: 'Software and Licenses',
        amount: 3400,
        month: 'december',
        note: 'Adobe, Microsoft, tools',
        status: 'active',
      },
      {
        id: '4',
        type: 'fixed',
        title: 'Electricity',
        amount: 850,
        month: 'december',
        note: 'Power bill',
        status: 'active',
      },
      {
        id: '5',
        type: 'payroll',
        title: 'Team Salaries',
        amount: 45000,
        month: 'december',
        note: '12 employees',
        status: 'active',
      },
      {
        id: '6',
        type: 'payroll',
        title: 'Benefits',
        amount: 8500,
        month: 'december',
        note: 'Meal, transport, health plan',
        status: 'active',
      },
      {
        id: '7',
        type: 'payroll',
        title: 'Payroll Taxes',
        amount: 12000,
        month: 'december',
        note: 'Labor charges',
        status: 'active',
      },
      {
        id: '8',
        type: 'extra',
        title: 'Company Marketing',
        amount: 5500,
        month: 'december',
        note: 'Internal campaigns',
        status: 'active',
      },
      {
        id: '9',
        type: 'extra',
        title: 'Training',
        amount: 2800,
        month: 'december',
        note: 'Courses and certifications',
        status: 'active',
      },
      {
        id: '10',
        type: 'extra',
        title: 'Equipment',
        amount: 12000,
        month: 'december',
        note: 'Laptops and monitors',
        status: 'active',
      },
    ];
  }

  async getTickets(): Promise<TicketItem[]> {
    const url = `${this.baseURL}/ticket/list`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse<TicketItem[]>(response);
  }

  async getTicketTypes(): Promise<TicketTypeItem[]> {
    const url = `${this.baseURL}/ticket/list-types`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse<TicketTypeItem[]>(response);
  }

  async createTicket(payload: TicketPayload): Promise<TicketItem> {
    const url = `${this.baseURL}/ticket`;
    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });

    return this.handleResponse<TicketItem>(response);
  }

  async updateTicket(
    id: string,
    payload: Partial<TicketPayload>,
  ): Promise<TicketItem> {
    const url = `${this.baseURL}/ticket/${id}`;
    const response = await fetch(url, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });

    return this.handleResponse<TicketItem>(response);
  }

  async deleteTicket(id: string): Promise<void> {
    const url = `${this.baseURL}/ticket/${id}`;
    const response = await fetch(url, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    await this.handleResponse(response);
  }

  async getUserList(): Promise<any> {
    const url = `${this.baseURL}/user/list`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse(response);
  }

  async updateUser(
    id: string,
    payload: {
      user?: Record<string, unknown>;
      infoUser?: Record<string, unknown>;
    },
  ): Promise<void> {
    const url = `${this.baseURL}/user/${id}`;

    const response = await fetch(url, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });

    await this.handleResponse(response);
  }

  async deleteUser(id: string): Promise<void> {
    const url = `${this.baseURL}/user/${id}`;

    const response = await fetch(url, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    await this.handleResponse(response);
  }

  async getTeams(): Promise<TeamResponse[]> {
    const url = `${this.baseURL}/teams`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });
    const result = await this.handleResponse<
      TeamResponse[] | { data?: TeamResponse[] }
    >(response);
    return Array.isArray(result) ? result : (result?.data ?? []);
  }

  async getTeamById(id: string | number): Promise<TeamResponse> {
    const url = `${this.baseURL}/teams/${id}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });
    return this.handleResponse<TeamResponse>(response);
  }

  async createTeam(payload: TeamCreatePayload): Promise<TeamResponse> {
    const url = `${this.baseURL}/teams`;
    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    return this.handleResponse<TeamResponse>(response);
  }

  async updateTeam(
    id: string | number,
    payload: Partial<TeamCreatePayload>,
  ): Promise<TeamResponse> {
    const url = `${this.baseURL}/teams/${id}`;
    const response = await fetch(url, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    return this.handleResponse<TeamResponse>(response);
  }

  async deleteTeam(id: string | number): Promise<void> {
    const url = `${this.baseURL}/teams/${id}`;
    const response = await fetch(url, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    await this.handleResponse(response);
  }

  async registerUser(payload: any): Promise<void> {
    await fetch(`${this.baseURL}/user`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
  }

  async metaIsLogged(): Promise<MetaIsLogged> {
    const url = `${this.baseURL}/meta/account-active`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse<MetaIsLogged>(response);
  }

  async loginMetaDisconnect(): Promise<MetaIsLogged> {
    const url = `${this.baseURL}/meta/account-disconnect`;

    const response = await fetch(url, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    return this.handleResponse<MetaIsLogged>(response);
  }

  async listFeatureFlags(): Promise<MetaIsLogged> {
    const url = `${this.baseURL}/feature-flags/list`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse<MetaIsLogged>(response);
  }

  async getManagers(): Promise<unknown[]> {
    const url = `${this.baseURL}/managers/list-all`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async getMetaAccounts(): Promise<MetaAccounts[]> {
    const url = `${this.baseURL}/meta/accounts`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse<MetaAccounts[]>(response);
  }

  async getMetaCampaigns(): Promise<MetaCampaignsResponse[]> {
    const url = `${this.baseURL}/meta/campaigns`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse<MetaCampaignsResponse[]>(response);
  }

  async fetchMetaCampaignByAccountId(
    accountId: string,
  ): Promise<MetaCampaignsResponse[]> {
    const url = `${this.baseURL}/meta/account/${accountId}/campaigns`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse<MetaCampaignsResponse[]>(response);
  }
  // Token management
  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', token);
    }
  }

  setUnauthorizedHandler(handler: (() => void) | null) {
    this.unauthorizedHandler = handler;
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
    }
  }

  getToken(): string | null {
    return this.token;
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  async loginMeta() {
    const url = `${this.baseURL}/meta/autorizathion`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async getListAccounts(): Promise<any[]> {
    let url = `${this.baseURL}/sites/list-painel`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async getListSitesActiveView(idGestor?: number): Promise<any[]> {
    let url = `${this.baseURL}/sites/active-view`;

    if (idGestor && Number.isFinite(idGestor)) {
      const query = new URLSearchParams();
      query.set('idGestor', String(idGestor));
      url = `${url}?${query.toString()}`;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async updateManagerSitesSetting(payload: {
    idSite: number;
    idGestor: number;
    isActive: boolean;
  }): Promise<any> {
    const url = `${this.baseURL}/setting-sites`;
    const body = JSON.stringify(payload);

    let response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(true),
      body,
    });

    if (response.status === 404 || response.status === 405) {
      response = await fetch(url, {
        method: 'PATCH',
        headers: this.getHeaders(true),
        body,
      });
    }

    return this.handleResponse(response);
  }

  async getListSitesForUser(): Promise<any[]> {
    let url = `${this.baseURL}/sites/active-view-for-user`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async getSites(): Promise<SiteResponse[]> {
    const url = `${this.baseURL}/sites?includeTranslation=true`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });
    const data: any = await this.handleResponse(response);
    return Array.isArray(data) ? data : (data?.data ?? data?.sites ?? []);
  }

  async getSiteById(id: string | number): Promise<SiteResponse> {
    const url = `${this.baseURL}/sites/${id}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });
    return this.handleResponse(response);
  }

  async createSite(payload: SiteCreatePayload): Promise<SiteResponse> {
    const url = `${this.baseURL}/sites`;
    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    return this.handleResponse(response);
  }

  async updateSite(id: string | number, payload: Partial<SiteCreatePayload>): Promise<SiteResponse> {
    const url = `${this.baseURL}/sites/${id}`;
    const response = await fetch(url, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    return this.handleResponse(response);
  }

  async deleteSite(id: string | number): Promise<void> {
    const url = `${this.baseURL}/sites/${id}`;
    const response = await fetch(url, {
      method: 'DELETE',
      headers: this.getHeaders(true),
    });
    await this.handleResponse(response);
  }

  async getPluginsAudit(): Promise<PluginsAuditResponse> {
    const url = `${this.baseURL}/sites/plugins-audit`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse<PluginsAuditResponse>(response);
  }

  async updateCampaign(id: string, payload: any) {
    let url = `${this.baseURL}/meta/campaign/${id}`;

    const response = await fetch(url, {
      method: 'PATCH',
      headers: this.getHeaders(true),
      body: JSON.stringify(payload),
    });

    return this.handleResponse(response);
  }

  async updateWithdrawalStatus(id: any) {
    let url = `${this.baseURL}/investor/withdrawals/updated/${id}`;

    const response = await fetch(url, {
      method: 'PATCH',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async postUpdateInvestor(payload: any) {
    const id = payload.id;
    let url = `${this.baseURL}/meta/campaign/${id}`;

    const response = await fetch(url, {
      method: 'PATCH',
      headers: this.getHeaders(true),
      body: JSON.stringify(payload),
    });

    return this.handleResponse(response);
  }

  async deleteCampaign(id: string) {
    let url = `${this.baseURL}/meta/campaign/${id}`;

    const response = await fetch(url, {
      method: 'DELETE',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async updateAdsetInvestment(adsetId: string, investment: number) {
    let url = `${this.baseURL}/meta/adset/${adsetId}`;

    const response = await fetch(url, {
      method: 'PUT',
      headers: this.getHeaders(true),
      body: JSON.stringify({ investment }),
    });

    return this.handleResponse(response);
  }

  async getMainInfos() {
    try {
      let url = `${this.baseURL}/investor/main-infos`;
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders(true),
      });

      return this.handleResponse(response);
    } catch (error) {
      console.error('Erro ao buscar main infos:', error);
    }
  }

  async getAccumulatedAssets() {
    let url = `${this.baseURL}/investor/accumulated-assets`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async getProfiability() {
    let url = `${this.baseURL}/investor/month-profiability`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });
    return [
      {
        month: '2025-11-16',
        result: 10.0,
      },
      {
        month: '2025-12-16',
        result: 100.0,
      },
    ];
    return this.handleResponse(response);
  }

  async getDeposits() {
    let url = `${this.baseURL}/investor/deposits`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  // ========= 2. RETIRADAS ============
  async getWithdrawals() {
    let url = `${this.baseURL}/investor/withdrawals`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  // ========= 3. RESULTADO DO MÊS ============
  async getResultMonth() {
    let url = `${this.baseURL}/investor/result-month`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  // ========= 4. EVOLUÇÃO PATRIMONIAL ============
  async getPatrimonial() {
    let url = `${this.baseURL}/investor/patrimonial`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async getProfileInvestor() {
    let url = `${this.baseURL}/investor/profile`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async getInvestorWithdrawals() {
    let url = `${this.baseURL}/investor/withdrawals/list`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async postSendWithdraw(payload: any) {
    let url = `${this.baseURL}/investor/withdraw`;

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify(payload),
    });

    return { id: 'p1', name: 'Nome teste', company: 'company name' };

    return this.handleResponse(response);
  }

  async postAddDeposit(payload: any) {
    let url = `${this.baseURL}/investor/add-deposit`;

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify(payload),
    });

    return this.handleResponse(response);
  }

  async postSendInvestor(payload: any) {
    let url = `${this.baseURL}/investor/create`;

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify(payload),
    });

    return { id: 'p1', name: 'Nome teste', company: 'company name' };

    return this.handleResponse(response);
  }

  async sendTransferReceipt(payload: any) {
    let url = `${this.baseURL}/investor/send-invoice`;

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify(payload),
    });

    return { id: 'p1', name: 'Nome teste', company: 'company name' };

    return this.handleResponse(response);
  }

  async getHistoryWithdraw(userId: number) {
    let url = `${this.baseURL}/investor/withdrawals/list/${userId}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async getExtract(userId: number) {
    let url = `${this.baseURL}/investor/extract/${userId}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });
    return this.handleResponse(response);
  }

  async getListInvestor() {
    let url = `${this.baseURL}/investor/list-investor`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async getTotalRoundWithdraw(idRound: number) {
    let url = `${this.baseURL}/investor/total-round-withdraw/${idRound}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async getRoundsInvestor() {
    let url = `${this.baseURL}/rounds/list`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async geStatusInvestor() {
    let url = `${this.baseURL}/status-investment/list`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async getProfiabilityMonth() {
    let url = `${this.baseURL}/investor/profiability-month`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return this.handleResponse(response);
  }

  async getCompliances(): Promise<ComplianceListResponse> {
    const url = `${this.baseURL}/compliance`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });
    return this.handleResponse<ComplianceListResponse>(response);
  }

  async getComplianceById(id: number): Promise<ComplianceDetailItem> {
    const url = `${this.baseURL}/compliance/${id}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });
    return this.handleResponse<ComplianceDetailItem>(response);
  }

  async createCompliance(
    payload: ComplianceCreatePayload,
  ): Promise<ComplianceDetailItem> {
    const url = `${this.baseURL}/compliance`;
    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify(payload),
    });
    return this.handleResponse<ComplianceDetailItem>(response);
  }

  async updateCompliance(
    id: number,
    payload: Partial<ComplianceCreatePayload>,
  ): Promise<ComplianceDetailItem> {
    const url = `${this.baseURL}/compliance/${id}`;
    const response = await fetch(url, {
      method: 'PATCH',
      headers: this.getHeaders(true),
      body: JSON.stringify(payload),
    });
    return this.handleResponse<ComplianceDetailItem>(response);
  }

  async deleteCompliance(id: number): Promise<{ deleted: boolean }> {
    const url = `${this.baseURL}/compliance/${id}`;
    const response = await fetch(url, {
      method: 'DELETE',
      headers: this.getHeaders(true),
    });
    return this.handleResponse<{ deleted: boolean }>(response);
  }
}

// Create singleton instance
export const apiService = new ApiService(API_BASE_URL);
