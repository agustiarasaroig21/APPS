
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

const sports = ["Fútbol", "Baloncesto", "Tenis", "Fútbol Americano", "Béisbol", "Hockey"];
const betTypes = ["Ganador del Partido", "Más/Menos Goles", "Más/Menos Tarjetas", "Ambos Marcan", "Doble Oportunidad"];

export function AddBetDialog({ userId }: { userId: string }) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [sport, setSport] = useState('');
  const [betType, setBetType] = useState('');
  const [event, setEvent] = useState('');
  const [betAmount, setBetAmount] = useState(0);
  const [odds, setOdds] = useState(0);

  const potentialWinnings = (betAmount > 0 && odds > 1) ? (betAmount * odds) - betAmount : 0;

  const resetForm = () => {
    setSport('');
    setBetType('');
    setEvent('');
    setBetAmount(0);
    setOdds(0);
  };
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    if (!firestore) {
      toast({
        title: 'Error',
        description: 'El servicio de base de datos no está disponible.',
        variant: 'destructive',
      });
      setIsLoading(false);
      return;
    }

    const betData = {
      sport,
      betType,
      event,
      betAmount: betAmount,
      odds,
    };

    try {
      await addBet(firestore, userId, betData as Omit<Bet, 'id' | 'userId' | 'outcome' | 'createdAt'>);
      
      toast({
        title: 'Éxito',
        description: 'Apuesta añadida correctamente.',
      });
      
      setIsOpen(false);
      resetForm();

    } catch (error: any) {
        toast({
            title: 'Error',
            description: error.message || 'No se pudo añadir la apuesta.',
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
            Añadir Apuesta
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Registrar Nueva Apuesta</DialogTitle>
          <DialogDescription>
            Introduce los detalles de tu apuesta. Haz clic en guardar cuando termines.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sport">Deporte</Label>
              <Select name="sport" required value={sport} onValueChange={setSport}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un deporte" />
                </SelectTrigger>
                <SelectContent>
                  {sports.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="betType">Tipo de Apuesta</Label>
              <Select name="betType" required value={betType} onValueChange={setBetType}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un tipo" />
                </SelectTrigger>
                <SelectContent>
                  {betTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="event">Evento</Label>
            <Input id="event" name="event" placeholder="Ej: Real Madrid vs Barcelona" required value={event} onChange={(e) => setEvent(e.target.value)} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="betAmount">Cantidad (€)</Label>
              <Input 
                id="betAmount" 
                name="betAmount" 
                type="number" 
                step="0.01" 
                placeholder="Ej: 25.00" 
                required
                value={betAmount || ''}
                onChange={(e) => setBetAmount(parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="odds">Cuota</Label>
              <Input 
                id="odds" 
                name="odds" 
                type="number" 
                step="0.01" 
                placeholder="Ej: 2.50" 
                required
                value={odds || ''}
                onChange={(e) => setOdds(parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>

          {potentialWinnings > 0 && (
            <div className="mt-2 text-center text-sm bg-muted text-muted-foreground p-3 rounded-lg">
                Ganancias Potenciales: <span className="font-bold text-lg text-foreground">€{potentialWinnings.toFixed(2)}</span>
            </div>
          )}

          <DialogFooter className="pt-4">
            <DialogClose asChild>
                <Button type="button" variant="secondary">Cancelar</Button>
            </DialogClose>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Guardando...' : 'Guardar Apuesta'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

