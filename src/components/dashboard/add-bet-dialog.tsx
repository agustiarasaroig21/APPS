'use client';

import { addBet } from '@/lib/bets';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import type { Bet } from '@/lib/definitions';

const sports = ["Soccer", "Basketball", "Tennis", "American Football", "Baseball", "Hockey"];
const betTypes = ["Ganador del Partido", "Más/Menos Goles", "Más/Menos Tarjetas", "Ambos Marcan", "Doble Oportunidad"];

export function AddBetDialog({ userId }: { userId: string }) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [sport, setSport] = useState('');
  const [betType, setBetType] = useState('');
  const [event, setEvent] = useState('');
  const [amount, setAmount] = useState(0);
  const [odds, setOdds] = useState(0);

  const potentialWinnings = (amount > 0 && odds > 0) ? (amount * odds) : 0;

  const resetForm = () => {
    setSport('');
    setBetType('');
    setEvent('');
    setAmount(0);
    setOdds(0);
  };
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const betData = {
      sport,
      betType,
      event,
      amount,
      odds,
    };

    try {
      await addBet(firestore, userId, betData as Omit<Bet, 'id' | 'userId' | 'outcome' | 'createdAt'>);
      
      toast({
        title: 'Success',
        description: 'Bet added successfully.',
      });
      
      setIsOpen(false);
      resetForm();

    } catch (error: any) {
        toast({
            title: 'Error',
            description: error.message || 'Failed to add bet.',
            variant: 'destructive',
        });
    } finally {
        setIsLoading(false);
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) {
        resetForm();
      }
    }}>
      <DialogTrigger asChild>
        <Button size="sm" className="h-8 gap-1">
          <PlusCircle className="h-3.5 w-3.5" />
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
            Add Bet
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Log a New Bet</DialogTitle>
          <DialogDescription>
            Enter the details of your bet. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="sport" className="text-right">Sport</Label>
            <Select name="sport" required value={sport} onValueChange={setSport}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a sport" />
              </SelectTrigger>
              <SelectContent>
                {sports.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="betType" className="text-right">Bet Type</Label>
             <Select name="betType" required value={betType} onValueChange={setBetType}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a bet type" />
              </SelectTrigger>
              <SelectContent>
                {betTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="event" className="text-right">Event</Label>
            <Input id="event" name="event" placeholder="e.g. Real Madrid vs Barcelona" className="col-span-3" required value={event} onChange={(e) => setEvent(e.target.value)} />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amount" className="text-right">Amount ($)</Label>
            <Input 
              id="amount" 
              name="amount" 
              type="number" 
              step="0.01" 
              placeholder="e.g. 25.00" 
              className="col-span-3" 
              required
              value={amount || ''}
              onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="odds" className="text-right">Odds</Label>
            <Input 
              id="odds" 
              name="odds" 
              type="number" 
              step="0.01" 
              placeholder="e.g. 2.50" 
              className="col-span-3" 
              required
              value={odds || ''}
              onChange={(e) => setOdds(parseFloat(e.target.value) || 0)}
            />
          </div>

          {potentialWinnings > 0 && (
            <div className="mt-2 text-center text-sm bg-muted text-muted-foreground p-2 rounded-md">
                Potential Winnings: <span className="font-bold text-foreground">${potentialWinnings.toFixed(2)}</span>
            </div>
          )}

          <DialogFooter>
            <DialogClose asChild>
                <Button type="button" variant="secondary">Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Bet'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
