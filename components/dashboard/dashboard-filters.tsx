'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { Filter, RefreshCw } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import { type CampaignData } from '@/lib/mock-data';
import { subDays } from 'date-fns';

interface DashboardFiltersProps {
  data: CampaignData[];
  sites?: string[];
  onFilterChange: (filters: any) => void;
  propsChannel?: string;
}

export default function DashboardFilters({
  data,
  sites = [],
  onFilterChange,
  propsChannel = 'all',
}: DashboardFiltersProps) {
  const today = new Date();
  const [dateRange, setDateRange] = useState<DateRange>(() => ({
    from: subDays(new Date(), 7),
    to: new Date(),
  }));
  const [channel, setChannel] = useState<string>(propsChannel);
  const [client, setClient] = useState<string>('all');
  const [status, setStatus] = useState<string>('all');
  const [selectedSites, setSelectedSites] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const hasInitializedSites = useRef(false);

  useEffect(() => {
    setChannel(propsChannel);
  }, [propsChannel]);

  const uniqueSites = Array.from(
    new Set(sites.filter((site) => site && site.trim().length > 0))
  ).sort();

  const allSitesSelected =
    uniqueSites.length > 0 && selectedSites.length === uniqueSites.length;

  const createRange = (days: number) => {
    const today = new Date();
    return { from: subDays(today, days), to: today };
  };

  const getTodayRange = () => ({ from: today, to: today });

  const getYesterdayRange = () => {
    const yesterday = subDays(new Date(), 1);
    return { from: yesterday, to: yesterday };
  };

  const validateDateRange = (range?: DateRange | null) => {
    if (!range?.from || !range?.to) return { valid: true };

    const diff =
      (range.to.getTime() - range.from.getTime()) / (1000 * 60 * 60 * 24);

    if (diff < 0) {
      return {
        valid: false,
        message: 'A data final não pode ser anterior à data inicial.',
      };
    }

    if (diff > 30) {
      return {
        valid: false,
        message: 'O intervalo máximo permitido é de 30 dias.',
      };
    }

    return { valid: true };
  };

  const applyFilters = (
    rangeOverride?: DateRange | null,
    sitesOverride?: string[]
  ) => {
    let rangeToApply = rangeOverride ?? dateRange;
    if (!rangeToApply?.from || !rangeToApply?.to) {
      rangeToApply = { from: today, to: today };
    }

    const sitesToApply = sitesOverride ?? selectedSites;
    const validation = validateDateRange(rangeToApply);

    if (!validation.valid) {
      setErrorMessage(validation.message || 'Intervalo de datas inválido.');
      return;
    }

    setErrorMessage('');
    onFilterChange({
      dateRange: rangeToApply,
      channel,
      client,
      status,
      sites: sitesToApply,
    });
  };

  useEffect(() => {
    if (hasInitializedSites.current || sites.length === 0) return;

    setSelectedSites(sites);
    applyFilters(undefined, sites);
    hasInitializedSites.current = true;
  }, [sites]);

  const toggleSite = (site: string) => {
    setSelectedSites((prev) => {
      const next = prev.includes(site)
        ? prev.filter((s) => s !== site)
        : [...prev, site];
      applyFilters(undefined, next);
      return next;
    });
  };

  const toggleAllSites = () => {
    const next = allSitesSelected ? [] : uniqueSites;
    setSelectedSites(next);
    applyFilters(undefined, next);
  };

  const handleQuickRange = (range: DateRange) => {
    setDateRange(range);
    applyFilters(range);
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-2 border-b pb-3">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filtros</span>
        </div>

        {/* Main Filters */}
        <div className="flex flex-col md:flex-row gap-6 items-end">
          <div className="space-y-2 flex-1">
            <Label>Período</Label>
            <DateRangePicker
              className="h-10 w-full"
              dateRange={dateRange}
              onDateRangeChange={(range) => {
                const nextRange = range || { from: undefined, to: undefined };
                setDateRange(nextRange);
                if (nextRange.from && nextRange.to) {
                  applyFilters(nextRange);
                }
              }}
            />
          </div>

          <div className="space-y-2 flex-1">
            <Label>Sites</Label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-between h-10"
                >
                  {selectedSites.length > 0
                    ? `Sites (${selectedSites.length})`
                    : 'Selecione os sites'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64 max-h-72 overflow-auto">
                <DropdownMenuLabel>Sites</DropdownMenuLabel>
                <DropdownMenuSeparator />

                {uniqueSites.length === 0 ? (
                  <div className="px-2 py-1.5 text-sm text-muted-foreground">
                    Nenhum site disponível
                  </div>
                ) : (
                  <>
                    <DropdownMenuCheckboxItem
                      checked={allSitesSelected}
                      onCheckedChange={toggleAllSites}
                    >
                      Todos os sites
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuSeparator />
                    {uniqueSites.map((site) => (
                      <DropdownMenuCheckboxItem
                        key={site}
                        checked={selectedSites.includes(site)}
                        onCheckedChange={() => toggleSite(site)}
                      >
                        {site}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Error */}

        {errorMessage && (
          <p className="text-sm text-red-500">{errorMessage}</p>
        )}

        {/* Quick ranges */}
        <div className="flex flex-wrap items-center gap-2 bg-muted/40 p-3 rounded-lg">
          <Label className="text-xs uppercase tracking-wide text-muted-foreground mr-2">
            Períodos padrão
          </Label>

          <Button
            variant="secondary"
            size="sm"
            className="h-8 px-3 text-xs gap-1"
            onClick={() => handleQuickRange(getTodayRange())}
          >
            <RefreshCw className="w-3 h-3" /> Hoje
          </Button>

          <Button
            variant="secondary"
            size="sm"
            className="h-8 px-3 text-xs gap-1"
            onClick={() => handleQuickRange(getYesterdayRange())}
          >
            <RefreshCw className="w-3 h-3" /> Ontem
          </Button>

          <Button
            variant="secondary"
            size="sm"
            className="h-8 px-3 text-xs gap-1"
            onClick={() => handleQuickRange(createRange(7))}
          >
            <RefreshCw className="w-3 h-3" /> Últimos 7 dias
          </Button>

          <Button
            variant="secondary"
            size="sm"
            className="h-8 px-3 text-xs gap-1"
            onClick={() => handleQuickRange(createRange(30))}
          >
            <RefreshCw className="w-3 h-3" /> Últimos 30 dias
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
