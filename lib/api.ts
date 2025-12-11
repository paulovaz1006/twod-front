import { format } from 'date-fns'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";

export interface LoginRequest {
  login: string;
  password: string;
  profile: string;
}

export interface MetaAccounts {
  id: string,
  account_id: string,
  name: string,
  account_status: number,
  balance: string,
  currency: string,
  timezone_name: string,
  status: string
}

export interface MetaCampaignsResponse extends MetaCampaigns{
}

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
  status: string,
  message: string,
  valid: boolean,
}




export interface LoginResponse {
  id: number;
  profile: string;
  access_token: string;
}

export interface UserProfile {
  name: string;
  cpf: string;
  email: string;
  phone: string;
  company: string | null;
  cnpj: string | null;
  profile: string;
  permissions: string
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
  segment: string;
  totalInvestment: number;
  totalRevenue?: number;
  ctr: number;
  ecpm: number;
  impressions: number;
  cpc: number;
  roi: number;
  profit: number;
  countries: CountryData[];
  countriesTotals: number;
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
        errorData.message || `HTTP error! status: ${response.status}`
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

    // salva permissões no localStorage, se existirem
    if (result[0].permissions) {
      localStorage.setItem('permissions', JSON.stringify(result[0].permissions));
    }

    return result;
  }

  // Campaign endpoints

async getCampaignMetrics(idAccount?: string, dateRange?: any): Promise<CampaignMetric[]> {

  const from = dateRange.from
    ? format(dateRange.from, 'yyyy-MM-dd')
    : undefined

  const to = dateRange.to
    ? format(dateRange.to, 'yyyy-MM-dd')
    : undefined

  const query = new URLSearchParams()

  if (from) query.set('start_date', from)
  if (to) query.set('end_date', to)

  const url = `${this.baseURL}/campaigns/metrics/${idAccount}?${query.toString()}`
  const response = await fetch(url, {
    method: 'GET',
    headers: this.getHeaders(),
  })

  return this.handleResponse<CampaignMetric[]>(response)
}


  async registerUser(payload: any): Promise<void> {
    // const response = await fetch(url, {
    //   method: 'GET',
    //   headers: this.getHeaders(),
    // });

    await fetch(`${this.baseURL}/user`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    })

    // return this.handleResponse<CampaignMetric[]>(response);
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

  async fetchMetaCampaignByAccountId(accountId: string): Promise<MetaCampaignsResponse[]> {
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

  async getListAccounts():Promise<any[]> {
    let url = `${this.baseURL}/sites/list-painel`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });


    return this.handleResponse(response);
  }

  async getListSitesActiveView():Promise<any[]> {
    let url = `${this.baseURL}/sites/active-view`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });


    return this.handleResponse(response);
  }
 

   async getListSitesForUser():Promise<any[]> {
    let url = `${this.baseURL}/sites/active-view-for-user`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });


    return this.handleResponse(response);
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

  async updateWithdrawalStatus(payload: any) {
    const id = payload.indexOf;
    let url = `${this.baseURL}/investor/update-withdraws/${id}`;

    const response = await fetch(url, {
      method: 'PATCH',
      headers: this.getHeaders(true),
      body: JSON.stringify(status),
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
      headers: this.getHeaders(true)
    });

    return this.handleResponse(response);
  }

  async getMainInfos() {
     let url = `${this.baseURL}/investor/main-infos/`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true)
    });
    return {
    totalInvestment: 100,
    totalWithdraw: 20,
    profit: 900,
    resultMonth: 123123
    }
    return this.handleResponse(response);
  }

  async getAccumulatedAssets() {
     let url = `${this.baseURL}/investor/accumulated-assets`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true)
    });
    return [
      {
        name: "2025-11-16",
        accumulated: 100.00,
        investment: 200.90,
      },
      {
        name: "2025-10-16",
        accumulated: 300.00,
        investment: 400.90,
      },
      {
        name: "2025-12-16",
        accumulated: 500.00,
        investment: 400.90,
      },
    ]
    return this.handleResponse(response);
  }

  async getProfiability() {
     let url = `${this.baseURL}/investor/month-profiability`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true)
    });
    return [
      {
        month: "2025-11-16",
        result: 10.00,
      },
      {
        month: "2025-12-16",
        result: 100.00,
      },
    ]
    return this.handleResponse(response);
  }
  
  async getDeposits() {
    let url = `${this.baseURL}/investor/deposits`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    // MOCKADO (mesma estrutura do seu exemplo)
    return [
      {
        id: '1',
        mes: '2025-09',
        valor: 100,
        rodada: "rodada 1",
        status: "done"
      },
    ];

    return this.handleResponse(response);
  }

  // ========= 2. RETIRADAS ============
  async getWithdrawals() {
    let url = `${this.baseURL}/investor/withdrawals`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return [
      { id: 'w1', data: '01 Mai', valor: 5000, referencia: 'REF-001', status: 'Concluído' },
      { id: 'w2', data: '05 Mai', valor: 2500, referencia: 'REF-002', status: 'Pendente' },
      { id: 'w3', data: '10 Mai', valor: 10000, referencia: 'REF-003', status: 'Concluído' },
    ];

    return this.handleResponse(response);
  }

  // ========= 3. RESULTADO DO MÊS ============
  async getResultMonth() {
    let url = `${this.baseURL}/investor/result-month`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return [
      {
        id: 'r1',
        mes: 'Mai',
        valorInicial: 100000,
        rentabilidadePercent: 2.5,
        lucro: 2500,
        retiradas: 1500,
        valorFinal: 101000,
        referencia: 'MAY-REF-01',
      },
      {
        id: 'r2',
        mes: 'Jun',
        valorInicial: 101000,
        rentabilidadePercent: 1.8,
        lucro: 1818,
        retiradas: 2000,
        valorFinal: 100818,
        referencia: 'JUN-REF-01',
      },
    ];

    return this.handleResponse(response);
  }

  // ========= 4. EVOLUÇÃO PATRIMONIAL ============
  async getPatrimonial() {
    let url = `${this.baseURL}/investor/patrimonial`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return [
      { id: 'p1', mes: 'Mai', evolucaoPatrimonial: 2500, lucro: 2500, retirada: 1500, acumulado: 2500 },
      { id: 'p2', mes: 'Jun', evolucaoPatrimonial: -182, lucro: 1818, retirada: 2000, acumulado: 2318 },
    ];

    return this.handleResponse(response);
  }
  

  async getProfileInvestor() {
    let url = `${this.baseURL}/investor/profile`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return { id: 'p1', name: "Nome teste", company: "company name" }

    return this.handleResponse(response);
  }

   async getInvestorWithdrawals() {
    let url = `${this.baseURL}/investor/withdraws`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return [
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


    return this.handleResponse(response);
  }


  

    async postSendWithdraw(payload: any) {
    let url = `${this.baseURL}/investor/withdraw`;

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify(payload),
    });

    return { id: 'p1', name: "Nome teste", company: "company name" }

    return this.handleResponse(response);
  }

  async postSendInvestor(payload: any) {
    let url = `${this.baseURL}/investor/create`;

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify(payload),
    });

    return { id: 'p1', name: "Nome teste", company: "company name" }

    return this.handleResponse(response);
  }

   async sendTransferReceipt(payload: any) {
    let url = `${this.baseURL}/investor/send-invoice`;

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify(payload),
    });

    return { id: 'p1', name: "Nome teste", company: "company name" }

    return this.handleResponse(response);
  }

  
  

  async getHistoryWithdraw() {
    let url = `${this.baseURL}/investor/history-withdraw`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return     [{
      id: '1',
      data: '2025-08',
      value: 100,
      round: "rodada 1",
      invoice: "teste",
      status: "done",
    }]

    return this.handleResponse(response);
  }

   async getListInvestor() {
    let url = `${this.baseURL}/investor/list-investor`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    // return     [
    //   {
    //     id: 1,
    //     name: "João da Silva",
    //     cpfCnpj: "123.456.789-00",
    //     company: "-",
    //     monthlyReturn: 2.5,
    //     initialAmount: 50000,
    //     round: "Rodada 1",
    //     performance: {
    //       accumulatedAssets: [
    //         { name: "2024-01-01", accumulated: 50000, investment: 50000 },
    //         { name: "2024-02-01", accumulated: 51250, investment: 50000 },
    //         { name: "2024-03-01", accumulated: 52531, investment: 50000 },
    //         { name: "2024-04-01", accumulated: 53844, investment: 50000 },
    //         { name: "2024-05-01", accumulated: 55200, investment: 50000 },
    //       ],
    //       profitability: [
    //         { month: "2024-01-01", result: 2.5 },
    //         { month: "2024-02-01", result: 2.4 },
    //         { month: "2024-03-01", result: 2.3 },
    //         { month: "2024-04-01", result: 2.5 },
    //         { month: "2024-05-01", result: 2.7 },
    //       ],
    //     },
    //   },
    //   {
    //     id: 2,
    //     name: "Empresa XPTO Ltda",
    //     cpfCnpj: "12.345.678/0001-55",
    //     company: "XPTO Tecnologia",
    //     monthlyReturn: 3.1,
    //     initialAmount: 150000,
    //     round: "Rodada 2",
    //     performance: {
    //       accumulatedAssets: [
    //         { name: "2024-01-01", accumulated: 150000, investment: 150000 },
    //         { name: "2024-02-01", accumulated: 154650, investment: 150000 },
    //         { name: "2024-03-01", accumulated: 159439, investment: 150000 },
    //         { name: "2024-04-01", accumulated: 164363, investment: 150000 },
    //         { name: "2024-05-01", accumulated: 169436, investment: 150000 },
    //       ],
    //       profitability: [
    //         { month: "2024-01-01", result: 3.0 },
    //         { month: "2024-02-01", result: 3.1 },
    //         { month: "2024-03-01", result: 3.2 },
    //         { month: "2024-04-01", result: 3.1 },
    //         { month: "2024-05-01", result: 3.0 },
    //       ],
    //     },
    //   },
    //   {
    //     id: 3,
    //     name: "Maria Oliveira",
    //     cpfCnpj: "987.654.321-00",
    //     company: "-",
    //     monthlyReturn: 1.8,
    //     initialAmount: 30000,
    //     round: "Rodada 3",
    //     performance: {
    //       accumulatedAssets: [
    //         { name: "2024-01-01", accumulated: 30000, investment: 30000 },
    //         { name: "2024-02-01", accumulated: 30540, investment: 30000 },
    //         { name: "2024-03-01", accumulated: 31090, investment: 30000 },
    //         { name: "2024-04-01", accumulated: 31648, investment: 30000 },
    //         { name: "2024-05-01", accumulated: 32216, investment: 30000 },
    //       ],
    //       profitability: [
    //         { month: "2024-01-01", result: 1.8 },
    //         { month: "2024-02-01", result: 1.7 },
    //         { month: "2024-03-01", result: 1.9 },
    //         { month: "2024-04-01", result: 1.8 },
    //         { month: "2024-05-01", result: 1.9 },
    //       ],
    //     },
    //   },
    // ]

    return this.handleResponse(response);
  }

  async getTotalWithdraw() {
    let url = `${this.baseURL}/investor/total-withdraw`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    return { value: 100000 }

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
}



// Create singleton instance
export const apiService = new ApiService(API_BASE_URL);
