/**
 * Currency Service
 * Serviço para buscar cotações de moedas em tempo real
 */

export interface CurrencyRate {
  rate: number;
  change: number;
  trend: 'up' | 'down';
  lastUpdate: Date;
}

export interface CurrencyRates {
  usd: CurrencyRate;
  eur: CurrencyRate;
}

export interface ExchangeRateAPIResponse {
  rates: {
    USD: number;
    EUR: number;
  };
  base: string;
  date: string;
}

export class CurrencyService {
  private static readonly API_URL =
    'https://api.exchangerate-api.com/v4/latest/BRL';
  private static readonly CACHE_KEY = 'currency_rates';
  private static readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

  /**
   * Busca cotações atuais do Dólar e Euro
   */
  static async getCurrentRates(): Promise<CurrencyRates> {
    try {
      // Verificar cache primeiro
      const cached = this.getCachedRates();
      if (cached && this.isCacheValid(cached.usd.lastUpdate)) {
        return cached;
      }

      // Buscar dados da API
      const response = await fetch(this.API_URL);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ExchangeRateAPIResponse = await response.json();

      // Calcular mudanças (simulado para demonstração)
      const previousRates = this.getCachedRates();
      const usdRate = 1 / data.rates.USD; // Converter de BRL para USD
      const eurRate = 1 / data.rates.EUR; // Converter de BRL para EUR

      const rates: CurrencyRates = {
        usd: {
          rate: usdRate,
          change: previousRates ? usdRate - previousRates.usd.rate : 0,
          trend: previousRates
            ? usdRate > previousRates.usd.rate
              ? 'up'
              : 'down'
            : 'up',
          lastUpdate: new Date(),
        },
        eur: {
          rate: eurRate,
          change: previousRates ? eurRate - previousRates.eur.rate : 0,
          trend: previousRates
            ? eurRate > previousRates.eur.rate
              ? 'up'
              : 'down'
            : 'up',
          lastUpdate: new Date(),
        },
      };

      // Salvar no cache
      this.setCachedRates(rates);

      return rates;
    } catch (error) {
      console.error('Error fetching currency rates:', error);

      // Retornar dados em cache ou valores padrão em caso de erro
      const cached = this.getCachedRates();
      if (cached) {
        return cached;
      }

      // Valores padrão de fallback
      return {
        usd: {
          rate: 5.42,
          change: 0,
          trend: 'up',
          lastUpdate: new Date(),
        },
        eur: {
          rate: 5.89,
          change: 0,
          trend: 'down',
          lastUpdate: new Date(),
        },
      };
    }
  }

  /**
   * Obtém dados do cache
   */
  private static getCachedRates(): CurrencyRates | null {
    try {
      const cached = localStorage.getItem(this.CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        // Converter string de data de volta para Date
        parsed.usd.lastUpdate = new Date(parsed.usd.lastUpdate);
        parsed.eur.lastUpdate = new Date(parsed.eur.lastUpdate);
        return parsed;
      }
    } catch (error) {
      console.error('Error reading cached currency rates:', error);
    }
    return null;
  }

  /**
   * Salva dados no cache
   */
  private static setCachedRates(rates: CurrencyRates): void {
    try {
      localStorage.setItem(this.CACHE_KEY, JSON.stringify(rates));
    } catch (error) {
      console.error('Error caching currency rates:', error);
    }
  }

  /**
   * Verifica se o cache ainda é válido
   */
  private static isCacheValid(lastUpdate: Date): boolean {
    const now = new Date();
    const diff = now.getTime() - lastUpdate.getTime();
    return diff < this.CACHE_DURATION;
  }

  /**
   * Formata valor monetário
   */
  static formatCurrency(
    value: number,
    currency: 'USD' | 'EUR' = 'USD'
  ): string {
    const symbol = currency === 'USD' ? '$' : '€';
    return `${symbol} ${value.toFixed(2)}`;
  }

  /**
   * Formata mudança percentual
   */
  static formatChange(change: number): string {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(2)}`;
  }
}
