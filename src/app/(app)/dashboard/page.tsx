
'use client';
import { useUser, useCollection, useMemoFirebase, useFirestore } from '@/firebase';
import type { Bet } from '@/lib/definitions';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { BetFilters } from '@/components/dashboard/bet-filters';
import { AddBetDialog } from '@/components/dashboard/add-bet-dialog';
import { BetCard } from '@/components/dashboard/bet-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useSearchParams } from 'next/navigation';
import { collection, query, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import type { User as FirebaseUser } from 'firebase/auth';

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

function DashboardContent({ user }: { user: FirebaseUser }) {
  const firestore = useFirestore();
  const searchParams = useSearchParams();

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
  
  if (betsError) {
     // This will be caught by the global error boundary
    throw betsError;
  }
  if (allBetsError) {
    // This will be caught by the global error boundary
    throw allBetsError;
  }
  
  const uniqueSports = allBets ? [...new Set(allBets.map(b => b.sport))] : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Welcome, {user.displayName || 'User'}!</h1>
        <AddBetDialog userId={user.uid} />
      </div>

      {(areAllBetsLoading || !allBets) ? <StatsCardsSkeleton /> : <StatsCards bets={allBets || []} />}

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

function StatsCardsSkeleton() {
  return (
     <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-28 rounded-lg" />
      </div>
  )
}

export default function DashboardPage() {
  // The authentication check is now handled by the AppLayout,
  // so we can safely assume the user is present here.
  const { user } = useUser();

  if (!user) {
    // This is a fallback, but the layout should prevent this.
    return <DashboardSkeleton />;
  }

  return <DashboardContent user={user} />;
}
