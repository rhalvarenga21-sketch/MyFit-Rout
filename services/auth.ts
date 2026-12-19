import { supabase } from '../lib/supabase';
import { buildPasswordRecoveryRedirect, normalizeEmail } from '../utils/passwordRecovery';
import { Language } from '../types';
export const authService = {
  // Login com Email/Senha
  signIn: async (email: string, pass: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });
    if (error) throw error;
    return data.user;
  },
  // Cadastro
  signUp: async (email: string, pass: string, name: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        data: {
          name: name, // Isso vai para o meta_data e pode ser usado no trigger de criação de perfil
        },
      },
    });
    if (error) throw error;
    return data.user;
  },
  // Logout
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },
  // Recuperar Senha. The caller intentionally shows the same message whether
  // or not an account exists; this only reports transport/config failures to
  // internal handling and never confirms account existence to the UI.
  resetPassword: async (email: string, language: Language = Language.PT) => {
    const redirectTo = buildPasswordRecoveryRedirect(
      window.location.origin,
      language,
      import.meta.env.VITE_APP_URL,
    );
    const { error } = await supabase.auth.resetPasswordForEmail(normalizeEmail(email), {
      redirectTo,
    });
    if (error) throw error;
  },
  // Verificar Sessão Atual
  getSession: async () => {
    const { data } = await supabase.auth.getSession();
    return data.session;
  },
  // Ouvir mudanças de estado (Login/Logout em tempo real)
  onAuthStateChange: (callback: (user: any, event?: string) => void) => {
    return supabase.auth.onAuthStateChange((event, session) => {
      callback(session?.user || null, event);
    });
  }
};