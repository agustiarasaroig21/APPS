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
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';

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

  const betData = {
    userId,
    sport,
    betType,
    amount,
    odds,
    outcome: 'pending',
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(betsCollection, betData);
    const permissionError = new FirestorePermissionError({
      path: docRef.path,
      operation: 'create',
      requestResourceData: betData,
    });
    // This is a server action, so emitting to client-side listener won't work.
    // We can log the detailed error here for server-side debugging.
    // In a real app you might log this to a proper logging service.
    // For now, we will just return a generic message.
  } catch (e: any) {
    console.error(`Failed to add bet. Firestore error: ${e.message}`);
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
    await updateDoc(betDoc, updateData);
  } catch (e: any) {
    // We can't emit to the client from a server action.
    // We log the error on the server for debugging.
    const permissionError = new FirestorePermissionError({
      path: betDoc.path,
      operation: 'update',
      requestResourceData: updateData,
    });
    console.error(`Failed to update bet. Detailed error: ${permissionError.message}`);
    return { message: `Failed to update bet: ${e.message}` };
  }

  revalidatePath('/dashboard');
  return { message: `Bet marked as ${outcome}.` };
}
