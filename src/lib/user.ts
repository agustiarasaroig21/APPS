'use server';

import { cookies } from 'next/headers';
import { doc, getDoc } from 'firebase/firestore';
import type { User } from '@/lib/definitions';
import { getSdks, initializeServerSideFirebase } from './firebase-server';
import { getAuth } from 'firebase-admin/auth';
import { initializeAdminApp } from './firebase-admin';

export async function getAuthenticatedUser(): Promise<User | null> {
  const sessionCookie = cookies().get('session')?.value;

  if (!sessionCookie) {
    return null;
  }
  
  const adminApp = initializeAdminApp();
  const adminAuth = getAuth(adminApp);
  
  try {
    const decodedToken = await adminAuth.verifyIdToken(sessionCookie);
    
    if (!decodedToken) {
      return null;
    }

    const { firestore } = getSdks(initializeServerSideFirebase());
    const userDoc = await getDoc(doc(firestore, 'users', decodedToken.uid));

    if (userDoc.exists()) {
      return userDoc.data() as User;
    }
    
    return null;
  } catch (error) {
    console.error('Failed to verify session cookie:', error);
    // Clear the invalid cookie
    cookies().delete('session');
    return null;
  }
}
