'use server';

import { cookies } from 'next/headers';
import { doc, getDoc } from 'firebase/firestore';
import type { User } from '@/lib/definitions';
import { getSdks, initializeServerSideFirebase } from './firebase-server';

export async function getAuthenticatedUser(): Promise<User | null> {
  // 1. Get the session cookie
  const sessionCookie = cookies().get('session')?.value;

  // 2. If there's no cookie, the user is not authenticated.
  if (!sessionCookie) {
    return null;
  }

  // 3. The cookie value is the UID. Use it to fetch the user from Firestore.
  // This is a simplified approach. In a production app, you would verify an ID token.
  try {
    const { firestore } = getSdks(initializeServerSideFirebase());
    const userDocRef = doc(firestore, 'users', sessionCookie);
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists()) {
      // 4. If the user document is found, return the user data.
      return userDoc.data() as User;
    }

    // 5. If the user document doesn't exist, the session is invalid.
    return null;
  } catch (error) {
    console.error('Failed to get authenticated user:', error);
    // If there's any error fetching the user, treat them as unauthenticated.
    return null;
  }
}
