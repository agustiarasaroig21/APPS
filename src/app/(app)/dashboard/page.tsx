'use client';
import { useUser, useCollection, useMemoFirebase, useFirestore } from '@/firebase';
import { redirect } from 'next/navigation';
import type { Bet } from '@/lib/definitions';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { BetFilters } from '@/components/dashboard/bet-filters';
import { AddBetDialog } from '@/components/dashboard/add-bet-dialog';
import { BetCard } from '@/components/dashboard/bet-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useSearchParams } from 'next/navigation';
import { collection, query, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';


function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-24" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-28 rounded-lg" />
      </div>
      <Card>
        <CardHeader>
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-10 w-40" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-36 rounded-lg" />
            <Skeleton className="h-36 rounded-lg" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const searchParams = useSearchParams();

  // 1. Wait until user loading is complete
  if (isUserLoading) {
    return <DashboardSkeleton />;
  }

  // 2. If loading is done and there's no user, redirect
  if (!user) {
    return redirect('/login');
  }

  // From here, we know we have a user.
  const sportFilter = searchParams.get('sport');
  const outcomeFilter = searchParams.get('outcome');

  const betsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    
    const baseCollection = collection(firestore, 'users', user.uid, 'bets');
    const conditions = [];
    if (sportFilter) {
      conditions.push(where('sport', '==', sportFilter));
    }
    if (outcomeFilter) {
      conditions.push(where('outcome', '==', outcomeFilter));
    }

    return conditions.length > 0 ? query(baseCollection, ...conditions) : query(baseCollection);
  }, [firestore, user.uid, sportFilter, outcomeFilter]);


  const { data: bets, isLoading: areBetsLoading, error: betsError } = useCollection<Bet>(betsQuery);

  const allBetsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'users', user.uid, 'bets');
  }, [firestore, user.uid]);

  const { data: allBets, isLoading: areAllBetsLoading, error: allBetsError } = useCollection<Bet>(allBetsQuery);
  
  // 3. If there is a data loading error, stop and throw it.
  // global-error.tsx will catch this and display it properly.
  if (betsError) {
    throw betsError;
  }
  if (allBetsError) {
    throw allBetsError;
  }
  
  const uniqueSports = allBets ? [...new Set(allBets.map(b => b.sport))] : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Welcome, {user.displayName || 'User'}!</h1>
        <AddBetDialog userId={user.uid} />
      </div>

      {(areAllBetsLoading || !allBets) ? <Skeleton className="h-28 w-full"/> : <StatsCards bets={allBets || []} />}

      <Card>
        <CardHeader>
          <CardTitle>Bet History</CardTitle>
          <CardDescription>View and manage your past bets.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <BetFilters sports={uniqueSports} />
          
          <div className="space-y-4">
            {(areBetsLoading || areAllBetsLoading) ? (
               <div className="space-y-4">
                <Skeleton className="h-36" />
                <Skeleton className="h-36" />
              </div>
            ) : bets && bets.length > 0 ? (
              bets.map((bet) => <BetCard key={bet.id} bet={bet} />)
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
