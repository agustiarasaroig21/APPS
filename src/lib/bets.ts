'use client';

import { z } from 'zod';
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
  Firestore,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { Bet } from './definitions';

const betSchema = z.object({
  sport: z.string().min(1, 'Sport is required'),
  betType: z.string().min(1, 'Bet type is required'),
  event: z.string().min(1, 'Event is required'),
  amount: z.coerce.number().positive('Amount must be positive'),
  odds: z.coerce.number().positive('Odds must be positive'),
});

export async function addBet(
  firestore: Firestore,
  userId: string,
  betData: Omit<Bet, 'id' | 'userId' | 'outcome' | 'createdAt'>
) {
  const validatedFields = betSchema.safeParse(betData);

  if (!validatedFields.success) {
    const errorMessages = validatedFields.error.errors.map(e => e.message).join(', ');
    throw new Error(`Invalid form data: ${errorMessages}`);
  }

  const betsCollection = collection(firestore, 'users', userId, 'bets');

  const newBetData = {
    ...validatedFields.data,
    userId,
    outcome: 'pending' as const,
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(betsCollection, newBetData);
    // Update the document with its own ID. This is a non-blocking update.
    updateDoc(docRef, { id: docRef.id }).catch(serverError => {
       // Even if this secondary update fails, the primary document was created.
       // We can still log this as a permission error for debugging.
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: { id: docRef.id },
        })
      );
    });
  } catch (e: any) {
    // This is the primary error handler for the addDoc call.
    const permissionError = new FirestorePermissionError({
      path: betsCollection.path,
      operation: 'create',
      requestResourceData: newBetData,
    });
    errorEmitter.emit('permission-error', permissionError);
    // Re-throw the error so the UI can catch it and display a toast.
    throw permissionError;
  }
  
  // This is a client-side function, so revalidatePath won't work here.
  // The real-time listener from useCollection will update the UI automatically.
}
