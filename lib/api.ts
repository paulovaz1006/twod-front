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
  }>;
  is_active?: boolean;
  isActive?: boolean;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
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

class ApiService {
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

  private async handleResponse<T>(response: Response): Promise<T> {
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
    console.log('dateRange', dateRange);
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

  async getDashboardCharts(dateRange?: any, sites?: string[]): Promise<any[]> {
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

    return this.handleResponse<any[]>(response);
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

  async getListSitesActiveView(): Promise<any[]> {
    let url = `${this.baseURL}/sites/active-view`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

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
