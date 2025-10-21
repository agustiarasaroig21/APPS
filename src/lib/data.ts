import type { User, Bet } from '@/lib/definitions';

// Mock password hash (in a real app, use a library like bcrypt)
const mockPasswordHash = '$2b$10$fakesaltandpepperfortesting';

const users: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@example.com', passwordHash: mockPasswordHash, role: 'admin' },
  { id: '2', name: 'Alice Johnson', email: 'alice@example.com', passwordHash: mockPasswordHash, role: 'user' },
  { id: '3', name: 'Bob Williams', email: 'bob@example.com', passwordHash: mockPasswordHash, role: 'user' },
  { id: '4', name: 'Charlie Brown', email: 'charlie@example.com', passwordHash: mockPasswordHash, role: 'user' },
];

const bets: Bet[] = [
  { id: 'b1', userId: '2', sport: 'Soccer', betType: 'Match Winner', amount: 50, odds: 2.5, outcome: 'won', createdAt: '2024-07-20T10:00:00Z' },
  { id: 'b2', userId: '2', sport: 'Basketball', betType: 'Total Points (Over/Under)', amount: 25, odds: 1.9, outcome: 'lost', createdAt: '2024-07-21T15:30:00Z' },
  { id: 'b3', userId: '2', sport: 'Tennis', betType: 'Set Winner', amount: 30, odds: 3.1, outcome: 'pending', createdAt: '2024-07-22T12:00:00Z' },
  { id: 'b4', userId: '3', sport: 'Soccer', betType: 'Correct Score', amount: 10, odds: 8.0, outcome: 'lost', createdAt: '2024-07-19T19:45:00Z' },
  { id: 'b5', userId: '3', sport: 'American Football', betType: 'Handicap', amount: 100, odds: 2.1, outcome: 'won', createdAt: '2024-07-21T20:00:00Z' },
  { id: 'b6', userId: '2', sport: 'Soccer', betType: 'Both Teams to Score', amount: 40, odds: 1.85, outcome: 'won', createdAt: '2024-07-23T18:00:00Z' },
  { id: 'b7', userId: '2', sport: 'eSports', betType: 'Map Winner', amount: 20, odds: 2.2, outcome: 'pending', createdAt: '2024-07-24T14:00:00Z' },
];

// In a real app, these would be async functions querying a database.
export const db = {
  users: {
    find: (predicate: (user: User) => boolean) => Promise.resolve(users.find(predicate)),
    findAll: () => Promise.resolve(users),
    create: (data: Omit<User, 'id'>) => {
      const newUser: User = { ...data, id: String(Date.now()) };
      users.push(newUser);
      return Promise.resolve(newUser);
    },
  },
  bets: {
    find: (predicate: (bet: Bet) => boolean) => Promise.resolve(bets.find(predicate)),
    findAll: (predicate: (bet: Bet) => boolean) => Promise.resolve(bets.filter(predicate)),
    create: (data: Omit<Bet, 'id'>) => {
      const newBet: Bet = { ...data, id: `b${Date.now()}` };
      bets.unshift(newBet); // Add to the beginning of the array
      return Promise.resolve(newBet);
    },
    update: (id: string, data: Partial<Omit<Bet, 'id'>>) => {
      const betIndex = bets.findIndex(b => b.id === id);
      if (betIndex > -1) {
        bets[betIndex] = { ...bets[betIndex], ...data };
        return Promise.resolve(bets[betIndex]);
      }
      return Promise.resolve(undefined);
    },
  },
};
