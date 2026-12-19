import { supabase } from '../lib/supabase';
import { Language, UserProfile } from '../types';

/**
 * The browser never receives a Gemini key. Coach requests go through the
 * authenticated server-side endpoint in api/coach.ts.
 */
export const getRealAIResponse = async (
  query: string,
  profile: UserProfile,
  language: Language,
  history: { role: 'user' | 'model'; parts: { text: string }[] }[] = [],
): Promise<string> => {
  try {
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;
    if (!accessToken) return 'ERROR|Unauthorized';

    const response = await fetch('/api/coach', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        query: query.slice(0, 2000),
        language,
        goal: profile.goal,
        history: history.slice(-6),
      }),
    });

    if (response.status === 429) return 'QUOTA_EXCEEDED|Coach busy';
    if (!response.ok) return 'ERROR|Coach unavailable';

    const result = await response.json();
    return typeof result.text === 'string' && result.text.trim()
      ? result.text.trim()
      : 'ERROR|Coach unavailable';
  } catch {
    return 'ERROR|Coach unavailable';
  }
};
