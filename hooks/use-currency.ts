import { useState, useEffect, useCallback } from 'react';
import { CurrencyService, CurrencyRates } from '@/lib/currency-service';

/**
 * Hook para gerenciar cotações de moedas
 */
export function useCurrency() {
  const [rates, setRates] = useState<CurrencyRates | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  /**
   * Carrega cotações atuais
   */
  const loadRates = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setLoading(true);
      }
      setError(null);

      const currentRates = await CurrencyService.getCurrentRates();
      setRates(currentRates);
      setInitialized(true);
    } catch (err) {
      console.error('Error loading currency rates:', err);
      setError('Erro ao carregar cotações');
    } finally {
      setLoading(false);
    }
  }, []);

  // Carregar cotações na inicialização (apenas uma vez)
  useEffect(() => {
    if (!initialized) {
      loadRates();
    }
  }, [initialized, loadRates]);

  return {
    rates,
    loading,
    error,
    formatCurrency: CurrencyService.formatCurrency,
    formatChange: CurrencyService.formatChange,
  };
}
