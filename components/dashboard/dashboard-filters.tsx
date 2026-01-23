'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Filter, X } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import { type CampaignData } from '@/lib/mock-data';

interface DashboardFiltersProps {
  data: CampaignData[];
  onFilterChange: (filters: any) => void;
  propsChannel?: string;
}

export default function DashboardFilters({
  data,
  onFilterChange,
  propsChannel = 'all',
}: DashboardFiltersProps) {
  const [dateRange, setDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [channel, setChannel] = useState<string>(propsChannel);
  const [client, setClient] = useState<string>('all');
  const [status, setStatus] = useState<string>('all');

  useEffect(() => {
    setChannel(propsChannel);
  }, [propsChannel]);

  const uniqueClients = Array.from(
    new Set(data.map((item) => item.client))
  ).sort();
  const activeFiltersCount = [
    dateRange.from && dateRange.to ? 1 : 0,
    channel !== 'all' ? 1 : 0,
    client !== 'all' ? 1 : 0,
    status !== 'all' ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const applyFilters = () => {
    onFilterChange({
      dateRange: dateRange.from && dateRange.to ? dateRange : null,
      channel,
      client,
      status,
    });
  };

  const clearFilters = () => {
    setDateRange({ from: undefined, to: undefined });
    setChannel('all');
    setClient('all');
    setStatus('all');
    onFilterChange({
      dateRange: null,
      channel: 'all',
      client: 'all',
      status: 'all',
    });
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Filtros</span>
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="h-5">
                {activeFiltersCount}
              </Badge>
            )}
          </div>

          {/* Date Range Filter */}
          <DateRangePicker
            dateRange={dateRange}
            onDateRangeChange={(range) =>
              setDateRange(range || { from: undefined, to: undefined })
            }
          />

          {/* Channel Filter */}
          <Select value={channel} onValueChange={setChannel}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Canal" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os canais</SelectItem>
              <SelectItem value="gam">Google Ads</SelectItem>
              <SelectItem value="facebook">Facebook Ads</SelectItem>
            </SelectContent>
          </Select>

          {/* Client Filter */}
          <Select value={client} onValueChange={setClient}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Cliente" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os clientes</SelectItem>
              {uniqueClients.map((clientName) => (
                <SelectItem key={clientName} value={clientName}>
                  {clientName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Status Filter */}
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              <SelectItem value="active">Ativo</SelectItem>
              <SelectItem value="paused">Pausado</SelectItem>
              <SelectItem value="ended">Finalizado</SelectItem>
            </SelectContent>
          </Select>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2 ml-auto">
            <Button onClick={applyFilters} size="sm">
              Aplicar Filtros
            </Button>
            {activeFiltersCount > 0 && (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                <X className="h-4 w-4 mr-1" />
                Limpar
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
