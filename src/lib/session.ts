'use server';

import { cookies } from 'next/headers';
import { db } from '@/lib/data';
import type { User } from '@/lib/definitions';

type Session = {
  user: User | null;
  isLoggedIn: boolean;
};

export async function getSession(): Promise<Session> {
  const cookieStore = cookies();
  const userId = cookieStore.get('session_userId')?.value;

  if (!userId) {
    return { user: null, isLoggedIn: false };
  }

  try {
    // In a real app, this would be a single database query.
    // For our mock data, we check both the initial list and any newly created users.
    const allUsers = await db.users.findAll();
    const user = allUsers.find(u => u.id === userId);
    
    if (user) {
      return { user, isLoggedIn: true };
    }
  } catch (error) {
    console.error('Failed to fetch user:', error);
  }

  return { user: null, isLoggedIn: false };
}

export async function createSession(userId: string) {
  cookies().set('session_userId', userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // One week
    path: '/',
  });
}

export async function deleteSession() {
  cookies().delete('session_userId');
}
