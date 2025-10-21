'use server';

import { revalidatePath } from 'next/cache';
import { doc, updateDoc } from 'firebase/firestore';
import { z } from 'zod';
import { initializeServerSideFirebase, getSdks } from '@/lib/firebase-server';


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
     console.error(`[Server Action] Failed to update bet. Firestore error: ${e.message}`);
    return { message: `Failed to update bet: ${e.message}` };
  }

  revalidatePath('/dashboard');
  return { message: `Bet marked as ${outcome}.` };
}
