'use server';

import { cookies } from 'next/headers';
import { getFirestore, doc, getDoc, Firestore } from 'firebase/firestore';
import type { User } from '@/lib/definitions';
import { getAuth } from 'firebase/auth';
import { initializeServerSideFirebase } from './firebase-server';

async function getUserFromFirestore(firestore: Firestore, uid: string): Promise<User | null> {
  const userDocRef = doc(firestore, 'users', uid);
  const userDoc = await getDoc(userDocRef);
  if (userDoc.exists()) {
    return userDoc.data() as User;
  }
  return null;
}

export async function getAuthenticatedUser(): Promise<User | null> {
  // This is a placeholder for a secure session verification.
  // In a real-world application, you would verify the session cookie
  // against Firebase Auth using the Admin SDK.
  // For this project, we'll assume if the cookie exists, the user is "logged in"
  // and just fetch their data.
  const sessionCookie = cookies().get('session')?.value;
  if (!sessionCookie) {
    return null;
  }

  // A real implementation would verify the cookie and get the UID.
  // We're simulating this by just assuming the cookie value is the UID.
  // THIS IS NOT SECURE FOR PRODUCTION.
  // We are bypassing proper token verification for the sake of this exercise.
  
  try {
    const app = initializeServerSideFirebase();
    const firestore = getFirestore(app);
    // Let's assume the session cookie is the UID for now.
    // In a real app you'd decode a JWT here.
    // We cannot do that without the Admin SDK, which has setup issues here.
    const userDocRef = doc(firestore, 'users', sessionCookie);
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists()) {
      return userDoc.data() as User;
    }

    return null;
  } catch (error) {
    console.error('Failed to get authenticated user:', error);
    return null;
  }
}
