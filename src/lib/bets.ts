'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { getSdks } from '@/lib/firebase-server';
import { initializeServerSideFirebase } from './firebase-server';

const betSchema = z.object({
  sport: z.string().min(1, 'Sport is required'),
  betType: z.string().min(1, 'Bet type is required'),
  amount: z.coerce.number().positive('Amount must be positive'),
  odds: z.coerce.number().positive('Odds must be positive'),
  userId: z.string(),
});

export async function addBet(prevState: any, formData: FormData) {
  const validatedFields = betSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return { message: 'Invalid form data.' };
  }

  const { sport, betType, amount, odds, userId } = validatedFields.data;
  const { firestore } = getSdks(initializeServerSideFirebase());
  const betsCollection = collection(firestore, 'users', userId, 'bets');

  try {
    await addDoc(betsCollection, {
      userId,
      sport,
      betType,
      amount,
      odds,
      outcome: 'pending',
      createdAt: serverTimestamp(),
    });
  } catch (e: any) {
     console.error(e);
    return { message: 'Failed to add bet.' };
  }

  revalidatePath('/dashboard');
  return { message: 'Bet added successfully.' };
}

const updateBetOutcomeSchema = z.object({
  betId: z.string(),
  userId: z.string(),
  outcome: z.enum(['won', 'lost']),
});

export async function updateBetOutcome(prevState: any, formData: FormData) {
  const validatedFields = updateBetOutcomeSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return { message: 'Invalid data.' };
  }

  const { betId, userId, outcome } = validatedFields.data;
  const { firestore } = getSdks(initializeServerSideFirebase());
  const betDoc = doc(firestore, 'users', userId, 'bets', betId);

  try {
    await updateDoc(betDoc, { outcome });
  } catch (e) {
    return { message: 'Failed to update bet.' };
  }

  revalidatePath('/dashboard');
  return { message: `Bet marked as ${outcome}.` };
}
