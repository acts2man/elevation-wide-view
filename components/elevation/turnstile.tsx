'use client';
import { useEffect, useRef } from 'react';
import { supabaseBrowser } from '@/lib/supabase/client';

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
declare global { interface Window { turnstile?: TurnstileApi } }

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let loading: Promise<TurnstileApi> | undefined;
function loadTurnstile() {
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('Turnstile did not start.')));
    script.onerror = () => { loading = undefined; script.remove(); reject(new Error('Turnstile could not load.')); };
    document.head.appendChild(script);
  });
  return loading;
}

/**
 * The public Turnstile key, or '' while Turnstile is off. It lives with the secret key in Supabase's function
 * secrets, so the form and the server-side check always switch on together.
 */
export async function fetchTurnstileKey(): Promise<string> {
  const { data, error } = await supabaseBrowser().functions.invoke('send-auth-email', { method: 'GET' });
  if (error) { console.error(error); return ''; }
  return typeof data?.turnstileSiteKey === 'string' ? data.turnstileSiteKey : '';
}

/** Cloudflare's "are you human" box. Give it a new `key` to get a fresh token: each one works only once. */
export function Turnstile({ siteKey, lang, onToken, onFail }: { siteKey: string; lang: string; onToken: (token: string) => void; onFail: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const report = useRef({ onToken, onFail });
  useEffect(() => { report.current = { onToken, onFail }; }, [onToken, onFail]);
  useEffect(() => {
    let id: string | undefined;
    let gone = false;
    loadTurnstile().then((api) => {
      if (gone || !box.current) return;
      id = api.render(box.current, {
        sitekey: siteKey,
        language: lang,
        action: 'signup',
        size: 'flexible',
        callback: (token: string) => report.current.onToken(token),
        'expired-callback': () => report.current.onToken(''),
        'error-callback': () => { report.current.onToken(''); report.current.onFail(); },
      });
    }).catch((err) => { console.error(err); if (!gone) report.current.onFail(); });
    return () => { gone = true; if (id !== undefined) window.turnstile?.remove(id); };
  }, [siteKey, lang]);
  return <div ref={box} className="turnstile-box" />;
}
