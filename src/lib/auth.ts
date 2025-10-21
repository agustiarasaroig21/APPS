'use server';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { initializeServerSideFirebase, getSdks } from '@/lib/firebase-server';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { initializeAdminApp } from './firebase-admin';


const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export async function login(prevState: any, formData: FormData) {
  const validatedFields = loginSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      message: 'Invalid form data.',
    };
  }

  const { email, password } = validatedFields.data;
  const { auth } = getSdks(initializeServerSideFirebase());

  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    const idToken = await userCredential.user.getIdToken();
    const adminApp = initializeAdminApp();
    const adminAuth = getAdminAuth(adminApp);
    const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn: 60 * 60 * 24 * 5 * 1000 });
    cookies().set('session', sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // One week
      path: '/',
    });
  } catch (error: any) {
    if (error.code === 'auth/invalid-credential') {
      return { message: 'Invalid credentials. Please check your email and password.' };
    }
    // Return the actual Firebase error message to the user for better debugging
    return { message: `Login failed: ${error.message}` };
  }
  
  redirect('/hola');
}

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export async function register(prevState: any, formData: FormData) {
  const validatedFields = registerSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      message: 'Invalid form data.',
    };
  }

  const { name, email, password } = validatedFields.data;
  const { auth, firestore } = getSdks(initializeServerSideFirebase());

  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    await updateProfile(userCredential.user, { displayName: name });

    await setDoc(doc(firestore, 'users', userCredential.user.uid), {
      uid: userCredential.user.uid,
      name,
      email,
      role: 'user',
    });
  } catch (error: any) {
    if (error.code === 'auth/email-already-in-use') {
      return { message: 'An account with this email already exists.' };
    }
    console.error('Registration Error:', error);
    // Return the actual Firebase error message to the user
    return { message: `Failed to create account: ${error.message}` };
  }

  redirect('/login?registered=true');
}

export async function logout() {
  cookies().delete('session');
  redirect('/login');
}
