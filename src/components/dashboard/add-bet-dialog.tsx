'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { addBet } from '@/lib/bets';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

const sports = ["Soccer", "Basketball", "Tennis", "American Football", "Baseball", "Hockey"];
const betTypes = ["Ganador del Partido", "Más/Menos Goles", "Más/Menos Tarjetas", "Ambos Marcan", "Doble Oportunidad"];

export function AddBetDialog({ userId }: { userId: string }) {
  const [state, dispatch] = useActionState(addBet, undefined);
  const { pending } = useFormStatus();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const [amount, setAmount] = useState(0);
  const [odds, setOdds] = useState(0);

  const potentialWinnings = (amount > 0 && odds > 0) ? (amount * odds) : 0;

  useEffect(() => {
    if (state?.message && !pending) {
        if(state.message.includes('successfully')){
            toast({
                title: 'Success',
                description: state.message,
            });
            setIsOpen(false);
            setAmount(0);
            setOdds(0);
            formRef.current?.reset();
        } else {
            toast({
                title: 'Error',
                description: state.message,
                variant: 'destructive',
            });
        }
    }
  }, [state, pending, toast]);
  
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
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
        <form ref={formRef} action={dispatch} className="grid gap-4 py-4">
          <input type="hidden" name="userId" value={userId} />

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="sport" className="text-right">Sport</Label>
            <Select name="sport" required>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a sport" />
              </SelectTrigger>
              <SelectContent>
                {sports.map(sport => <SelectItem key={sport} value={sport}>{sport}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="betType" className="text-right">Bet Type</Label>
             <Select name="betType" required>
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
            <Input id="event" name="event" placeholder="e.g. Real Madrid vs Barcelona" className="col-span-3" required />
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
            <Button type="submit" aria-disabled={pending}>
              {pending ? 'Saving...' : 'Save Bet'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
