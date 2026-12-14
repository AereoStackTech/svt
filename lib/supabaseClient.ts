import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';
  return (
    url.startsWith('https://') &&
    key.length > 20 &&
    !url.includes('your-project') &&
    !key.includes('your-anon-key')
  );
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (cachedClient) return cachedClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim();
  cachedClient = createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
  return cachedClient;
}

export async function signInWithGoogleSupabase(): Promise<{
  ok: boolean;
  reason?: 'not_configured' | 'error';
  message?: string;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      reason: 'not_configured',
      message:
        'مفاتيح Supabase OAuth غير مضبوطة بعد في البيئة. يمكنك حفظ ملفك الشخصي والانضمام لقائمة المتفوقين مباشرة الآن، وسيُفعّل تسجيل Google تلقائياً عند إضافة مفاتيح Supabase.',
    };
  }

  try {
    const redirectTo =
      typeof window !== 'undefined' ? window.location.origin : undefined;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
      },
    });
    if (error) {
      return { ok: false, reason: 'error', message: error.message };
    }
    return { ok: true };
  } catch (err: unknown) {
    return {
      ok: false,
      reason: 'error',
      message: err instanceof Error ? err.message : 'تعذر بدء تسجيل الدخول عبر Google.',
    };
  }
}

export async function signOutSupabase(): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}
