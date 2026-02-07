import { format, subDays, startOfDay } from 'date-fns';

export interface CampaignData {
  id: string;
  name: string;
  channel: 'google' | 'facebook';
  client: string;
  status: 'active' | 'paused' | 'ended';
  impressions: number;
  clicks: number;
  conversions: number;
  cost: number;
  date: string;
  ctr: number;
  cpc: number;
  cpa: number;
  roi: number;
  key?: string;
  title?: string;
  value?:string | number;
  format: 'currency' | 'percentage';
}

export interface DashboardMetrics {
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  totalCost: number;
  avgCtr: number;
  avgCpc: number;
  avgCpa: number;
  avgRoi: number;
  title: string;
  value: number;
}

const clients = [
  'Empresa A',
  'Empresa B',
  'Empresa C',
  'Empresa D',
  'Empresa E',
];
const campaignTypes = [
  'Search Brand',
  'Search Generic',
  'Display Remarketing',
  'Shopping',
  'Facebook Awareness',
  'Facebook Conversion',
  'Instagram Stories',
  'Video Ads',
];

// Generate mock campaign data for the last 30 days
export function generateMockCampaignData(): CampaignData[] {
  const data: CampaignData[] = [];
  const today = new Date();

  for (let i = 0; i < 30; i++) {
    const date = format(subDays(today, i), 'yyyy-MM-dd');

    // Generate 5-10 campaigns per day
    const campaignsPerDay = Math.floor(Math.random() * 6) + 5;

    for (let j = 0; j < campaignsPerDay; j++) {
      const channel = Math.random() > 0.5 ? 'google' : 'facebook';
      const impressions = Math.floor(Math.random() * 10000) + 1000;
      const clicks = Math.floor(impressions * (Math.random() * 0.05 + 0.01));
      const conversions = Math.floor(clicks * (Math.random() * 0.15 + 0.02));
      const cost = Math.floor((Math.random() * 1000 + 100) * 100) / 100;
      const ctr = (clicks / impressions) * 100;
      const cpc = cost / clicks;
      const cpa = conversions > 0 ? cost / conversions : 0;
      const roi =
        conversions > 0 ? ((conversions * 50 - cost) / cost) * 100 : -100;

      data.push({
        id: `${date}-${j}`,
        name: `${
          campaignTypes[Math.floor(Math.random() * campaignTypes.length)]
        } ${j + 1}`,
        channel,
        client: clients[Math.floor(Math.random() * clients.length)],
        status:
          Math.random() > 0.1
            ? 'active'
            : Math.random() > 0.5
            ? 'paused'
            : 'ended',
        impressions,
        clicks,
        conversions,
        cost,
        date,
        ctr: Math.round(ctr * 100) / 100,
        cpc: Math.round(cpc * 100) / 100,
        cpa: Math.round(cpa * 100) / 100,
        roi: Math.round(roi * 100) / 100,
      });
    }
  }

  return data.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export function calculateMetrics(data: CampaignData[]): DashboardMetrics {
  const totals = data.reduce(
    (acc, campaign) => ({
      impressions: acc.impressions + campaign.impressions,
      clicks: acc.clicks + campaign.clicks,
      conversions: acc.conversions + campaign.conversions,
      cost: acc.cost + campaign.cost,
    }),
    { impressions: 0, clicks: 0, conversions: 0, cost: 0 }
  );

  return {
    totalImpressions: totals.impressions,
    totalClicks: totals.clicks,
    totalConversions: totals.conversions,
    totalCost: Math.round(totals.cost * 100) / 100,
    avgCtr:
      totals.impressions > 0
        ? Math.round((totals.clicks / totals.impressions) * 10000) / 100
        : 0,
    avgCpc:
      totals.clicks > 0
        ? Math.round((totals.cost / totals.clicks) * 100) / 100
        : 0,
    avgCpa:
      totals.conversions > 0
        ? Math.round((totals.cost / totals.conversions) * 100) / 100
        : 0,
    avgRoi:
      totals.cost > 0
        ? Math.round(
            ((totals.conversions * 50 - totals.cost) / totals.cost) * 10000
          ) / 100
        : 0,
  };
}

export function getChartData(
  data: CampaignData[],
  groupBy: 'date' | 'channel' | 'client' = 'date'
) {
  const grouped = data.reduce((acc, campaign) => {
    const key =
      groupBy === 'date'
        ? campaign.date
        : groupBy === 'channel'
        ? campaign.channel
        : campaign.client;

    if (!acc[key]) {
      acc[key] = {
        name: key,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        cost: 0,
      };
    }

    acc[key].impressions += campaign.impressions;
    acc[key].clicks += campaign.clicks;
    acc[key].conversions += campaign.conversions;
    acc[key].cost += campaign.cost;

    return acc;
  }, {} as Record<string, any>);

  return Object.values(grouped).map((item: any) => ({
    ...item,
    cost: Math.round(item.cost * 100) / 100,
    ctr:
      item.impressions > 0
        ? Math.round((item.clicks / item.impressions) * 10000) / 100
        : 0,
    cpc:
      item.clicks > 0 ? Math.round((item.cost / item.clicks) * 100) / 100 : 0,
  }));
}
