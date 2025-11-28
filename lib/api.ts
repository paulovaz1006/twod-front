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

  async deleteCampaign(id: string) {
    let url = `${this.baseURL}/meta/campaign/${id}`;

    const response = await fetch(url, {
      method: 'DELETE',
      headers: this.getHeaders(true)
    });

    return this.handleResponse(response);
  }

  
}



// Create singleton instance
export const apiService = new ApiService(API_BASE_URL);
