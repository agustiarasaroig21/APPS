'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '../ui/input';

export function BetFilters({ sports, betTypes }: { sports: string[], betTypes: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }
      return params.toString();
    },
    [searchParams]
  );
  
  const handleFilterChange = (name: string, value: string) => {
    router.push(pathname + '?' + createQueryString(name, value));
  };
  
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select onValueChange={(value) => handleFilterChange('sport', value === 'all' ? '' : value)} defaultValue={searchParams.get('sport') || 'all'}>
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Filter by sport" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Sports</SelectItem>
          {sports.map(sport => <SelectItem key={sport} value={sport}>{sport}</SelectItem>)}
        </SelectContent>
      </Select>
      
      <Select onValueChange={(value) => handleFilterChange('outcome', value === 'all' ? '' : value)} defaultValue={searchParams.get('outcome') || 'all'}>
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Filter by outcome" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Outcomes</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="won">Won</SelectItem>
          <SelectItem value="lost">Lost</SelectItem>
        </SelectContent>
      </Select>
      {/* Date range picker can be added here */}
      <Button variant="ghost" onClick={() => router.push(pathname)} className={searchParams.size > 0 ? 'visible' : 'invisible'}>
        Clear Filters
      </Button>
    </div>
  );
}
