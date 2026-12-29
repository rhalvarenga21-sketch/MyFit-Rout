import React, { useState, useMemo, useEffect } from 'react';
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { trackEvent } from './utils/analytics';
import {
  Dumbbell, User, Flame, Trophy, Clock,
  Play, ShieldCheck, ChevronLeft, Send, X, Share2, Settings as SettingsIcon,
  LayoutList, Check, HeartPulse, Droplets, Utensils, Eye, EyeOff,
  Scale, Target, Timer, BookOpen, Layers, AlertCircle, Save, Edit, Edit3, Calendar, Lock, LogOut, CreditCard, Sparkles, CloudSync, RefreshCw, Mail, MessageCircle, Key, UserCircle, TrendingUp, Copy, Activity, Globe
} from 'lucide-react';
import {
  Language, UserProfile, DayPlan, UserRole, PresetWorkout, Gender, ActivityLevel, FitnessGoal, ExperienceLevel, CustomWorkout, SplitStyle, SubscriptionPlan, Exercise
} from './types';
import { translations } from './translations';
import { BETA_PRESETS } from './data/betaCatalog';
import { getAIFeedback } from './services/gemini';
import { WorkoutSummary } from './components/WorkoutSummary';
import { ActiveWorkout } from './components/ActiveWorkout';
import { CompletedWorkoutSummary } from './components/CompletedWorkoutSummary';
import { calculateDailyCalorieTarget, calculateWaterGoal, calculateBMR, calculateTDEE } from './utils/metrics';
import { BEGINNER_MAX_TRAINING_DAYS, buildScheduleFromDays, resolveBeginnerTrainingDays, scheduleWorkoutDays } from './utils/schedule';
import { safeStartTodayRoutine } from './utils/safeStart';
import { isPlausibleEmail, parsePasswordRecoveryCallback, validateNewPassword } from './utils/passwordRecovery';
import { WEEK2_LANDING_URL, WEEK2_PRIVACY_URL, captureWeek2Origin, week2Journey } from './utils/week2Pilot';
import { WorkoutCatalog } from './screens/WorkoutCatalog';
import { NutritionTracker } from './components/NutritionTracker';
import { ExerciseVideoPlayer } from './components/ExerciseVideoPlayer';
import { Settings } from './components/Settings';
import { ActivityHistory } from './components/ActivityHistory';
import { authService as mockAuth } from './services/auth';
import { syncProfileToCloud, fetchProfileFromCloud, completeWorkoutSession } from './services/database';

import { StorageService } from './services/storage';
import { NotificationService } from './services/notifications'; // Added import
import { getFoodById } from './data/foods';
import { useAutoSave } from './hooks/useAutoSave';
import { SyncStatus } from './components/SyncStatus';

import { supabase } from './lib/supabase';

const week2PrivacyCopy = (lang: Language) => lang === Language.PT ? {
  link: 'Política de Dados e Retenção',
  noticeTitle: 'Convite da sua academia',
  notice: 'Você entrou por um link/QR da academia. Ela é a controladora dos dados e o WEEK2 atua como operador do piloto: usamos apenas os dados mínimos para guiar sua jornada e gerar relatório agregado para a academia. Seu email não é vendido nem usado para marketing próprio do WEEK2.',
} : lang === Language.ES ? {
  link: 'Política de Datos y Retención',
  noticeTitle: 'Invitación de tu gimnasio',
  notice: 'Entraste por un enlace/QR del gimnasio. El gimnasio es el responsable de los datos y WEEK2 actúa como encargado del piloto: usamos solo los datos mínimos para guiar tu jornada y generar un informe agregado para el gimnasio. Tu email no se vende ni se usa para marketing propio de WEEK2.',
} : {
  link: 'Data & Retention Policy',
  noticeTitle: 'Invitation from your gym',
  notice: 'You joined through a gym link/QR code. The gym is the data controller and WEEK2 acts as the pilot processor: we use only the minimum data needed to guide your journey and produce an aggregate report for the gym. Your email is not sold or used for WEEK2’s own marketing.',
};

const PrivacyPolicyLink: React.FC<{ lang: Language; className?: string }> = ({ lang, className = '' }) => (
  <a href={WEEK2_PRIVACY_URL} target="_blank" rel="noreferrer" className={className || 'inline-flex items-center justify-center gap-2 text-[11px] font-black uppercase tracking-widest text-indigo-300 hover:text-indigo-200 underline underline-offset-4'}>
    <ShieldCheck size={14} /> {week2PrivacyCopy(lang).link}
  </a>
);

const Week2PrivacyNotice: React.FC<{ lang: Language; origin?: { gymSlug?: string; cohort?: string } | null; compact?: boolean }> = ({ lang, origin, compact = false }) => {
  if (!origin?.gymSlug && !origin?.cohort) return null;
  const copy = week2PrivacyCopy(lang);
  return (
    <section className={`${compact ? 'p-4' : 'p-5'} rounded-3xl border border-indigo-500/30 bg-indigo-500/10 text-left space-y-2`} aria-label={copy.noticeTitle}>
      <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300 flex items-center gap-2"><ShieldCheck size={14} /> {copy.noticeTitle}{origin.gymSlug ? ` · ${origin.gymSlug}` : ''}{origin.cohort ? ` · ${origin.cohort}` : ''}</p>
      <p className="text-xs font-bold leading-relaxed text-slate-200">{copy.notice}</p>
      <PrivacyPolicyLink lang={lang} />
    </section>
  );
};


const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<{ id: string, email: string } | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [week2Origin] = useState(() => captureWeek2Origin(window.location.search));
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [lang, setLangState] = useState<Language>(() => StorageService.getLanguage() || Language.PT);
  const [resetPasswordMode, setResetPasswordMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetStatus, setResetStatus] = useState<'idle' | 'checking' | 'ready' | 'error' | 'submitting' | 'success'>('idle');
  const [resetMessage, setResetMessage] = useState<string | null>(null);

// Password recovery callback: supports implicit tokens, PKCE code and
  // expired/error links. Tokens are removed from the visible URL as soon as
  // the recovery session is established or rejected.
  useEffect(() => {
    const callback = parsePasswordRecoveryCallback(window.location.search, window.location.hash);
    if (!callback.isRecovery) return;

    const requestedLanguage = callback.language?.toUpperCase();
    if (requestedLanguage === Language.PT || requestedLanguage === Language.EN || requestedLanguage === Language.ES) {
      StorageService.saveLanguage(requestedLanguage);
      setLangState(requestedLanguage);
    }

    setResetPasswordMode(true);
    setResetStatus('checking');
    const cleanUrl = () => window.history.replaceState({}, document.title, '/app');

    const establishRecoverySession = async () => {
      try {
        if (callback.errorCode) throw new Error(callback.errorCode);
        if (callback.code) {
          const { error } = await supabase.auth.exchangeCodeForSession(callback.code);
          if (error) throw error;
        } else if (callback.accessToken && callback.refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: callback.accessToken,
            refresh_token: callback.refreshToken,
          });
          if (error) throw error;
        } else {
          const { data } = await supabase.auth.getSession();
          if (!data.session) throw new Error('missing_recovery_session');
        }
        cleanUrl();
        setResetStatus('ready');
      } catch {
        cleanUrl();
        setResetStatus('error');
      }
    };

    void establishRecoverySession();
  }, []);

  const setLang = (nextLang: Language) => {
    StorageService.saveLanguage(nextLang);
    setLangState(nextLang);
  };
  useEffect(() => {
    document.documentElement.lang = lang === Language.PT ? 'pt-BR' : lang === Language.ES ? 'es' : 'en';
  }, [lang]);
  const [view, setView] = useState<'home' | 'catalog' | 'vital' | 'me' | 'workout_summary' | 'workout_active' | 'workout_completed' | 'exercises' | 'schedule_manager' | 'membership' | 'progress' | 'nutrition' | 'social' | 'exercise_library' | 'settings' | 'coach'>('home');
  const [selectedWorkout, setSelectedWorkout] = useState<PresetWorkout | CustomWorkout | null>(null);
  // 🛡️ AutoSave System
  const { saveWorkout, isSyncing: isBackupSyncing, pendingCount } = useAutoSave(currentUser?.id, profile || undefined);


  // Notifications Init
  useEffect(() => {
    NotificationService.requestPermission().then(granted => {
      if (granted) {
        NotificationService.scheduleReminders(lang);
      }
    });
  }, [lang]);
  {/* Pending sync disabled for debugging */ }

  const [completedSession, setCompletedSession] = useState<any>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [smartStartModal, setSmartStartModal] = useState<{ preset: PresetWorkout } | null>(null);
  const [vitalQuery, setVitalQuery] = useState('');
  const [vitalResp, setVitalResp] = useState('');
  const [vitalLoading, setVitalLoading] = useState(false);
  const [assigningToDay, setAssigningToDay] = useState<string | null>(null);
  const [completeSessionData, setCompleteSessionData] = useState<any>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isSyncing, setIsSyncing] = useState(false);
  const [waterModalOpen, setWaterModalOpen] = useState(false);
  const [dailyQuoteOpen, setDailyQuoteOpen] = useState(false);

  // Schedule Editing State
  const [editingDay, setEditingDay] = useState<string | null>(null);
  const [tempFocusTags, setTempFocusTags] = useState<string[]>([]);
  const [currency, setCurrency] = useState<'BRL' | 'USD' | 'EUR'>('BRL');

  const PRICES = {
    BRL: { essential: "R$ 12,90", pro: "R$ 24,90", essentialAnnual: "R$ 99,90", proAnnual: "R$ 199,90", test: "R$ 7,90", fullPro: "R$ 49,90" },
    USD: { essential: "$ 12.90", pro: "$ 24.90", essentialAnnual: "$ 99.90", proAnnual: "$ 199.90", test: "$ 7.90", fullPro: "$ 49.90" },
    EUR: { essential: "€ 12.90", pro: "€ 24.90", essentialAnnual: "€ 99.90", proAnnual: "€ 199.90", test: "€ 7.90", fullPro: "€ 49.90" }
  };

  // Currency autodetect logic (Geo-Pricing)
  useEffect(() => {
    // 0. Manual Override for Testing (?currency=USD)
    const params = new URLSearchParams(window.location.search);
    const debugCurrency = params.get('currency');
    if (debugCurrency && ['BRL', 'USD', 'EUR'].includes(debugCurrency.toUpperCase())) {
      setCurrency(debugCurrency.toUpperCase() as any);
      return;
    }

    // 1. Initial guess based on Timezone (Instant)
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz.startsWith('America/Sao_Paulo') || tz.includes('Brazil')) {
      setCurrency('BRL');
    } else if (tz.startsWith('Europe/')) {
      setCurrency('EUR');
    } else {
      setCurrency('USD');
    }

    // 2. Precise check based on IP (Async)
    fetch('https://ipapi.co/json/')
      .then(res => res.json())
      .then(data => {
        // 1. Currency
        if (data.country_code === 'BR') setCurrency('BRL');
        else if (data.continent_code === 'EU' || data.currency === 'EUR') setCurrency('EUR');
        else setCurrency('USD');

        // 2. Language Auto-Detect (Only for new users/no profile)
        // Allows testing "Translations adapting to location"
        if (!StorageService.getLanguage()) {
          if (['BR', 'PT', 'AO', 'MZ'].includes(data.country_code)) {
            setLangState(Language.PT);
          } else if (['ES', 'MX', 'AR', 'CO', 'CL', 'PE'].includes(data.country_code)) {
            setLangState(Language.ES);
          } else {
            setLangState(Language.EN); // Default Global
          }
        }
      })
      .catch(err => console.log('Geo-pricing fallback used'));
  }, []); // Run only once on mount

  const t = translations[lang] || translations[Language.PT];

  /* New State for Custom Workout Flow */
  const [customWorkoutExercises, setCustomWorkoutExercises] = useState<Exercise[] | undefined>(undefined);

  // Supabase Auth is the source of truth. The legacy local token is removed
  // and can no longer resurrect a logged-in UI after logout/expiry.
  useEffect(() => {
    localStorage.removeItem('current_user_token');
    let active = true;

    mockAuth.getSession()
      .then((session) => {
        if (!active) return;
        setCurrentUser(session?.user ? { id: session.user.id, email: session.user.email || '' } : null);
        setAuthLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setCurrentUser(null);
        setAuthLoading(false);
      });

    const { data: authListener } = mockAuth.onAuthStateChange((user, event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setResetPasswordMode(true);
        setResetStatus('ready');
      }
      if (!active) return;
      setCurrentUser(user ? { id: user.id, email: user.email || '' } : null);
      setAuthLoading(false);
      if (!user) {
        StorageService.clearProfile();
        setProfile(null);
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const attachWeek2Origin = (loadedProfile: UserProfile): UserProfile => week2Origin ? {
    ...loadedProfile,
    week2GymSlug: loadedProfile.week2GymSlug || week2Origin.gymSlug,
    week2Cohort: loadedProfile.week2Cohort || week2Origin.cohort,
    week2Source: loadedProfile.week2Source || week2Origin.source,
    week2JoinedAt: loadedProfile.week2JoinedAt || week2Origin.joinedAt,
  } : loadedProfile;

  const normalizeProfileRoute = (rawProfile: UserProfile): UserProfile => {
    const loadedProfile = attachWeek2Origin(rawProfile);
    const schedule = loadedProfile.customSchedule || {};
    const hasInvalidPreset = Object.values(schedule).some((day) =>
      day.type === 'WORKOUT' &&
      day.workoutSource !== 'CUSTOM' &&
      (!day.presetWorkoutId || !BETA_PRESETS.some((preset) => preset.id === day.presetWorkoutId))
    );
    const scheduledDays = scheduleWorkoutDays(schedule);
    const isBeginner = (loadedProfile.level || ExperienceLevel.BEGINNER) === ExperienceLevel.BEGINNER;
    const chosenDays = resolveBeginnerTrainingDays(loadedProfile, loadedProfile.trainingDays || []);
    const scheduleExceedsBeginnerGuardrail = isBeginner && scheduledDays.length > BEGINNER_MAX_TRAINING_DAYS;
    const scheduleMatchesChosenDays = scheduledDays.length === chosenDays.length &&
      scheduledDays.every((day) => chosenDays.includes(day));

    // Preserve a valid manual schedule within the beginner guardrail and
    // derive trainingDays from it. Repair legacy seven-day schedules and
    // schedules that no longer match the member's chosen training days.
    if (!hasInvalidPreset && scheduledDays.length > 0 && !scheduleExceedsBeginnerGuardrail) {
      if (scheduleMatchesChosenDays) return { ...loadedProfile, trainingDays: chosenDays };
      if (scheduledDays.length <= BEGINNER_MAX_TRAINING_DAYS && !isBeginner) {
        return { ...loadedProfile, trainingDays: scheduledDays };
      }
      if (isBeginner && scheduledDays.length <= BEGINNER_MAX_TRAINING_DAYS && loadedProfile.trainingDays?.length) {
        return { ...loadedProfile, trainingDays: scheduledDays };
      }
    }

    return {
      ...loadedProfile,
      trainingDays: chosenDays,
      customSchedule: buildScheduleFromDays({ ...loadedProfile, trainingDays: chosenDays }, chosenDays),
    };
  };

  // Sync profile when user changes or app loads
  useEffect(() => {
    let active = true;
    if (currentUser) {
      // 1. Try to load from localStorage first (Instant UI)
      const localProfile = StorageService.getProfile();
      if (localProfile?.id === currentUser.id) {
        setProfile(normalizeProfileRoute({ ...localProfile, subscriptionActive: false, hasPass: false }));
        if (!StorageService.getLanguage() && localProfile.language) {
          setLang(localProfile.language);
        }
      } else {
        setProfile(null);
      }

      // 2. Fetch from cloud (Async sync)
      setIsSyncing(true);
      fetchProfileFromCloud(currentUser.id).then(cloudProfile => {
        if (!active) return;
        if (cloudProfile) {
          const manualLanguage = StorageService.getLanguage();
          const syncedProfile = normalizeProfileRoute(manualLanguage
            ? { ...cloudProfile, language: manualLanguage }
            : cloudProfile);
          setProfile(syncedProfile);
          if (!manualLanguage && cloudProfile.language) setLang(cloudProfile.language);
          StorageService.saveProfile(syncedProfile);
        }
        setIsSyncing(false);
      });
    } else {
      setProfile(null);
    }
    return () => { active = false; };
  }, [currentUser]);

  const saveProfile = async (rawP: UserProfile) => {
    const newP = attachWeek2Origin(rawP);
    // 1. Save to state
    setProfile(newP);
    if (newP.language) StorageService.saveLanguage(newP.language);

    // 2. Save to local storage (Instant persistence)
    StorageService.saveProfile(newP);

    // 3. Sync to cloud (Background)
    setIsSyncing(true);
    await syncProfileToCloud(newP);
    setIsSyncing(false);
  };

  const handleAuthSuccess = async (user: { id: string, email: string }) => {
    localStorage.removeItem('current_user_token');
    const session = await mockAuth.getSession().catch(() => null);
    if (!session?.user || session.user.id !== user.id) {
      StorageService.clearProfile();
      setCurrentUser(null);
      alert(lang === Language.PT
        ? 'Confirme seu e-mail para entrar. Depois volte e faça login.'
        : lang === Language.ES
          ? 'Confirma tu correo para entrar. Después vuelve e inicia sesión.'
          : 'Confirm your email to continue, then come back and sign in.');
      return;
    }
    setCurrentUser({ id: session.user.id, email: session.user.email || user.email });
  };

  const handleLogout = async () => {
    try {
      await mockAuth.signOut();
    } finally {
      StorageService.clearProfile();
      setCurrentUser(null);
      setProfile(null);
      setView('home');
    }
  };

  const handleStartRoutine = () => {
    if (!profile) return;
    const result = safeStartTodayRoutine(profile);
    if (result.isRestDay) {
      setSmartStartModal({ preset: result.preset });
    } else {
      setSelectedWorkout(result.preset);
      setView('workout_summary');
    }
  };

  // Daily Tracking State (Source of Truth: StorageService)
  const [hydration, setHydration] = useState(0);
  const [nutritionSummary, setNutritionSummary] = useState({ calories: 0 });
  const [refreshTrigger, setRefreshTrigger] = useState(0); // Hack to force refresh

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const water = StorageService.getWater(today);
    const logs = StorageService.getLogs(today);
    const customFoods = StorageService.getCustomFoods();

    // Calculate total calories
    const totalCals = logs.reduce((acc, log) => {
      const food = getFoodById(log.foodId) || customFoods.find(f => f.id === log.foodId);
      if (!food) return acc;
      return acc + (food.calories * (log.weight / 100));
    }, 0);

    setHydration(water);
    setNutritionSummary({ calories: Math.round(totalCals) });
  }, [view, refreshTrigger, profile]); // Refresh when view changes (e.g. back from Nutrition)

  const addWater = (amount: number) => {
    const today = new Date().toISOString().split('T')[0];
    const newData = hydration + amount;
    setHydration(newData);
    StorageService.saveWater(today, newData);
  };

  // Daily Quote Logic
  const dailyQuote = useMemo(() => {
    const list = (translations[lang] as any).dailyQuote.list || ["Focus on progress."];
    const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
    return list[dayOfYear % list.length];
  }, [lang]);

  const metrics = useMemo(() => {
    if (!profile) return { target: 0, bmr: 0, tdee: 0, labelKey: 'HEALTH', waterTarget: 0, currentWater: 0, currentCalories: 0 };
    const calTarget = calculateDailyCalorieTarget(profile);
    return {
      target: calTarget.target,
      bmr: Math.round(calculateBMR(profile)),
      tdee: calculateTDEE(profile),
      labelKey: calTarget.labelKey as keyof typeof FitnessGoal,
      waterTarget: calculateWaterGoal(profile.weight),
      currentWater: hydration,
      currentCalories: nutritionSummary.calories
    };
  }, [profile, hydration, nutritionSummary]);

  const todayWorkoutTitle = useMemo(() => {
    if (!profile) return "";
    const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const todayKey = dayNames[new Date().getDay()];
    if (!profile.customSchedule) return t.plan.rest;
    const plan = profile.customSchedule[todayKey];
    if (!plan || plan.type === 'REST') return t.plan.rest;
    const workout = BETA_PRESETS.find(p => p.id === plan.presetWorkoutId)
      || safeStartTodayRoutine(profile).preset;
    return workout.title[lang];
  }, [profile, lang, t]);
const resetCopy = {
    title: lang === Language.PT ? 'Nova senha' : lang === Language.ES ? 'Nueva contraseña' : 'New password',
    subtitle: lang === Language.PT ? 'Escolha uma senha com pelo menos 8 caracteres.' : lang === Language.ES ? 'Elige una contraseña de al menos 8 caracteres.' : 'Choose a password with at least 8 characters.',
    checking: lang === Language.PT ? 'Validando link de recuperação…' : lang === Language.ES ? 'Validando enlace de recuperación…' : 'Checking recovery link…',
    expired: lang === Language.PT ? 'Este link expirou ou já foi usado. Solicite um novo link na tela de login.' : lang === Language.ES ? 'Este enlace caducó o ya se usó. Solicita uno nuevo en la pantalla de acceso.' : 'This link expired or was already used. Request a new link on the login screen.',
    empty: lang === Language.PT ? 'Preencha os dois campos.' : lang === Language.ES ? 'Completa ambos campos.' : 'Fill in both fields.',
    tooShort: lang === Language.PT ? 'Use pelo menos 8 caracteres.' : lang === Language.ES ? 'Usa al menos 8 caracteres.' : 'Use at least 8 characters.',
    mismatch: lang === Language.PT ? 'As senhas não coincidem.' : lang === Language.ES ? 'Las contraseñas no coinciden.' : 'Passwords do not match.',
    genericError: lang === Language.PT ? 'Não foi possível alterar a senha. Solicite um novo link e tente novamente.' : lang === Language.ES ? 'No se pudo cambiar la contraseña. Solicita un enlace nuevo e inténtalo otra vez.' : 'Could not change the password. Request a new link and try again.',
    success: lang === Language.PT ? 'Senha alterada. Entre novamente com a nova senha.' : lang === Language.ES ? 'Contraseña cambiada. Accede otra vez con la nueva contraseña.' : 'Password changed. Sign in again with your new password.',
    confirm: lang === Language.PT ? 'Confirmar senha' : lang === Language.ES ? 'Confirmar contraseña' : 'Confirm password',
    again: lang === Language.PT ? 'Digite novamente' : lang === Language.ES ? 'Escríbela otra vez' : 'Type it again',
    cancel: lang === Language.PT ? 'Cancelar' : lang === Language.ES ? 'Cancelar' : 'Cancel',
    submit: lang === Language.PT ? 'Alterar senha' : lang === Language.ES ? 'Cambiar contraseña' : 'Change password',
    back: lang === Language.PT ? 'Voltar ao login' : lang === Language.ES ? 'Volver al acceso' : 'Back to login',
  };

  const leavePasswordRecovery = async () => {
    await supabase.auth.signOut().catch(() => undefined);
    StorageService.clearProfile();
    setProfile(null);
    setCurrentUser(null);
    setResetPasswordMode(false);
    setResetStatus('idle');
    setNewPassword('');
    setConfirmPassword('');
    window.history.replaceState({}, document.title, '/app');
  };

  const handleResetPassword = async () => {
    const validation = validateNewPassword(newPassword, confirmPassword);
    if (validation) {
      setResetMessage(validation === 'empty' ? resetCopy.empty : validation === 'too_short' ? resetCopy.tooShort : resetCopy.mismatch);
      return;
    }
    setResetStatus('submitting');
    setResetMessage(null);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setResetStatus('success');
      setResetMessage(resetCopy.success);
      setNewPassword('');
      setConfirmPassword('');
      // Do not keep the recovery session: require a fresh login with the new
      // password and revoke other sessions where Supabase supports it.
      await supabase.auth.signOut({ scope: 'global' }).catch(() => supabase.auth.signOut().catch(() => undefined));
      StorageService.clearProfile();
      setProfile(null);
      setCurrentUser(null);
      window.history.replaceState({}, document.title, '/app');
    } catch {
      setResetStatus('error');
      setResetMessage(resetCopy.genericError);
    }
  };

  if (resetPasswordMode) return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6">
      <div className="bg-slate-900 rounded-3xl p-8 max-w-md w-full space-y-6 border-2 border-slate-800">
        <div className="text-center space-y-2">
          <Key size={40} className="text-indigo-400 mx-auto" />
          <h2 className="text-2xl font-black text-white">{resetCopy.title}</h2>
          <p className="text-sm text-slate-400">{resetCopy.subtitle}</p>
        </div>
        {resetStatus === 'checking' && <p role="status" className="text-center text-sm font-bold text-indigo-300">{resetCopy.checking}</p>}
        {(resetMessage || resetStatus === 'error') && (
          <p role="alert" className={`rounded-2xl border p-4 text-center text-sm font-bold ${resetStatus === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-200'}`}>
            {resetMessage || resetCopy.expired}
          </p>
        )}
        {resetStatus !== 'checking' && resetStatus !== 'success' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="new-password" className="text-xs font-bold uppercase text-slate-400 ml-2">{resetCopy.title}</label>
              <input id="new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 p-4 rounded-xl text-white outline-none focus:border-indigo-500 mt-1" placeholder={resetCopy.tooShort} />
            </div>
            <div>
              <label htmlFor="confirm-password" className="text-xs font-bold uppercase text-slate-400 ml-2">{resetCopy.confirm}</label>
              <input id="confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 p-4 rounded-xl text-white outline-none focus:border-indigo-500 mt-1" placeholder={resetCopy.again} />
            </div>
          </div>
        )}
        <div className="flex gap-3">
          <button onClick={() => void leavePasswordRecovery()} className="flex-1 p-4 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold text-white transition-colors">{resetStatus === 'success' || resetStatus === 'error' ? resetCopy.back : resetCopy.cancel}</button>
          {resetStatus !== 'success' && (
            <button disabled={resetStatus === 'checking' || resetStatus === 'submitting'} onClick={handleResetPassword} className="flex-1 p-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl font-bold text-white transition-colors">{resetCopy.submit}</button>
          )}
        </div>
      </div>
    </div>
  );

  if (authLoading) return <SyncLoader lang={lang} />;
  if (!currentUser) return <Login lang={lang} setLang={setLang} onAuth={handleAuthSuccess} week2Origin={week2Origin} />;
  if (isSyncing && !profile) return <SyncLoader lang={lang} />;
  // Force onboarding ONLY if profile doesn't exist (first time user)
  if (!profile) return <Onboarding lang={lang} user={currentUser} setLang={setLang} onComplete={saveProfile} existingProfile={profile} week2Origin={week2Origin} />;

  // Smart Mini-Onboarding: Check for incomplete fields
  const missingFields = [];
  if (!profile.name || profile.name === 'Novo Usuário') missingFields.push('name');
  if (!profile.goal) missingFields.push('goal');
  if (!profile.level) missingFields.push('level');
  if (!profile.country) missingFields.push('country');

  if (missingFields.length > 0) {
    return <MiniOnboarding lang={lang} profile={profile} missingFields={missingFields} onComplete={saveProfile} week2Origin={week2Origin} />;
  }



  const isFullPage = ['workout_active', 'workout_completed'].includes(view);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50 font-sans pb-24 selection:bg-indigo-500/30">
      {!isFullPage && (
        <header className="px-6 py-5 bg-slate-800 border-b border-slate-700/50 flex justify-between items-center sticky top-0 z-40">
          <div className="flex items-center gap-2" onClick={() => setView('home')}>
            <span className="text-xl font-black italic uppercase tracking-tighter">WEEK2<span className="text-indigo-400">U</span></span><span className="text-[9px] font-black uppercase tracking-widest opacity-40">by MyFitRout</span>

          </div>
          <div className="flex gap-2 items-center">
            <SyncStatus isSyncing={isBackupSyncing} pendingCount={pendingCount} />
            <button onClick={() => {
              const nextLang = lang === Language.PT ? Language.EN : lang === Language.EN ? Language.ES : Language.PT;
              const newProfile = { ...profile, language: nextLang };
              setLang(nextLang);
              saveProfile(newProfile as UserProfile);
            }} className="bg-slate-800 p-2 rounded-xl border border-slate-700 hover:bg-slate-700 transition-colors text-xs font-black w-10 h-10 flex items-center justify-center">
              {lang === Language.PT ? 'PT' : lang === Language.EN ? 'EN' : 'ES'}
            </button>

          </div>
        </header>
      )}



      <main className={isFullPage ? "" : "w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-28"}>
        {view === 'home' && (
          <div className="grid gap-5 lg:grid-cols-2 animate-in fade-in">
            <section className="lg:col-span-2 bg-gradient-to-br from-indigo-600 to-violet-800 p-6 sm:p-8 rounded-[35px] border border-indigo-400/30 shadow-2xl text-white">


              <div className="flex justify-between items-center mb-6">
                <h3 className="font-black text-sm uppercase tracking-widest text-white/80 flex items-center gap-2"><Clock size={16} /> {t.home.today}</h3>
                <span className="text-[10px] font-black text-indigo-400 uppercase bg-indigo-500/10 px-2 py-1 rounded-md max-w-[220px] truncate text-white bg-white/15">{todayWorkoutTitle}</span>
              </div>

              {(() => {
                const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
                const todayKey = dayNames[new Date().getDay()];
                const plan = profile.customSchedule[todayKey];
                const isRest = !plan || plan.type === 'REST';
                const tags = plan?.focusTags || (plan?.presetWorkoutId ? BETA_PRESETS.find(p => p.id === plan.presetWorkoutId)?.tags : []);

                return (
                  <button onClick={handleStartRoutine} className="w-full p-6 rounded-3xl flex justify-between items-center shadow-lg transition-all group bg-white text-indigo-800 hover:bg-indigo-50">
                    <div>
                      <span className="font-black uppercase tracking-tight text-lg block text-indigo-900">{isRest ? (profile.completedDays.length===0 ? (lang===Language.PT?'Começar meu primeiro treino leve':lang===Language.ES?'Empezar mi primer entrenamiento ligero':'Start my first light workout') : (lang===Language.PT?'Treino leve opcional':lang===Language.ES?'Entrenamiento ligero opcional':'Optional light workout')) : t.home.startWorkout}</span>
                      {!isRest && tags && tags.length > 0 && (
                        <div className="flex gap-1 mt-1">
                          {tags.slice(0, 3).map((t: string) => (
                            <span key={t} className="text-[8px] font-black uppercase bg-indigo-100 px-2 py-0.5 rounded text-indigo-800">{t}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <Play size={24} fill="white" className="transition-transform group-hover:scale-110 text-indigo-700" />
                  </button>
                );
              })()}
              <p className="mt-3 text-xs font-bold text-white/75">{lang===Language.PT?'Hoje é descanso no plano. Descansar também faz parte; se quiser se mover, faça só o treino leve guiado.':lang===Language.ES?'Hoy es descanso en el plan. Descansar también cuenta; si quieres moverte, haz solo el entrenamiento ligero guiado.':'Today is a planned rest day. Rest counts too; if you want to move, keep it to the light guided workout.'}</p>
            </section>

            {(profile.week2GymSlug || profile.week2Cohort) && (() => {
              const journey = week2Journey(profile.week2JoinedAt, profile.completedDays || []);
              const labels: Record<string,string> = { week1:'Week 1', week2:'Week 2', day30:'Day 30', day90:'Day 90', continue:'Continue' };
              const riskLabel = journey.risk === 'not_activated' ? (lang===Language.PT?'Ainda não ativou':lang===Language.ES?'Aún no activó':'Not activated yet')
                : journey.risk === 'high' ? (lang===Language.PT?'Precisa de um empurrão':lang===Language.ES?'Necesita un empujón':'Needs a nudge')
                : journey.risk === 'medium' ? (lang===Language.PT?'Voltando em breve?':lang===Language.ES?'¿Vuelves pronto?':'Coming back soon?')
                : (lang===Language.PT?'No ritmo':lang===Language.ES?'En ritmo':'On track');
              return (
                <section className="bg-slate-800 p-5 rounded-[28px] border border-violet-500/30 text-white shadow-xl">
                  <p className="text-[10px] font-black uppercase tracking-widest text-violet-300">WEEK2U · {profile.week2GymSlug || 'gym'}{profile.week2Cohort ? ` · ${profile.week2Cohort}` : ''}</p>
                  <h3 className="text-xl font-black mt-1">{labels[journey.checkpoint]} · {lang===Language.PT?'Dia':lang===Language.ES?'Día':'Day'} {journey.day}</h3>
                  <p className="text-sm text-slate-300 mt-1">{journey.workoutsCompleted} {lang===Language.PT?'treino(s) concluído(s)':lang===Language.ES?'entrenamiento(s) completado(s)':'workout(s) completed'} · {riskLabel}{journey.nextCheckpointDay ? ` · ${lang===Language.PT?'próximo marco: dia':lang===Language.ES?'próximo hito: día':'next milestone: day'} ${journey.nextCheckpointDay}` : ''}</p>
                  <div className="mt-4 h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-400" style={{width:`${Math.min(100,Math.max(3,(journey.day/90)*100))}%`}} /></div>
                  <div className="mt-3 grid grid-cols-4 gap-2 text-center text-[10px] font-black uppercase tracking-wide text-slate-300"><span className="rounded-xl bg-white/10 py-2">Week 1</span><span className="rounded-xl bg-white/10 py-2">Week 2</span><span className="rounded-xl bg-white/10 py-2">Day 30</span><span className="rounded-xl bg-white/10 py-2">Day 90</span></div>
                  <p className="mt-4 text-sm font-bold text-white">{journey.workoutsCompleted===0 ? (lang===Language.PT?'Próximo passo: concluir o primeiro treino leve. Sem pressa, sem comparação.':lang===Language.ES?'Siguiente paso: completar el primer entrenamiento ligero. Sin prisa, sin compararte.':'Next step: finish your first light workout. No rush, no comparison.') : (lang===Language.PT?'Próximo passo: voltar no próximo dia planejado e manter o ritmo.':lang===Language.ES?'Siguiente paso: volver el próximo día planificado y mantener el ritmo.':'Next step: come back on your next planned day and keep the rhythm.')}</p>
                </section>
              );
            })()}

            <section className="bg-gradient-to-br from-slate-800 to-indigo-950 p-6 rounded-[28px] text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12"><Trophy size={120} /></div>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">{t.home.welcome}, {profile.name.split(' ')[0]}</p>
              <h2 className="text-2xl font-black mb-1">{lang===Language.PT?'Consistência nos primeiros 90 dias':lang===Language.ES?'Constancia en los primeros 90 días':'Consistency in your first 90 days'}</h2>
              <p className="text-sm text-white/70 mb-4">{lang===Language.PT?'O objetivo agora não é performance. É voltar, aprender a rotina e criar o hábito.':lang===Language.ES?'El objetivo ahora no es rendimiento. Es volver, aprender la rutina y crear el hábito.':'The goal right now is not performance. It is coming back, learning the routine and building the habit.'}</p>
              <div className="bg-white/10 p-5 rounded-3xl backdrop-blur-sm flex justify-between items-center border border-white/5">
                <div>
                  <p className="text-[10px] uppercase font-black opacity-50">{t.home.consistency}</p>
                  <p className="text-2xl font-black mb-1">{profile.completedDays.length} {t.home.days}</p>
                  <p className="text-[9px] font-black uppercase text-indigo-200 tracking-widest bg-white/10 inline-block px-2 py-0.5 rounded border border-white/10">
                    {profile.completedDays.filter(d => d.startsWith(new Date().getFullYear().toString())).length} {t.home.in} {new Date().getFullYear()}
                  </p>
                  {(() => {
                    const now = new Date();
                    const monday = new Date(now);
                    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
                    monday.setHours(0, 0, 0, 0);
                    const completedThisWeek = profile.completedDays.filter((day) => new Date(`${day}T12:00:00`) >= monday).length;
                    const planned = Math.max(profile.trainingDays?.length || 0, 1);
                    return <p className="mt-2 text-xs font-black text-white">{lang === Language.PT ? 'Semana' : lang === Language.ES ? 'Semana' : 'Week'} {Math.min(completedThisWeek, planned)}/{planned}</p>;
                  })()}
                </div>
                <div className="text-right"><p className="text-[10px] uppercase font-black opacity-50">{lang===Language.PT?'Próximo passo':lang===Language.ES?'Siguiente paso':'Next step'}</p><p className="text-sm font-black max-w-[150px]">{profile.completedDays.length===0 ? (lang===Language.PT?'Primeiro treino leve':lang===Language.ES?'Primer entrenamiento ligero':'First light workout') : (lang===Language.PT?'Voltar no dia planejado':lang===Language.ES?'Volver el día planificado':'Return on planned day')}</p></div>
              </div>
            </section>

            <button onClick={() => setView('schedule_manager')} className="lg:col-span-2 w-full bg-slate-800 p-6 rounded-[35px] border border-slate-700/50 flex items-center justify-between group hover:border-indigo-500 transition-all">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-400"><Calendar size={24} /></div>
                <div className="text-left">
                  <p className="font-black uppercase text-xs tracking-widest">{t.plan.title}</p>
                  <div className="flex gap-1 mt-1">
                    {['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d, i) => {
                      const dayPlan = profile.customSchedule[d];
                      const isWorkout = dayPlan && dayPlan.type === 'WORKOUT';
                      return (
                        <div key={i} className={`w-3 h-3 rounded-full transition-all ${isWorkout ? 'bg-indigo-500' : 'bg-slate-700'}`} title={d.toUpperCase()} />
                      );
                    })}
                  </div>
                </div>
              </div>
              <Edit3 size={18} className="opacity-20 group-hover:opacity-100 transition-opacity" />
            </button>
          </div >
        )}

        {
          view === 'membership' && (
            <div className="space-y-6 animate-in slide-in-from-right-6">
              <button onClick={() => setView('me')} className="p-3 bg-slate-800 rounded-2xl border border-slate-700 flex items-center gap-2 font-black text-xs opacity-60"><ChevronLeft size={16} /> {t.nutrition.back}</button>

              <div className="flex justify-between items-center">
                <h2 className="text-3xl font-black italic uppercase tracking-tighter">{t.membership.title}</h2>
                <div className="bg-slate-800 rounded-lg px-2 py-1">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{currency} Zone</span>
                </div>
              </div>

              <div className="bg-slate-800 p-8 rounded-[40px] border border-indigo-500/30 space-y-8">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-[10px] font-black uppercase opacity-40">{t.membership.status}</p>
                    <p className={`text-xl font-black ${profile.subscriptionActive ? 'text-green-400' : profile.subscriptionPendingPlan ? 'text-amber-400' : 'text-rose-400'}`}>
                      {profile.subscriptionActive
                        ? t.membership.active
                        : profile.subscriptionPendingPlan
                          ? (lang === Language.PT ? 'Pagamento pendente de confirmação' : lang === Language.ES ? 'Pago pendiente de confirmación' : 'Payment pending confirmation')
                          : t.membership.inactive}
                    </p>
                  </div>
                  <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-400"><Sparkles size={24} /></div>
                </div>

                <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-sm font-bold text-emerald-100">
                  {lang === Language.PT
                    ? 'Beta gratuita, sem cartão. Os valores abaixo são referência do preço futuro; checkout e trial com cartão ficam desativados até a validação.'
                    : lang === Language.ES
                      ? 'Beta gratuita, sin tarjeta. Los valores siguientes son referencia del precio futuro; checkout y prueba con tarjeta quedan desactivados hasta la validación.'
                      : 'Free beta, no card required. Prices below are future-price references; checkout and card trial stay disabled until validation.'}
                </div>

                <div className="space-y-8">
                  {/* 1. PLANO ESSENCIAL */}
                  <div
                    className={`p-6 rounded-3xl border-2 transition-all ${profile.subscription === SubscriptionPlan.ESSENTIAL ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 bg-slate-900/50 hover:bg-slate-800'}`}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-[10px] font-black uppercase text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded mb-2 inline-block">{t.membership.plans.founder}</span>
                        <h3 className="text-xl font-black italic uppercase text-white">{t.membership.plans.essential}</h3>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-black text-white">{PRICES[currency].essential}</span>
                        <span className="text-[10px] font-bold text-slate-500 block">/{t.membership.monthly}</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 font-bold mb-4">{t.membership.plans.essentialDesc}</p>
                    <ul className="space-y-1">
                      <li className="text-[10px] font-bold text-slate-300 flex items-center gap-2"><Check size={12} className="text-green-400" /> 1 {t.profile.goals.LOSE} (Active)</li>
                      <li className="text-[10px] font-bold text-slate-300 flex items-center gap-2"><Check size={12} className="text-green-400" /> {t.membership.benefits}</li>
                    </ul>
                  </div>

                  {/* 2. PLANO PRO */}
                  <div
                    className={`relative p-6 rounded-3xl border-2 border-indigo-500 bg-gradient-to-br from-indigo-900/80 to-slate-900 hover:scale-[1.02] transition-all shadow-xl shadow-indigo-500/10`}>
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-black uppercase px-3 py-1 rounded-full shadow-lg">
                      {t.membership.plans.moreComplete}
                    </div>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-2xl font-black italic uppercase text-white flex items-center gap-2">{t.membership.plans.pro} <Sparkles size={16} className="text-amber-400" /></h3>
                        <span className="text-[10px] font-black uppercase text-amber-400">{t.membership.plans.earlyAdopter}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-slate-500 line-through block">{PRICES[currency].fullPro}</span>
                        <span className="text-3xl font-black text-white">{PRICES[currency].pro}</span>
                        <span className="text-[10px] font-bold text-slate-500 block">/{t.membership.monthly}</span>
                      </div>
                    </div>
                    <p className="text-xs text-indigo-200 font-bold mb-4">{t.membership.metrics}</p>
                    <ul className="space-y-1 mb-4">
                      <li className="text-[10px] font-bold text-white flex items-center gap-2"><Check size={12} className="text-amber-400" /> {t.aiAssistant} Pro</li>
                      <li className="text-[10px] font-bold text-white flex items-center gap-2"><Check size={12} className="text-amber-400" /> {t.plan.weeklyRoutine} +</li>
                    </ul>
                  </div>

                  {/* ANUAL SECTION */}
                  <div className="pt-4 border-t border-slate-700/50">
                    <h3 className="text-xs font-black uppercase text-slate-500 mb-4 tracking-widest text-center">{t.membership.plans.annualHeader}</h3>

                    <div className="grid grid-cols-2 gap-3">
                      {/* 4. ANUAL BASIC */}
                      <div
                        className="bg-slate-900 p-4 rounded-2xl border border-slate-700 hover:border-indigo-500 transition-all text-center">
                        <p className="text-[9px] font-black uppercase text-green-400 mb-1">{t.membership.plans.save33}</p>
                        <p className="text-sm font-black text-slate-300 mb-1">{t.membership.plans.essentialAnnual}</p>
                        <p className="text-lg font-black text-white">{PRICES[currency].essentialAnnual}</p>
                        <p className="text-[8px] font-bold text-slate-500">{t.membership.plans.oneTime}</p>
                      </div>

                      {/* 5. ANUAL PRO */}
                      <div
                        className="bg-gradient-to-b from-indigo-900 to-slate-900 p-4 rounded-2xl border border-indigo-500/50 hover:border-amber-400 transition-all text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 bg-amber-500 text-black text-[8px] font-black px-2 py-0.5 rounded-bl-lg">{t.membership.plans.bestTag}</div>
                        <p className="text-[9px] font-black uppercase text-amber-400 mb-1">{t.membership.plans.bestValue}</p>
                        <p className="text-sm font-black text-white mb-1">{t.membership.plans.proAnnual}</p>
                        <p className="text-lg font-black text-white">{PRICES[currency].proAnnual}</p>
                        <p className="text-[8px] font-bold text-indigo-300">{t.membership.plans.oneTime}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {profile.subscriptionActive && (
                  <button onClick={() => alert(lang === Language.PT
                    ? 'Para cancelar, use o provedor onde assinou ou fale com o suporte. O app não altera a assinatura sem confirmação do provedor.'
                    : lang === Language.ES
                      ? 'Para cancelar, usa el proveedor donde te suscribiste o contacta con soporte. La app no cambia la suscripción sin confirmación del proveedor.'
                      : 'To cancel, use the provider where you subscribed or contact support. The app does not change subscriptions without provider confirmation.')} className="w-full p-4 rounded-2xl border border-rose-500/30 text-rose-500 font-black text-xs uppercase hover:bg-rose-500/10 transition-all">
                    {t.membership.cancel}
                  </button>
                )}
              </div>
            </div>
          )
        }

        {
          view === 'me' && (
            <div className="space-y-6 animate-in slide-in-from-right-6">
              <div className="flex justify-between items-center px-1">
                <h2 className="text-2xl font-black uppercase italic tracking-tighter">{t.profile.title}</h2>
                <div className="flex gap-2">
                  <button onClick={() => setView('settings')} className="p-3 bg-slate-800 rounded-2xl border border-slate-700 text-slate-400 hover:text-white transition-colors">
                    <SettingsIcon size={16} />
                  </button>
                  <button onClick={() => setView('membership')} className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-400 transition-all">
                    <CreditCard size={16} />
                  </button>
                  <button onClick={() => setIsEditingProfile(!isEditingProfile)} className="p-3 bg-slate-800 rounded-2xl border border-slate-700 text-slate-400">
                    {isEditingProfile ? <X size={16} /> : <Edit3 size={16} />}
                  </button>
                </div>
              </div>

              {!isEditingProfile && (
                <div className="space-y-6">
                  <div className="bg-slate-800 p-10 rounded-[45px] text-center border border-slate-700/50 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><User size={80} /></div>
                    <h3 className="text-3xl font-black mb-1 italic uppercase tracking-tighter">{profile.name}</h3>
                    <div className="flex gap-2 justify-center">
                      <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full">{t.profile.levels[profile.level]}</span>
                      {profile.subscriptionActive && <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full flex items-center gap-1"><Sparkles size={10} /> PRO</span>}
                    </div>
                  </div>

                  <ActivityHistory completedDays={profile.completedDays} lang={lang} />

                  <div className="grid grid-cols-2 gap-4">
                    <MetricCard icon={Scale} label={t.profile.weight} value={`${profile.weight}kg`} />
                    <MetricCard icon={Target} label={t.metrics.label} value={`${metrics.target}kcal`} hint={t.metrics.tdeeHint} />
                  </div>

                  <div className="bg-slate-800 p-6 rounded-[35px] border border-slate-700/50 flex flex-col gap-4">
                    <PrivacyPolicyLink lang={lang} className="w-full p-5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-black flex items-center justify-center gap-3 uppercase text-xs" />
                    <button onClick={handleLogout} className="w-full p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 font-black flex items-center justify-center gap-3 uppercase text-xs">
                      <LogOut size={16} /> {t.profile.logout}
                    </button>
                  </div>
                </div>
              )}

              {isEditingProfile && (
                <div className="bg-slate-800 p-8 rounded-[40px] border border-indigo-500/30 space-y-6 shadow-2xl">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">{t.profile.inputs.name}</label>
                      <input
                        defaultValue={profile.name}
                        onBlur={(e) => saveProfile({ ...profile, name: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 p-4 rounded-2xl outline-none focus:border-indigo-500 font-bold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">{t.profile.weight}</label>
                        <input
                          type="number"
                          defaultValue={profile.weight}
                          onBlur={(e) => saveProfile({ ...profile, weight: parseFloat(e.target.value) })}
                          className="w-full bg-slate-900 border border-slate-700 p-4 rounded-2xl outline-none focus:border-indigo-500 font-bold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">{t.profile.height}</label>
                        <input
                          type="number"
                          defaultValue={profile.height}
                          onBlur={(e) => saveProfile({ ...profile, height: parseFloat(e.target.value) })}
                          className="w-full bg-slate-900 border border-slate-700 p-4 rounded-2xl outline-none focus:border-indigo-500 font-bold"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">{t.profile.inputs.goal}</label>
                      <select
                        value={profile.goal}
                        onChange={(e) => saveProfile({ ...profile, goal: e.target.value as FitnessGoal })}
                        className="w-full bg-slate-900 border border-slate-700 p-4 rounded-2xl outline-none focus:border-indigo-500 font-bold appearance-none uppercase text-xs"
                      >
                        {Object.values(FitnessGoal).map(g => (
                          <option key={g} value={g}>{t.profile.goals[g]}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">{t.profile.inputs.activity}</label>
                      <select
                        value={profile.activityLevel}
                        onChange={(e) => saveProfile({ ...profile, activityLevel: e.target.value as ActivityLevel })}
                        className="w-full bg-slate-900 border border-slate-700 p-4 rounded-2xl outline-none focus:border-indigo-500 font-bold appearance-none uppercase text-xs"
                      >
                        {Object.values(ActivityLevel).map(act => (
                          <option key={act} value={act}>{t.onboarding.activityLevels[act]}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="rounded-3xl border border-indigo-500/30 bg-indigo-500/10 p-5 space-y-4">
                    <p className="text-xs font-black uppercase tracking-widest text-indigo-300">{lang === Language.PT ? 'Refinar meu plano' : lang === Language.ES ? 'Refinar mi plan' : 'Refine my plan'}</p>
                    <p className="text-xs font-bold text-slate-300">{lang === Language.PT ? 'Peso, altura, objetivo, atividade e limitações ajudam a individualizar a rota depois do primeiro treino.' : lang === Language.ES ? 'Peso, altura, objetivo, actividad y limitaciones ayudan a individualizar la ruta después del primer entrenamiento.' : 'Weight, height, goal, activity and limitations help individualize the route after the first workout.'}</p>
                    <input defaultValue={profile.injuries || ''} onBlur={(e) => saveProfile({ ...profile, injuries: e.target.value.trim() || undefined, onboardingLayer: 'REFINEMENT' })} placeholder={lang === Language.PT ? 'Dor ou limitação relevante (opcional)' : lang === Language.ES ? 'Dolor o limitación relevante (opcional)' : 'Relevant pain or limitation (optional)'} className="w-full bg-slate-900 border border-slate-700 p-4 rounded-2xl outline-none focus:border-indigo-500 font-bold" />
                  </div>
                  <button onClick={() => setIsEditingProfile(false)} className="w-full bg-indigo-600 py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-2">
                    <Save size={20} /> {t.profile.save}
                  </button>
                </div>
              )}
            </div>
          )
        }

        {
          view === 'settings' && (
            <Settings
              lang={lang}
              setLang={setLang}
              theme={theme}
              setTheme={setTheme}
              onBack={() => setView('me')}
            />
          )
        }

        {
          view === 'schedule_manager' && (
            <div className="mx-auto w-full max-w-3xl space-y-5 animate-in slide-in-from-right">
              <div className="flex items-center gap-4 px-2">
                <button onClick={() => setView('home')} className="p-3 bg-slate-800 rounded-2xl border border-slate-700/50 hover:bg-slate-700 text-white transition-all"><ChevronLeft size={16} /></button>
                <div className="flex-1">
                  <h2 className="text-2xl font-black italic uppercase tracking-tighter">{t.plan.title}</h2>
                  <p className="text-xs opacity-50 font-bold uppercase tracking-widest">{t.plan.weeklyRoutine}</p>
                </div>
              </div>

              {(() => {
                const workoutCount = DAYS.filter((day) => profile.customSchedule[day]?.type === 'WORKOUT').length;
                const restCount = DAYS.length - workoutCount;
                return (
                  <div className="flex flex-wrap items-center gap-2 rounded-3xl border border-indigo-500/25 bg-indigo-500/10 p-4 text-sm font-bold text-slate-200">
                    <span className="rounded-full bg-indigo-600 px-3 py-1.5 text-white">
                      {workoutCount} {lang === Language.PT ? 'treino(s)' : lang === Language.ES ? 'entrenamiento(s)' : 'workout(s)'}
                    </span>
                    <span className="rounded-full bg-slate-800 px-3 py-1.5 text-slate-200">
                      {restCount} {lang === Language.PT ? 'dia(s) de descanso' : lang === Language.ES ? 'día(s) de descanso' : 'rest day(s)'}
                    </span>
                    <span className="text-slate-300">
                      {lang === Language.PT ? 'Descanso também faz parte do plano.' : lang === Language.ES ? 'El descanso también forma parte del plan.' : 'Rest is part of the plan too.'}
                    </span>
                  </div>
                );
              })()}

              <div className="space-y-3 pb-24">
                {['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => {
                  const plan = profile.customSchedule[day] || { type: 'REST' };
                  const isRest = plan.type === 'REST';
                  const preset = plan.presetWorkoutId ? BETA_PRESETS.find(p => p.id === plan.presetWorkoutId) : null;

                  return (
                    <div key={day} className={`p-5 rounded-3xl border border-slate-700/30 flex flex-col gap-3 transition-all ${isRest ? 'bg-slate-800/30' : 'bg-slate-800 shadow-lg'}`}>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-2xl text-sm font-black uppercase flex items-center justify-center shadow-lg ${isRest ? 'bg-slate-700 text-slate-500' : 'bg-indigo-600 text-white'}`}>
                            {t[day].substring(0, 3)}
                          </div>
                          <div>
                            <p className={`font-black uppercase text-base ${isRest ? 'text-slate-300' : 'text-white'}`}>{isRest ? t.plan.rest : preset?.title[lang] || t.categories.CUSTOM}</p>
                            {isRest && (
                              <p className="mt-1 text-sm font-bold text-slate-400">
                                {lang === Language.PT ? 'Recuperação, sono e rotina leve.' : lang === Language.ES ? 'Recuperación, sueño y rutina ligera.' : 'Recovery, sleep and a light routine.'}
                              </p>
                            )}

                            {!isRest && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {plan.focusTags ? plan.focusTags.map((tag: string) => (
                                  <span key={tag} className="text-[9px] font-bold uppercase tracking-widest bg-slate-700/50 text-slate-400 px-2 py-1 rounded border border-slate-600/50">{t.bodyParts[tag] || tag}</span>
                                )) : (
                                  preset?.tags?.map((tag: string) => (
                                    <span key={tag} className="text-[9px] font-bold uppercase tracking-widest bg-slate-700/50 text-slate-400 px-2 py-1 rounded border border-slate-600/50">{t.bodyParts[tag] || tag}</span>
                                  ))
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setEditingDay(day);
                            setTempFocusTags(plan.focusTags || preset?.tags || []);
                          }}
                          className="p-3 bg-slate-700/50 rounded-xl text-slate-400 hover:text-white transition-colors"
                        >
                          <Edit3 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Granular Focus Modal */}
              {editingDay && (
                <div className="fixed inset-0 z-[60] bg-slate-900/90 backdrop-blur-md flex items-end justify-center p-6 animate-in fade-in">
                  <div className="bg-slate-800 w-full max-w-md p-8 rounded-[40px] border border-slate-700 space-y-6 animate-in slide-in-from-bottom h-[80vh] overflow-y-auto">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-2xl font-black uppercase italic tracking-tighter">{t.plan.dayFocus}</h3>
                        <p className="text-xs uppercase font-bold opacity-40 tracking-widest">{t.plan.whatToTrain}</p>
                      </div>
                      <button onClick={() => setEditingDay(null)} className="p-3 bg-slate-700/50 rounded-full text-slate-400"><X size={20} /></button>
                    </div>

                    <div className="space-y-6">
                      {/* Upper Body */}
                      <div>
                        <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-3">{t.bodyParts.upper}</p>
                        <div className="flex flex-wrap gap-2">
                          {['CHEST', 'BACK', 'SHOULDERS', 'BICEPS', 'TRICEPS', 'CORE'].map(tag => (
                            <button
                              key={tag}
                              onClick={() => {
                                if (tempFocusTags.includes(tag)) setTempFocusTags(prev => prev.filter(t => t !== tag));
                                else setTempFocusTags(prev => [...prev, tag]);
                              }}
                              className={`px-4 py-3 rounded-xl border-2 text-xs font-black uppercase transition-all ${tempFocusTags.includes(tag) ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-700 text-slate-500'}`}
                            >
                              {t.bodyParts[tag]}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Lower Body */}
                      <div>
                        <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-3">{t.bodyParts.lower}</p>
                        <div className="flex flex-wrap gap-2">
                          {['LEGS', 'GLUTES', 'CALVES'].map(tag => (
                            <button
                              key={tag}
                              onClick={() => {
                                if (tempFocusTags.includes(tag)) setTempFocusTags(prev => prev.filter(t => t !== tag));
                                else setTempFocusTags(prev => [...prev, tag]);
                              }}
                              className={`px-4 py-3 rounded-xl border-2 text-xs font-black uppercase transition-all ${tempFocusTags.includes(tag) ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-700 text-slate-500'}`}
                            >
                              {t.bodyParts[tag]}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Cardio & Rest */}
                      <div>
                        <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-3">{t.bodyParts.other}</p>
                        <div className="flex flex-wrap gap-2">
                          {['CARDIO'].map(tag => (
                            <button
                              key={tag}
                              onClick={() => {
                                if (tempFocusTags.includes(tag)) setTempFocusTags(prev => prev.filter(t => t !== tag));
                                else setTempFocusTags(prev => [...prev, tag]);
                              }}
                              className={`px-4 py-3 rounded-xl border-2 text-xs font-black uppercase transition-all ${tempFocusTags.includes(tag) ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-700 text-slate-500'}`}
                            >
                              {t.bodyParts[tag]}
                            </button>
                          ))}
                          <button
                            onClick={() => setTempFocusTags([])}
                            className={`px-4 py-3 rounded-xl border-2 text-xs font-black uppercase transition-all ${tempFocusTags.length === 0 ? 'bg-slate-600 border-slate-600 text-white' : 'border-slate-700 text-slate-500'}`}
                          >
                            {t.plan.rest}
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (!editingDay) return;

                        // Logic to find best matching preset workout
                        let bestMatchId: string | undefined;
                        let maxIntersect = 0;

                        if (tempFocusTags.length > 0) {
                          BETA_PRESETS.forEach(w => {
                            const intersect = w.tags.filter(t => tempFocusTags.includes(t as any)).length;
                            if (intersect > maxIntersect) {
                              maxIntersect = intersect;
                              bestMatchId = w.id;
                            }
                          });
                        }

                        const newSchedule = { ...profile.customSchedule };
                        if (tempFocusTags.length === 0) {
                          newSchedule[editingDay] = { type: 'REST' };
                        } else {
                          newSchedule[editingDay] = {
                            type: 'WORKOUT',
                            workoutSource: bestMatchId ? 'PRESET' : 'CUSTOM',
                            presetWorkoutId: bestMatchId,
                            focusTags: tempFocusTags as any
                          };
                        }

                        const nextTrainingDays = DAYS.filter((day) => newSchedule[day]?.type === 'WORKOUT');
                        if ((profile.level || ExperienceLevel.BEGINNER) === ExperienceLevel.BEGINNER && nextTrainingDays.length > BEGINNER_MAX_TRAINING_DAYS) {
                          alert(lang === Language.PT ? 'Para começar, mantenha pelo menos 2 dias de descanso na semana.' : lang === Language.ES ? 'Para empezar, mantén al menos 2 días de descanso por semana.' : 'To start, keep at least 2 rest days each week.');
                          return;
                        }
                        saveProfile({ ...profile, customSchedule: newSchedule, trainingDays: nextTrainingDays });
                        setEditingDay(null);
                      }}
                      className="w-full bg-indigo-600 py-5 rounded-2xl text-white font-black uppercase tracking-widest shadow-xl text-sm"
                    >
                      {t.profile.save}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        }

        {
          view === 'catalog' && (
            <div className="space-y-4">
              <button onClick={() => setView('schedule_manager')} className="p-3 bg-slate-800 rounded-2xl border border-slate-700 flex items-center gap-2 font-black text-xs opacity-60"><ChevronLeft size={16} /> {t.nutrition.back}</button>
              <WorkoutCatalog
                lang={lang}
                profile={profile}
                onSelect={(w) => { setSelectedWorkout(w); setView('workout_summary'); }}
                onAssign={(w, day) => {
                  const nextSchedule = { ...profile.customSchedule, [day]: { type: 'WORKOUT', workoutSource: 'PRESET', presetWorkoutId: w.id } as DayPlan };
                  const nextTrainingDays = DAYS.filter((item) => nextSchedule[item]?.type === 'WORKOUT');
                  if ((profile.level || ExperienceLevel.BEGINNER) === ExperienceLevel.BEGINNER && nextTrainingDays.length > BEGINNER_MAX_TRAINING_DAYS) {
                    alert(lang === Language.PT ? 'Para começar, mantenha pelo menos 2 dias de descanso na semana.' : lang === Language.ES ? 'Para empezar, mantén al menos 2 días de descanso por semana.' : 'To start, keep at least 2 rest days each week.');
                    return;
                  }
                  saveProfile({ ...profile, customSchedule: nextSchedule, trainingDays: nextTrainingDays });
                  if (assigningToDay) {
                    setAssigningToDay(null);
                    setView('schedule_manager');
                  }
                }}
              />
            </div>
          )
        }
        {/* Coach Widget Removed */}
        {
          view === 'nutrition' && profile && (
            <div className="space-y-4">
              <button onClick={() => setView('home')} className="p-3 bg-slate-800 rounded-2xl border border-slate-700 flex items-center gap-2 font-black text-xs opacity-60 mx-6">
                <ChevronLeft size={16} /> {t.nutrition.back}
              </button>
              <NutritionTracker profile={profile} lang={lang} />
            </div>
          )
        }

        {
          view === 'workout_summary' && selectedWorkout && (
            <div className="space-y-4 animate-in slide-in-from-right-10">
              <button onClick={() => setView('schedule_manager')} className="p-3 bg-slate-800 rounded-2xl border border-slate-700 flex items-center gap-2 font-black text-xs opacity-60"><ChevronLeft size={16} /> {t.nutrition.back}</button>
              < WorkoutSummary
                workout={selectedWorkout as PresetWorkout}
                lang={lang}
                profile={profile!}
                onUpdateProfile={saveProfile}
                onStart={(customList) => {
                  setCustomWorkoutExercises(customList);
                  setView('workout_active');
                }}
              />
            </div>
          )
        }

        {
          view === 'workout_active' && selectedWorkout && currentUser && profile && (
            <ActiveWorkout
              workout={selectedWorkout as PresetWorkout}
              lang={lang}
              userId={profile.id}
              profile={profile}
              onUpdateProfile={saveProfile}
              customExercises={customWorkoutExercises}
              onComplete={async (sessionData) => {
                // 🛡️ ROBUST AUTO-SAVE
                // No alerts, just action.
                await saveWorkout(sessionData, async () => {
                  // Success callback (optional, mostly for UI updates)
                  console.log('Workout saved via AutoSave hook');
                });

                // Update Profile Days (Local optimisitic update + Cloud sync via saveProfile)
                const today = new Date().toISOString().split('T')[0];
                if (profile) {
                  const updatedDays = profile.completedDays.includes(today)
                    ? profile.completedDays
                    : [...profile.completedDays, today];

                  await saveProfile({ ...profile, completedDays: updatedDays });
                }

                // Navigate immediately
                setCompletedSession(sessionData);
                setView('workout_completed');
              }}
              onCancel={() => setView('home')}
            />
          )
        }

        {
          view === 'workout_completed' && completedSession && (
            <CompletedWorkoutSummary
              sessionData={completedSession}
              lang={lang}
              onFinish={() => {
                setCompletedSession(null);
                setSelectedWorkout(null);
                setView('home');
              }}
            />
          )
        }
      </main >

      <Analytics />
      <SpeedInsights />

      {
        !isFullPage && (
          <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/40 backdrop-blur-xl border-t border-white/5 px-8 py-5 flex justify-between items-center max-w-xl mx-auto z-40 rounded-t-[45px]">
            <NavBtn icon={Flame} label={t.tabs.home} active={view === 'home'} onClick={() => setView('home')} />
            <NavBtn icon={Calendar} label={t.tabs.plan} active={view === 'schedule_manager' || view === 'catalog' || view === 'exercises'} onClick={() => setView('schedule_manager')} />
            <NavBtn icon={Utensils} label={t.home.nutrition} active={view === 'nutrition'} onClick={() => setView('nutrition')} />
            <NavBtn icon={User} label={t.tabs.profile} active={view === 'me' || view === 'membership'} onClick={() => setView('me')} />
          </nav>
        )
      }
      {
        waterModalOpen && (
          <div className="fixed inset-0 z-[60] bg-slate-900/90 backdrop-blur-md flex items-end justify-center p-6 animate-in fade-in">
            <div className="bg-slate-800 w-full max-w-md p-8 rounded-[40px] border border-slate-700 space-y-6 animate-in slide-in-from-bottom">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-500/20 p-3 rounded-2xl text-blue-400"><Droplets size={24} /></div>
                  <div>
                    <h3 className="text-xl font-black uppercase italic tracking-tighter">{t.water.title}</h3>
                    <p className="text-[10px] font-black uppercase opacity-40">{t.water.goal.replace('2450', metrics.waterTarget.toString())}</p>
                  </div>
                </div>
                <button onClick={() => setWaterModalOpen(false)} className="p-2 bg-slate-700/50 rounded-full text-slate-400"><X size={20} /></button>
              </div>

              <div className="flex justify-center py-4">
                <div className="flex items-end gap-1 relative">
                  <input
                    type="number"
                    value={hydration}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 0;
                      setHydration(val);
                      StorageService.saveWater(new Date().toISOString().split('T')[0], val);
                    }}
                    className="text-5xl font-black text-blue-400 tracking-tighter bg-transparent text-center outline-none w-[180px] border-b-2 border-transparent focus:border-blue-500/30 transition-all placeholder:text-blue-400/20"
                  />
                  <span className="text-sm font-black opacity-30 uppercase mb-2">ml</span>
                  <Edit3 size={14} className="absolute -right-6 top-1/2 -translate-y-1/2 opacity-20 text-blue-400" />
                </div>

                <button
                  onClick={() => setWaterModalOpen(false)}
                  className="mt-6 bg-blue-600 text-white px-8 py-2 rounded-full font-black uppercase text-xs hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/20 active:scale-95"
                >
                  {t.water.confirm}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => addWater(250)} className="bg-slate-700 hover:bg-blue-600/20 border border-slate-600 hover:border-blue-500 p-4 rounded-2xl font-black uppercase text-xs flex flex-col items-center gap-2 transition-all group">
                  <span className="text-lg opacity-50 group-hover:opacity-100 group-hover:text-blue-400 transition-all">+250ml</span>
                  <span className="opacity-30 text-[8px]">{t.water.glass}</span>
                </button>
                <button onClick={() => addWater(500)} className="bg-slate-700 hover:bg-blue-600/20 border border-slate-600 hover:border-blue-500 p-4 rounded-2xl font-black uppercase text-xs flex flex-col items-center gap-2 transition-all group">
                  <span className="text-lg opacity-50 group-hover:opacity-100 group-hover:text-blue-400 transition-all">+500ml</span>
                  <span className="opacity-30 text-[8px]">{t.water.bottle}</span>
                </button>
              </div>

              <p className="text-center text-[10px] opacity-30 uppercase font-black">
                {t.water.tapToEdit}
              </p>
            </div>
          </div>
        )
      }
      {
        dailyQuoteOpen && (
          <div className="fixed inset-0 z-[60] bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in" onClick={() => setDailyQuoteOpen(false)}>
            <div className="bg-gradient-to-br from-fuchsia-900 to-slate-900 w-full max-w-md p-8 rounded-[40px] border border-fuchsia-500/30 space-y-8 animate-in zoom-in-95 relative overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12"><Sparkles size={180} /></div>

              <div className="flex justify-between items-start relative z-10">
                <div>
                  <h3 className="text-xl font-black uppercase italic tracking-tighter text-white flex items-center gap-2">
                    <Sparkles className="text-fuchsia-400" /> {t.dailyQuote.title}
                  </h3>
                  <p className="text-[10px] uppercase font-bold text-fuchsia-300/50 tracking-widest mt-1">{t.dailyQuote.subtitle}</p>
                </div>
                <button onClick={() => setDailyQuoteOpen(false)} className="p-2 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors"><X size={20} /></button>
              </div>

              <div className="py-4 relative z-10">
                <p className="text-2xl font-medium italic text-white leading-relaxed text-center">
                  "{dailyQuote}"
                </p>
              </div>

              <div className="flex justify-center relative z-10">
                <button onClick={() => setDailyQuoteOpen(false)} className="bg-fuchsia-600 text-white px-8 py-3 rounded-2xl font-black uppercase text-xs hover:bg-fuchsia-500 transition-colors shadow-lg shadow-fuchsia-500/20 active:scale-95">
                  {t.dailyQuote.button}
                </button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
};


const Login: React.FC<any> = ({ lang, setLang, onAuth, week2Origin }) => {
  const [mode, setMode] = useState<'signIn' | 'signUp' | 'forgotPassword'>('signIn');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const t = translations[lang] as any;

  const handleSignIn = async () => {
    if (!email || !pass) return alert(t.system.fillAllFields);
    setLoading(true);
    try {
      const user = await mockAuth.signIn(email, pass);
      onAuth(user);
    } catch (e) {
      alert(t.system.loginError);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!email || !pass) return alert(t.system.fillAllFields);
    setLoading(true);
    try {
      const user = await mockAuth.signUp(email, pass, 'Novo Usuário');
      onAuth(user);
    } catch (e) {
      alert(t.system.createAccountError);
    } finally {
      setLoading(false);
    }
  };

  const handleRecovery = async () => {
    if (!isPlausibleEmail(email)) return alert(t.system.enterEmail);
    setLoading(true);
    setMessage(null);
    try {
      await mockAuth.resetPassword(email, lang);
    } catch {
      // Intentionally identical UI for existing/non-existing accounts and
      // provider failures, so the form cannot be used to enumerate emails.
    } finally {
      setLoading(false);
      setMessage(t.login.successReset);
    }
  };
  
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col p-10 items-center justify-center">
      <div className="w-full max-w-md space-y-8">
        <Week2PrivacyNotice lang={lang} origin={week2Origin} />
        {/* Language Selector */}
        <div className="flex justify-center mb-4">
          <div className="bg-slate-800/80 p-1.5 rounded-2xl flex gap-1 border border-slate-700/50">
            <button
              onClick={() => setLang(Language.PT)}
              className={`px-5 py-3 rounded-xl font-black text-xs transition-all ${lang === Language.PT ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/50'}`}
            >
              BR
            </button>
            <button
              onClick={() => setLang(Language.EN)}
              className={`px-5 py-3 rounded-xl font-black text-xs transition-all ${lang === Language.EN ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/50'}`}
            >
              US
            </button>
            <button
              onClick={() => setLang(Language.ES)}
              className={`px-5 py-3 rounded-xl font-black text-xs transition-all ${lang === Language.ES ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/50'}`}
            >
              ES
            </button>
          </div>
        </div>

        <div className="text-center space-y-2">
          <div className="w-20 h-20 bg-indigo-600 rounded-[30px] flex items-center justify-center mx-auto shadow-2xl rotate-3 mb-6 transition-transform hover:rotate-0">
            <Dumbbell size={40} className="text-white -rotate-3" />
          </div>
          <h1 className="text-4xl font-black italic uppercase tracking-tighter">
            {mode === 'forgotPassword' ? t.login.recovery : t.login.title}
          </h1>
          <p className="text-xs uppercase font-black opacity-30 tracking-widest">
            {mode === 'forgotPassword' ? t.login.recoverySubtitle : t.login.subtitle}
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase opacity-40 ml-4">{t.login.email}</label>
            <div className="relative">
              <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 p-5 pl-14 rounded-3xl outline-none focus:border-indigo-500 font-bold" type="email" autoComplete="email" placeholder="your@email.com" />
            </div>
          </div>

          {mode !== 'forgotPassword' && (
            <div className="space-y-1 animate-in slide-in-from-top-2">
              <label className="text-[10px] font-black uppercase opacity-40 ml-4">{t.login.password}</label>
              <div className="relative">
                <Key className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={pass}
                  onChange={e => setPass(e.target.value)}
                  className="w-full bg-slate-800 border-2 border-slate-700 p-5 pl-14 pr-12 rounded-3xl outline-none focus:border-indigo-500 font-bold"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-indigo-400 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          )}
        </div>

        {message && (
          <div className="p-4 bg-green-500/10 border border-green-500/20 text-green-400 rounded-2xl text-center text-xs font-black uppercase">
            {message}
          </div>
        )}

        <div className="space-y-4">
          <button
            onClick={mode === 'signIn' ? handleSignIn : mode === 'signUp' ? handleSignUp : handleRecovery}
            disabled={loading}
            className="w-full bg-indigo-600 py-6 rounded-3xl font-black text-2xl shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            {loading ? <RefreshCw className="animate-spin" /> : (
              mode === 'signIn' ? <><Lock size={20} /> {t.login.signIn}</> :
                mode === 'signUp' ? t.login.signUp :
                  t.login.sendLink
            )}
          </button>

          <div className="flex flex-col gap-3 text-center">
            {mode === 'signIn' && (
              <>
                <button onClick={() => setMode('forgotPassword')} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-indigo-400">
                  {t.login.forgotPass}
                </button>
                <div className="h-px bg-slate-800 w-2/3 mx-auto" />
                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">
                  {t.login.noAccount}
                </p>
                <button onClick={() => setMode('signUp')} className="text-sm font-black text-indigo-400 uppercase tracking-tighter italic">
                  {t.login.signUp}
                </button>
              </>
            )}

            {mode === 'signUp' && (
              <button onClick={() => setMode('signIn')} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-indigo-400">
                {t.login.haveAccount}
              </button>
            )}

            {mode === 'forgotPassword' && (
              <button onClick={() => setMode('signIn')} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-indigo-400">
                {t.login.backToLogin}
              </button>
            )}
          </div>
          <footer className="pt-2 text-center"><PrivacyPolicyLink lang={lang} /></footer>
        </div>
      </div>
    </div>
  );
};

const SyncLoader: React.FC<any> = ({ lang }) => (
  <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-center p-10">
    <CloudSync size={60} className="text-indigo-500 animate-bounce mb-6" />
    <h2 className="text-2xl font-black italic uppercase mb-2">{translations[lang].login.syncing}</h2>
    <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden">
      <div className="h-full bg-indigo-500 animate-[sync_2s_infinite]" />
    </div>
    <style>{`@keyframes sync { 0% { width: 0%; } 100% { width: 100%; } }`}</style>
  </div>
);

const NavBtn = ({ icon: Icon, label, active, onClick }: any) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1.5 transition-all ${active ? 'text-indigo-400 scale-110' : 'text-slate-500 opacity-60'}`}>
    <div className={active ? 'bg-indigo-500/10 p-2.5 rounded-2xl' : 'p-2.5'}><Icon size={24} /></div>
    <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
  </button>
);

const MetricBox = ({ icon: Icon, label, value, color }: any) => (
  <div className="bg-slate-800 p-6 rounded-[35px] border border-slate-700/50 flex flex-col items-center text-center shadow-lg transition-all">
    <div className="w-10 h-10 rounded-2xl bg-slate-900 flex items-center justify-center mb-3"><Icon className={color} size={20} /></div>
    <p className="text-[9px] font-black uppercase opacity-40 tracking-widest mb-1">{label}</p>
    <p className="text-xl font-black text-white">{value}</p>
  </div>
);

const MetricCard = ({ icon: Icon, label, value, hint }: any) => (
  <div className="bg-slate-700/30 p-5 rounded-3xl border border-slate-700/30 flex flex-col items-center text-center relative overflow-hidden">
    <Icon className="text-indigo-400 mb-2" size={20} />
    <span className="text-[9px] font-black uppercase opacity-40 tracking-widest mb-1">{label}</span>
    <span className="text-sm font-black text-white">{value}</span>
    {hint && <span className="absolute bottom-1 right-2 text-[6px] font-black opacity-10 uppercase">{hint}</span>}
  </div>
);

// Mini-Onboarding: Smart completion for missing fields only
const MiniOnboarding: React.FC<{ lang: Language, profile: UserProfile, missingFields: string[], onComplete: (p: UserProfile) => void, week2Origin?: { gymSlug?: string; cohort?: string } | null }> = ({ lang, profile, missingFields, onComplete, week2Origin }) => {
  const [formData, setFormData] = useState({ ...profile });
  const t = translations[lang] as any;

  const handleSubmit = () => {
    onComplete(formData);
  };

  return (
    <div className="min-h-screen bg-slate-900 p-10 flex flex-col items-center justify-center">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto">
            <UserCircle size={40} className="text-indigo-400" />
          </div>
          <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">
            {lang === Language.PT ? 'Complete seu Perfil' : lang === Language.EN ? 'Complete Your Profile' : 'Completa tu Perfil'}
          </h2>
          <p className="text-sm text-slate-400">
            {lang === Language.PT ? 'Só mais algumas informações para personalizar sua experiência' :
              lang === Language.EN ? 'Just a few more details to personalize your experience' :
                'Solo algunos detalles más para personalizar tu experiencia'}
          </p>
        </div>

        <div className="bg-slate-800 p-8 rounded-[40px] border border-indigo-500/30 space-y-6">
          {missingFields.includes('name') && (
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">
                {lang === Language.PT ? 'Seu Nome' : lang === Language.EN ? 'Your Name' : 'Tu Nombre'}
              </label>
              <input
                type="text"
                value={formData.name === 'Novo Usuário' ? '' : formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder={lang === Language.PT ? 'Digite seu nome' : lang === Language.EN ? 'Enter your name' : 'Ingresa tu nombre'}
                className="w-full bg-slate-900 border border-slate-700 p-4 rounded-2xl outline-none focus:border-indigo-500 font-bold text-white"
                autoFocus
              />
            </div>
          )}

          {missingFields.includes('goal') && (
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">
                {t.profile.inputs.goal}
              </label>
              <select
                value={formData.goal || FitnessGoal.HEALTH}
                onChange={(e) => setFormData({ ...formData, goal: e.target.value as FitnessGoal })}
                className="w-full bg-slate-900 border border-slate-700 p-4 rounded-2xl outline-none focus:border-indigo-500 font-bold appearance-none uppercase text-xs text-white"
              >
                {Object.values(FitnessGoal).map(g => (
                  <option key={g} value={g}>{t.profile.goals[g]}</option>
                ))}
              </select>
            </div>
          )}

          {missingFields.includes('level') && (
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">
                {t.onboarding.experience}
              </label>
              <select
                value={formData.level || ExperienceLevel.BEGINNER}
                onChange={(e) => setFormData({ ...formData, level: e.target.value as ExperienceLevel })}
                className="w-full bg-slate-900 border border-slate-700 p-4 rounded-2xl outline-none focus:border-indigo-500 font-bold appearance-none uppercase text-xs text-white"
              >
                {Object.values(ExperienceLevel).map(l => (
                  <option key={l} value={l}>{t.profile.levels[l]}</option>
                ))}
              </select>
            </div>
          )}

          {missingFields.includes('country') && (
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">
                {lang === Language.PT ? 'País' : lang === Language.EN ? 'Country' : 'País'}
              </label>
              <select
                value={formData.country || 'BR'}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 p-4 rounded-2xl outline-none focus:border-indigo-500 font-bold appearance-none text-white"
              >
                <option value="BR">🇧🇷 Brasil</option>
                <option value="US">🇺🇸 United States</option>
                <option value="ES">🇪🇸 España</option>
                <option value="PT">🇵🇹 Portugal</option>
                <option value="MX">🇲🇽 México</option>
                <option value="AR">🇦🇷 Argentina</option>
                <option value="OTHER">🌍 {lang === Language.PT ? 'Outro' : lang === Language.EN ? 'Other' : 'Otro'}</option>
              </select>
            </div>
          )}

          <Week2PrivacyNotice lang={lang} origin={week2Origin || { gymSlug: profile.week2GymSlug, cohort: profile.week2Cohort }} />
          <button
            onClick={handleSubmit}
            disabled={missingFields.includes('name') && (!formData.name || formData.name === 'Novo Usuário')}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] transition-all"
          >
            <Check size={20} />
            {lang === Language.PT ? 'Continuar' : lang === Language.EN ? 'Continue' : 'Continuar'}
          </button>
          <footer className="pt-2 text-center"><PrivacyPolicyLink lang={lang} /></footer>
        </div>
      </div>
    </div>
  );
};

const Onboarding: React.FC<any> = ({ lang, user, onComplete, existingProfile, week2Origin }) => {
  const [selectedDays, setSelectedDays] = useState<string[]>(existingProfile?.trainingDays?.length ? existingProfile.trainingDays : ['mon', 'wed', 'fri']);
  const [trainingEnvironment, setTrainingEnvironment] = useState<'GYM' | 'HOME'>(existingProfile?.trainingEnvironment || 'GYM');
  const [equipmentAccess, setEquipmentAccess] = useState<'FULL_GYM' | 'DUMBBELLS' | 'BODYWEIGHT'>(existingProfile?.equipmentAccess || 'FULL_GYM');
  const [startingPoint, setStartingPoint] = useState<'STARTING' | 'RETURNING'>('STARTING');
  const [goal, setGoal] = useState<FitnessGoal>(existingProfile?.goal || FitnessGoal.HEALTH);
  const [preferredDurationMinutes, setPreferredDurationMinutes] = useState<30 | 45 | 60>(existingProfile?.preferredDurationMinutes || 45);
  const [limitations, setLimitations] = useState(existingProfile?.injuries || '');

  const copy = {
    title: lang === Language.PT ? 'Sua rota começa aqui' : lang === Language.ES ? 'Tu ruta empieza aquí' : 'Your route starts here',
    subtitle: lang === Language.PT ? 'Só o essencial para montar seu primeiro treino. O refinamento vem depois.' : lang === Language.ES ? 'Solo lo esencial para crear tu primer entrenamiento. El refinamiento viene después.' : 'Only the essentials for your first workout. Refinement comes later.',
    why: lang === Language.PT ? 'Perguntamos para individualizar sua rota — não para te prender num formulário.' : lang === Language.ES ? 'Preguntamos para individualizar tu ruta, no para atraparte en un formulario.' : 'We ask to individualize your route — not to trap you in a form.',
    days: lang === Language.PT ? 'Quais dias você quer treinar?' : lang === Language.ES ? '¿Qué días quieres entrenar?' : 'Which days do you want to train?',
    recommendation: lang === Language.PT ? 'Recomendado para começar: 2–3x/semana. Você pode escolher mais; avance com recuperação.' : lang === Language.ES ? 'Recomendado para empezar: 2–3x/semana. Puedes elegir más; progresa con recuperación.' : 'Recommended to start: 2–3x/week. You may choose more; progress with recovery.',
    place: lang === Language.PT ? 'Onde e com o que você treina?' : lang === Language.ES ? '¿Dónde y con qué entrenas?' : 'Where and with what do you train?',
    gym: lang === Language.PT ? 'Academia completa' : lang === Language.ES ? 'Gimnasio completo' : 'Full gym',
    dumbbells: lang === Language.PT ? 'Casa com halteres' : lang === Language.ES ? 'Casa con mancuernas' : 'Home with dumbbells',
    bodyweight: lang === Language.PT ? 'Casa sem equipamento' : lang === Language.ES ? 'Casa sin equipo' : 'Home, bodyweight',
    point: lang === Language.PT ? 'Qual é o seu momento?' : lang === Language.ES ? '¿Cuál es tu momento?' : 'Where are you starting from?',
    starting: lang === Language.PT ? 'Estou começando' : lang === Language.ES ? 'Estoy empezando' : 'I am starting',
    returning: lang === Language.PT ? 'Estou voltando' : lang === Language.ES ? 'Estoy volviendo' : 'I am returning',
    goal: lang === Language.PT ? 'Objetivo principal' : lang === Language.ES ? 'Objetivo principal' : 'Main goal',
    duration: lang === Language.PT ? 'Tempo por treino' : lang === Language.ES ? 'Tiempo por entrenamiento' : 'Time per workout',
    limitations: lang === Language.PT ? 'Dor ou limitação relevante? (opcional)' : lang === Language.ES ? '¿Dolor o limitación relevante? (opcional)' : 'Relevant pain or limitation? (optional)',
    limitationsPlaceholder: lang === Language.PT ? 'Ex.: joelho sensível' : lang === Language.ES ? 'Ej.: rodilla sensible' : 'E.g. sensitive knee',
    finish: lang === Language.PT ? 'Ver meu treino de hoje' : lang === Language.ES ? 'Ver mi entrenamiento de hoy' : 'See today’s workout',
    chooseDay: lang === Language.PT ? 'Escolha pelo menos um dia.' : lang === Language.ES ? 'Elige al menos un día.' : 'Choose at least one day.',
  };
  const dayLabels: Record<string, string> = lang === Language.PT
    ? { mon: 'Seg', tue: 'Ter', wed: 'Qua', thu: 'Qui', fri: 'Sex', sat: 'Sáb', sun: 'Dom' }
    : lang === Language.ES
      ? { mon: 'Lun', tue: 'Mar', wed: 'Mié', thu: 'Jue', fri: 'Vie', sat: 'Sáb', sun: 'Dom' }
      : { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };
  const optionClass = (selected: boolean) => `flex-1 p-4 rounded-3xl border-2 font-black transition-all ${selected ? 'border-indigo-500 bg-indigo-500/10 text-white' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`;
  const toggleDay = (day: string) => setSelectedDays((current) => current.includes(day) ? current.filter((item) => item !== day) : [...current, day]);

  const finish = () => {
    if (selectedDays.length === 0) return alert(copy.chooseDay);
    const level = startingPoint === 'RETURNING' ? ExperienceLevel.INTERMEDIATE : ExperienceLevel.BEGINNER;
    const trainingDays = resolveBeginnerTrainingDays({ level }, DAYS.filter((day) => selectedDays.includes(day)));
    const emailName = String(user.email || '').split('@')[0].replace(/[._-]+/g, ' ').trim();
    const profileBase: UserProfile = {
      id: user.id,
      email: user.email,
      name: existingProfile?.name && existingProfile.name !== 'Novo Usuário' ? existingProfile.name : emailName || 'WEEK2U',
      role: UserRole.MEMBER,
      age: existingProfile?.age || 25,
      gender: existingProfile?.gender || Gender.OTHER,
      weight: existingProfile?.weight || 70,
      height: existingProfile?.height || 175,
      activityLevel: startingPoint === 'RETURNING' ? ActivityLevel.LIGHT : ActivityLevel.SEDENTARY,
      level,
      trainingEnvironment,
      equipmentAccess,
      preferredDurationMinutes,
      onboardingLayer: 'ESSENTIAL',
      goal,
      language: lang,
      country: existingProfile?.country || (lang === Language.PT ? 'BR' : lang === Language.ES ? 'ES' : 'IE'),
      injuries: limitations.trim() || undefined,
      customSchedule: {},
      trainingDays,
      splitStyle: SplitStyle.FULL_BODY_MIX,
      customWorkouts: existingProfile?.customWorkouts || [],
      customExercises: existingProfile?.customExercises || [],
      completedDays: existingProfile?.completedDays || [],
      subscription: existingProfile?.subscription || SubscriptionPlan.NONE,
      subscriptionActive: existingProfile?.subscriptionActive === true,
      subscriptionPendingPlan: existingProfile?.subscriptionPendingPlan || null,
      hasPass: existingProfile?.subscriptionActive === true,
      trialStartDate: existingProfile?.trialStartDate || new Date().toISOString(),
    };
    onComplete({ ...profileBase, customSchedule: buildScheduleFromDays(profileBase, trainingDays) });
  };

  return (
    <div className="min-h-screen bg-slate-900 p-6 flex items-center justify-center text-white">
      <div className="w-full max-w-md space-y-7 py-8">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-indigo-600 rounded-[24px] flex items-center justify-center mx-auto shadow-2xl"><Dumbbell size={32} /></div>
          <h2 className="text-4xl font-black italic uppercase tracking-tighter">{copy.title}</h2>
          <p className="text-sm font-bold text-slate-300">{copy.subtitle}</p>
          <p className="text-xs font-bold text-slate-500">{copy.why}</p>
        </div>
        <Week2PrivacyNotice lang={lang} origin={week2Origin} />

        <section className="space-y-3">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">{copy.days}</h3>
          <div className="grid grid-cols-7 gap-2">
            {DAYS.map((day) => <button key={day} aria-pressed={selectedDays.includes(day)} onClick={() => toggleDay(day)} className={`p-3 rounded-2xl border-2 text-xs font-black ${selectedDays.includes(day) ? 'border-indigo-500 bg-indigo-500/15 text-white' : 'border-slate-700 text-slate-400'}`}>{dayLabels[day]}</button>)}
          </div>
          <p className="text-xs font-bold text-indigo-300">{copy.recommendation}</p>
        </section>

        <section className="space-y-3">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">{copy.place}</h3>
          <div className="flex flex-col gap-3">
            <button onClick={() => { setTrainingEnvironment('GYM'); setEquipmentAccess('FULL_GYM'); }} className={optionClass(equipmentAccess === 'FULL_GYM')}>{copy.gym}</button>
            <button onClick={() => { setTrainingEnvironment('HOME'); setEquipmentAccess('DUMBBELLS'); }} className={optionClass(equipmentAccess === 'DUMBBELLS')}>{copy.dumbbells}</button>
            <button onClick={() => { setTrainingEnvironment('HOME'); setEquipmentAccess('BODYWEIGHT'); }} className={optionClass(equipmentAccess === 'BODYWEIGHT')}>{copy.bodyweight}</button>
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">{copy.point}</h3>
          <div className="flex gap-3">
            <button onClick={() => setStartingPoint('STARTING')} className={optionClass(startingPoint === 'STARTING')}>{copy.starting}</button>
            <button onClick={() => setStartingPoint('RETURNING')} className={optionClass(startingPoint === 'RETURNING')}>{copy.returning}</button>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <label className="space-y-2 text-xs font-black uppercase tracking-widest text-slate-400">{copy.goal}
            <select value={goal} onChange={(e) => setGoal(e.target.value as FitnessGoal)} className="w-full bg-slate-800 border border-slate-700 p-4 rounded-2xl text-white font-bold normal-case tracking-normal">
              {Object.values(FitnessGoal).map((item) => <option key={item} value={item}>{translations[lang].profile.goals[item]}</option>)}
            </select>
          </label>
          <label className="space-y-2 text-xs font-black uppercase tracking-widest text-slate-400">{copy.duration}
            <select value={preferredDurationMinutes} onChange={(e) => setPreferredDurationMinutes(Number(e.target.value) as 30 | 45 | 60)} className="w-full bg-slate-800 border border-slate-700 p-4 rounded-2xl text-white font-bold normal-case tracking-normal">
              <option value={30}>30 min</option><option value={45}>45 min</option><option value={60}>60 min</option>
            </select>
          </label>
        </section>

        <label className="block space-y-2 text-xs font-black uppercase tracking-widest text-slate-400">{copy.limitations}
          <input value={limitations} onChange={(e) => setLimitations(e.target.value)} placeholder={copy.limitationsPlaceholder} className="w-full bg-slate-800 border border-slate-700 p-4 rounded-2xl text-white font-bold normal-case tracking-normal outline-none focus:border-indigo-500" />
        </label>

        <button onClick={finish} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-6 rounded-3xl font-black text-xl shadow-xl active:scale-95 transition-all uppercase tracking-tighter italic">{copy.finish}</button>
        <footer className="pt-1 text-center"><PrivacyPolicyLink lang={lang} /></footer>
      </div>
    </div>
  );
};

export default App;