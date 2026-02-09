import { useCallback } from 'react';
import { apiService, type CampaignMetricsResponse } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export function useApi() {
  const { isAuthenticated } = useAuth();

  const getCampaignMetrics = useCallback(async (): Promise<
    CampaignMetricsResponse
  > => {
    if (!isAuthenticated) {
      throw new Error('User not authenticated');
    }

    return apiService.getCampaignMetrics("");
  }, [isAuthenticated]);

  return {
    getCampaignMetrics,
    isAuthenticated,
  };
}
