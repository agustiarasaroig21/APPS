import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { db } from '@/lib/data';
import type { Bet } from '@/lib/definitions';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { BetFilters } from '@/components/dashboard/bet-filters';
import { AddBetDialog } from '@/components/dashboard/add-bet-dialog';
import { BetCard } from '@/components/dashboard/bet-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: {
    sport?: string;
    outcome?: string;
    // Add other filters like date here
  };
}) {
  const { user } = await getSession();
  if (!user) {
    redirect('/login');
  }

  const allBets = await db.bets.findAll(bet => bet.userId === user.id);

  const sportFilter = searchParams?.sport;
  const outcomeFilter = searchParams?.outcome;

  const filteredBets = allBets.filter(bet => {
    const sportMatch = sportFilter ? bet.sport.toLowerCase() === sportFilter.toLowerCase() : true;
    const outcomeMatch = outcomeFilter ? bet.outcome === outcomeFilter : true;
    return sportMatch && outcomeMatch;
  });

  const uniqueSports = [...new Set(allBets.map(b => b.sport))];
  const uniqueBetTypes = [...new Set(allBets.map(b => b.betType))];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <AddBetDialog userId={user.id} />
      </div>

      <StatsCards bets={allBets} />

      <Card>
        <CardHeader>
          <CardTitle>Bet History</CardTitle>
          <CardDescription>View and manage your past bets.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <BetFilters sports={uniqueSports} betTypes={uniqueBetTypes} />
          
          <div className="space-y-4">
            {filteredBets.length > 0 ? (
              filteredBets.map((bet) => <BetCard key={bet.id} bet={bet} />)
            ) : (
              <div className="text-center py-10">
                <p className="text-muted-foreground">No bets found.</p>
                <p className="text-sm text-muted-foreground">Try adjusting your filters or adding a new bet.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
