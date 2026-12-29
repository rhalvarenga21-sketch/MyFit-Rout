import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { buildPasswordRecoveryRedirect, normalizeEmail } from '../utils/passwordRecovery';
import { Language } from '../types';

const safeAuthError = (error: any) => {
  const message = String(error?.message || '').toLowerCase();
  if (!isSupabaseConfigured) return new Error('App configuration is missing in this environment. Please contact support.');
  if (message.includes('email not confirmed')) return new Error('Please confirm your email before signing in.');
  if (message.includes('invalid login credentials')) return new Error('Email or password is incorrect.');
  if (message.includes('rate limit') || message.includes('too many')) return new Error('Too many attempts. Please wait a few minutes and try again.');
  if (message.includes('fetch') || message.includes('network')) return new Error('Connection problem. Please check your internet and try again.');
  return new Error('Login failed. Please check your email and password and try again.');
};

export const authService = {
  signIn: async (email: string, pass: string) => {
    if (!isSupabaseConfigured) throw safeAuthError(null);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizeEmail(email),
      password: pass,
    });
    if (error) throw safeAuthError(error);
    return data.user;
  },
  signUp: async (email: string, pass: string, name: string) => {
    if (!isSupabaseConfigured) throw safeAuthError(null);
    const { data, error } = await supabase.auth.signUp({
      email: normalizeEmail(email),
      password: pass,
      options: { data: { name } },
    });
    if (error) throw safeAuthError(error);
    return data.user;
  },
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },
  resetPassword: async (email: string, language: Language = Language.PT) => {
    const redirectTo = buildPasswordRecoveryRedirect(window.location.origin, language, import.meta.env.VITE_APP_URL);
    const { error } = await supabase.auth.resetPasswordForEmail(normalizeEmail(email), { redirectTo });
    if (error) throw error;
  },
  getSession: async () => {
    const { data } = await supabase.auth.getSession();
    return data.session;
  },
  onAuthStateChange: (callback: (user: any, event?: string) => void) => {
    return supabase.auth.onAuthStateChange((event, session) => callback(session?.user || null, event));
  },
};
