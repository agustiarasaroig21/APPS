'use server';

import { cookies } from 'next/headers';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, doc, getDoc, Firestore } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import type { User } from '@/lib/definitions';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { initializeApp as initializeAdminApp, getApps as getAdminApps, App as AdminApp, cert } from 'firebase-admin/app';

// Helper to initialize Firebase App and services for server-side use
function initializeServerSideFirebase() {
  if (!getApps().length) {
    return initializeApp(firebaseConfig);
  }
  return getApp();
}

async function getUserFromFirestore(firestore: Firestore, uid: string): Promise<User | null> {
  const userDocRef = doc(firestore, 'users', uid);
  const userDoc = await getDoc(userDocRef);
  if (userDoc.exists()) {
    return userDoc.data() as User;
  }
  return null;
}

function getAdminApp() {
    if (getAdminApps().length > 0) {
        return getAdminApps()[0];
    }
    
    // This needs to be configured in your hosting environment.
    // For local development, you might use a .env.local file.
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!serviceAccount) {
        // Return null or throw an error if the service account is not available
        // in an environment where it's expected. For this case, we will return null
        // as the developer can run without it in some circumstances.
        return null;
    }

    try {
        const credential = cert(JSON.parse(serviceAccount));
        return initializeAdminApp({ credential });
    } catch (e) {
        console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT. Make sure it's a valid JSON string.", e);
        return null;
    }
}


export async function getAuthenticatedUser(): Promise<User | null> {
  const sessionCookie = cookies().get('session')?.value;
  if (!sessionCookie) {
    return null;
  }
  
  const adminApp = getAdminApp();
  if (!adminApp) {
    // If admin app isn't initialized, we can't verify the cookie.
    // This can happen in local dev if the service account isn't set up.
    // We'll proceed without an authenticated user.
    return null;
  }
  
  const adminAuth = getAdminAuth(adminApp);

  try {
    const decodedIdToken = await adminAuth.verifySessionCookie(sessionCookie, true);
    const app = initializeServerSideFirebase();
    const firestore = getFirestore(app);
    const user = await getUserFromFirestore(firestore, decodedIdToken.uid);
    return user;
  } catch (error) {
    // Session cookie is invalid or expired.
    // console.error('Session cookie verification failed:', error);
    return null;
  }
}
