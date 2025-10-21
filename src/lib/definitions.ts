export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'user';
};

export type BetOutcome = 'pending' | 'won' | 'lost';

export type Bet = {
  id: string;
  userId: string;
  sport: string;
  betType: string;
  amount: number;
  odds: number;
  outcome: BetOutcome;
  createdAt: string;
};
