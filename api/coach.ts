import { createClient } from '@supabase/supabase-js';

type CoachLanguage = 'PT' | 'EN' | 'ES';

interface HistoryItem {
  role: 'user' | 'model';
  parts: { text: string }[];
}

// Best-effort protection for a single serverless instance. A durable quota
// still belongs in the database before paid scale, but this prevents the
// previous unlimited browser-key abuse path.
const requestWindows = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 10;

const isRateLimited = (key: string) => {
  const now = Date.now();
  const recent = (requestWindows.get(key) || []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  requestWindows.set(key, recent);
  return recent.length > MAX_REQUESTS_PER_WINDOW;
};

const cleanText = (value: unknown, maxLength: number) =>
  typeof value === 'string' ? value.trim().slice(0, maxLength) : '';

const cleanHistory = (value: unknown): HistoryItem[] => {
  if (!Array.isArray(value)) return [];
  return value
    .slice(-6)
    .map((item: any) => ({
      role: item?.role === 'model' ? 'model' as const : 'user' as const,
      parts: [{ text: cleanText(item?.parts?.[0]?.text, 1000) }],
    }))
    .filter((item) => item.parts[0].text.length > 0);
};

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const geminiApiKey = process.env.GEMINI_API_KEY;
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!geminiApiKey || !supabaseUrl || !supabaseAnonKey) {
    return res.status(503).json({ error: 'Coach unavailable' });
  }

  const authorization = req.headers?.authorization || req.headers?.Authorization || '';
  const accessToken = typeof authorization === 'string' && authorization.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length)
    : '';
  if (!accessToken) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } = await supabase.auth.getUser(accessToken);
  if (authError || !authData.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const forwardedFor = req.headers?.['x-forwarded-for'];
  const ip = Array.isArray(forwardedFor)
    ? forwardedFor[0]
    : String(forwardedFor || '').split(',')[0].trim();
  if (isRateLimited(`${authData.user.id}:${ip}`)) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  const query = cleanText(req.body?.query, 2000);
  if (!query) {
    return res.status(400).json({ error: 'Query is required' });
  }

  const language: CoachLanguage = ['PT', 'EN', 'ES'].includes(req.body?.language)
    ? req.body.language
    : 'PT';
  const goal = cleanText(req.body?.goal, 40);
  const history = cleanHistory(req.body?.history);
  const model = cleanText(process.env.GEMINI_MODEL, 80) || 'gemini-2.5-flash';

  const systemPrompt = language === 'PT'
    ? `Você é o Coach MyFitRout para iniciantes. Seja direto, seguro e prático. Não diagnostique lesões. Se houver dor aguda, dormência, tontura ou dor no peito, oriente parar e procurar ajuda profissional. Objetivo informado: ${goal || 'saúde geral'}.`
    : language === 'ES'
      ? `Eres el Coach MyFitRout para principiantes. Sé directo, seguro y práctico. No diagnostiques lesiones. Si hay dolor agudo, entumecimiento, mareos o dolor en el pecho, indica parar y buscar ayuda profesional. Objetivo informado: ${goal || 'salud general'}.`
      : `You are the MyFitRout Coach for beginners. Be direct, safe and practical. Do not diagnose injuries. For sharp pain, numbness, dizziness or chest pain, tell the user to stop and seek professional help. Stated goal: ${goal || 'general health'}.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': geminiApiKey,
        },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: systemPrompt }] },
            ...history,
            { role: 'user', parts: [{ text: query }] },
          ],
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 1200,
            topP: 0.9,
          },
          safetySettings: [
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          ],
        }),
      },
    );

    if (response.status === 429) {
      return res.status(429).json({ error: 'Coach busy' });
    }
    if (!response.ok) {
      return res.status(502).json({ error: 'Coach unavailable' });
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts
      ?.map((part: any) => part?.text || '')
      .join('')
      .trim();
    if (!text) {
      return res.status(502).json({ error: 'Coach unavailable' });
    }

    return res.status(200).json({ text });
  } catch {
    return res.status(502).json({ error: 'Coach unavailable' });
  }
}
