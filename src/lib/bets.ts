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
  event: z.string().min(1, 'Event is required'),
  amount: z.coerce.number().positive('Amount must be positive'),
  odds: z.coerce.number().positive('Odds must be positive'),
  userId: z.string(),
});

export async function addBet(prevState: any, formData: FormData) {
  const validatedFields = betSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    // Handling validation errors to be more specific
    const errorMessages = validatedFields.error.errors.map(e => e.message).join(', ');
    return { message: `Invalid form data: ${errorMessages}` };
  }

  const { sport, betType, event, amount, odds, userId } = validatedFields.data;
  const { firestore } = getSdks(initializeServerSideFirebase());
  const betsCollection = collection(firestore, 'users', userId, 'bets');

  const betData = {
    userId,
    sport,
    betType,
    event,
    amount,
    odds,
    outcome: 'pending',
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(betsCollection, betData);
    await updateDoc(docRef, { id: docRef.id });

  } catch (e: any) {
    console.error(`[Server Action] Failed to add bet. Firestore error: ${e.message}`);
    // Return the actual error message for better debugging on the client.
    return { message: `Failed to add bet: ${e.message}` };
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
  const updateData = { outcome };

  try {
    // This is a server action, client-side error handling won't apply here
    await updateDoc(betDoc, updateData);
  } catch (e: any) {
     console.error(`[Server Action] Failed to update bet. Firestore error: ${e.message}`);
    return { message: `Failed to update bet: ${e.message}` };
  }

  revalidatePath('/dashboard');
  return { message: `Bet marked as ${outcome}.` };
}
