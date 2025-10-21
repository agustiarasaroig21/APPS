'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from './data';
import { createSession, deleteSession } from './session';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export async function login(prevState: any, formData: FormData) {
  const validatedFields = loginSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      message: 'Invalid form data.',
    };
  }

  const { email, password } = validatedFields.data;

  try {
    // In a real app, this would be a single database query.
    // For our mock data, we check both the initial list and any newly created users.
    const allUsers = await db.users.findAll();
    const user = allUsers.find(u => u.email === email);
    
    // In a real app, you'd compare password hashes, e.g., with bcrypt.compare()
    // For this mock app, we'll just check if the user exists and the password is not empty.
    if (user && password) {
      await createSession(user.id);
    } else {
      return { message: 'Invalid credentials.' };
    }
  } catch (error) {
    return { message: 'An error occurred during login.' };
  }

  revalidatePath('/');
  redirect('/dashboard');
}

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});


export async function register(prevState: any, formData: FormData) {
  const validatedFields = registerSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      message: 'Invalid form data.',
    };
  }
  
  const { name, email, password } = validatedFields.data;

  const allUsers = await db.users.findAll();
  const existingUser = allUsers.find(u => u.email === email);

  if (existingUser) {
    return { message: 'An account with this email already exists.' };
  }

  // In a real app, hash the password
  // const passwordHash = await bcrypt.hash(password, 10);
  const passwordHash = '$2b$10$fakesaltandpepperfortesting';

  try {
    await db.users.create({ name, email, passwordHash, role: 'user' });
  } catch (error) {
    return { message: 'Failed to create account.' };
  }

  revalidatePath('/login');
  redirect('/login?registered=true');
}


export async function logout() {
  await deleteSession();
  redirect('/login');
}

const betSchema = z.object({
  sport: z.string().min(1, 'Sport is required'),
  betType: z.string().min(1, 'Bet type is required'),
  amount: z.coerce.number().positive('Amount must be positive'),
  odds: z.coerce.number().positive('Odds must be positive'),
  userId: z.string()
});

export async function addBet(prevState: any, formData: FormData) {
  const validatedFields = betSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return { message: 'Invalid form data.' };
  }

  const { sport, betType, amount, odds, userId } = validatedFields.data;

  try {
    await db.bets.create({
      userId,
      sport,
      betType,
      amount,
      odds,
      outcome: 'pending',
      createdAt: new Date().toISOString(),
    });
  } catch (e) {
    return { message: 'Failed to add bet.' };
  }

  revalidatePath('/dashboard');
  return { message: 'Bet added successfully.' };
}

const updateBetOutcomeSchema = z.object({
  betId: z.string(),
  outcome: z.enum(['won', 'lost']),
});

export async function updateBetOutcome(prevState: any, formData: FormData) {
  const validatedFields = updateBetOutcomeSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return { message: 'Invalid data.' };
  }

  const { betId, outcome } = validatedFields.data;

  try {
    await db.bets.update(betId, { outcome });
  } catch (e) {
    return { message: 'Failed to update bet.' };
  }

  revalidatePath('/dashboard');
  return { message: `Bet marked as ${outcome}.` };
}
