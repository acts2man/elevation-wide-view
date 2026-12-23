'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useElevation } from './provider';
import { PublicHeader, Eyebrow } from './shared';
import { supabaseBrowser } from '@/lib/supabase/client';
import { RECOVERY_FLAG, readUrlAuthError, readEmailToken, verifyEmailToken, resendConfirmation } from '@/lib/supabase/auth-urls';

export const MIN_PASSWORD = 8; // matches the sign-up form and Settings

/** Left-hand artwork panel shared by every account screen. */
export function AuthArt() {
  const { tr } = useElevation();
  return (
    <div className="login-art">
      <Eyebrow gold>Elevation Bible Study</Eyebrow>
      <div>
        <h2>
          {tr('The next chapter', 'El próximo capítulo', 'Das nächste Kapitel')}
          <br />
          <em>{tr('starts with you.', 'comienza contigo.', 'beginnt mit dir.')}</em>
        </h2>
        <p>{tr('A place to slow down, open the Word, and see with a little more clarity.', 'Un lugar para hacer una pausa, abrir la Palabra y ver con más claridad.', 'Ein Ort, um innezuhalten, das Wort zu öffnen und klarer zu sehen.')}</p>
      </div>
      <p>{tr('“Rightly dividing the word of truth.”', '«Que usa bien la palabra de verdad».', '„Das Wort der Wahrheit recht teilen.“')}<br />{tr('2 Timothy 2:15 · KJV', '2 Timoteo 2:15', '2. Timotheus 2:15')}</p>
    </div>
  );
}

/**
 * "Resend confirmation email" with a short cooldown so people can't hit Supabase's email rate limit
 * by clicking repeatedly.
 */
export function ResendButton({ email }: { email: string }) {
  const { tr, lang } = useElevation();
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);
  const send = async () => {
    setState('sending');
    try {
      const result = await resendConfirmation(email, lang);
      setState(result.ok ? 'sent' : 'error');
    } catch (err) {
      console.error(err);
      setState('error');
    }
    setCooldown(60);
  };
  return (
    <div className="auth-resend">
      <button type="button" className="auth-link" onClick={send} disabled={!email || state === 'sending' || cooldown > 0}>
        {state === 'sending'
          ? tr('Sending…', 'Enviando…', 'Wird gesendet…')
          : cooldown > 0
            ? `${tr('Resend email', 'Reenviar correo', 'E-Mail erneut senden')} (${cooldown})`
            : tr('Resend confirmation email', 'Reenviar correo de confirmación', 'Bestätigungs-E-Mail erneut senden')}
      </button>
      {state === 'sent' && <p className="auth-notice">{tr('Sent. It can take a minute to arrive — check your spam folder too.', 'Enviado. Puede tardar un minuto en llegar; revisa también tu carpeta de spam.', 'Gesendet. Es kann eine Minute dauern – prüfe auch deinen Spam-Ordner.')}</p>}
      {state === 'error' && <p className="auth-error">{tr('We couldn’t send that email. Please wait a moment and try again.', 'No pudimos enviar ese correo. Espera un momento e inténtalo de nuevo.', 'Die E-Mail konnte nicht gesendet werden. Bitte warte einen Moment und versuche es erneut.')}</p>}
    </div>
  );
}

type ResetPhase = 'checking' | 'ready' | 'invalid' | 'done';

/**
 * Set-a-new-password screen, reached from the link in the reset email.
 *
 * Supabase signs the person into a short-lived *recovery session* when they open that link. This route
 * lives outside /member and /admin on purpose, so that session never lands anyone in the member area:
 * they set a new password here, are signed out, and sign in again with it.
 *
 * The link's one-time token is only spent when the new password is submitted. Opening the email, leaving, and coming
 * back later (or a mail scanner opening the link first) therefore doesn't use it up.
 */
export function ResetPasswordPage() {
  const { tr, lang } = useElevation();
  const router = useRouter();
  const [phase, setPhase] = useState<ResetPhase>('checking');
  const [linkError, setLinkError] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const linkToken = useRef('');

  useEffect(() => {
    const supabase = supabaseBrowser();
    let alive = true;

    // Expired / already-used links come back with ?error=… or #error=… — show them, not a blank form.
    // Read now: Supabase may rewrite the URL while it initialises.
    const urlError = readUrlAuthError();

    // Link from our reset email: ?token_hash=…&type=recovery. It is verified on submit, not here.
    const emailToken = readEmailToken();
    if (emailToken?.type === 'recovery' && !urlError) {
      linkToken.current = emailToken.tokenHash;
      const show = setTimeout(() => setPhase('ready'), 0);
      return () => clearTimeout(show);
    }

    // Remember that this visit came from a recovery link (hash tokens or PKCE ?code=) so that a
    // refresh, or the event firing before this screen mounted, can't lose it.
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    if (!urlError && (hash.get('type') === 'recovery' || new URLSearchParams(window.location.search).has('code'))) {
      sessionStorage.setItem(RECOVERY_FLAG, '1');
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(event => {
      if (event === 'PASSWORD_RECOVERY' && alive) {
        sessionStorage.setItem(RECOVERY_FLAG, '1');
        setPhase('ready');
      }
    });
    // getSession() waits for Supabase to finish exchanging the link's token/code.
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      if (urlError) {
        setLinkError(urlError.code === 'otp_expired' ? '' : urlError.description.replace(/\+/g, ' '));
        setPhase('invalid');
        return;
      }
      setPhase(p => {
        if (p !== 'checking') return p;
        return data.session && sessionStorage.getItem(RECOVERY_FLAG) === '1' ? 'ready' : 'invalid';
      });
    });
    return () => { alive = false; subscription.unsubscribe(); };
  }, []);

  // Backing out: end the temporary recovery session so nobody is left half signed in, then go to login.
  const cancel = async () => {
    setSubmitting(true);
    if (sessionStorage.getItem(RECOVERY_FLAG) === '1') {
      try { await supabaseBrowser().auth.signOut(); } catch (err) { console.error(err); }
    }
    sessionStorage.removeItem(RECOVERY_FLAG);
    window.history.replaceState(null, '', window.location.pathname);
    router.push('/login');
  };

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (submitting) return;
    setError('');
    if (password.length < MIN_PASSWORD) {
      setError(tr(`Use at least ${MIN_PASSWORD} characters.`, `Usa al menos ${MIN_PASSWORD} caracteres.`, `Verwende mindestens ${MIN_PASSWORD} Zeichen.`));
      return;
    }
    if (password !== confirm) {
      setError(tr('The passwords don’t match.', 'Las contraseñas no coinciden.', 'Die Passwörter stimmen nicht überein.'));
      return;
    }
    setSubmitting(true);
    try {
      const supabase = supabaseBrowser();
      if (linkToken.current) {
        // Signs the person into a short-lived recovery session, which is what allows the change below.
        sessionStorage.setItem(RECOVERY_FLAG, '1');
        const { ok, expired } = await verifyEmailToken(linkToken.current, 'recovery');
        if (!ok) {
          sessionStorage.removeItem(RECOVERY_FLAG);
          if (!expired) throw new Error('Could not verify the reset link');
          setPhase('invalid');
          return;
        }
        // The token is spent. From here the recovery session is what counts, also after a refresh.
        linkToken.current = '';
        window.history.replaceState(null, '', window.location.pathname);
      }
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        console.error(updateError);
        setError(
          updateError.code === 'same_password'
            ? tr('Choose a password you haven’t used before.', 'Elige una contraseña que no hayas usado antes.', 'Wähle ein Passwort, das du noch nicht verwendet hast.')
            : updateError.code === 'weak_password'
              ? tr('That password is too easy to guess. Try a longer one.', 'Esa contraseña es demasiado fácil de adivinar. Prueba una más larga.', 'Dieses Passwort ist zu leicht zu erraten. Versuche ein längeres.')
              : tr('We couldn’t update your password. The link may have expired — request a new one.', 'No pudimos actualizar tu contraseña. Es posible que el enlace haya caducado; solicita uno nuevo.', 'Dein Passwort konnte nicht aktualisiert werden. Der Link ist möglicherweise abgelaufen – fordere einen neuen an.'),
        );
        return;
      }
      // End the recovery session so the new password is what actually gets used to sign in,
      // and strip any leftover recovery tokens so a refresh can't re-trigger recovery.
      await supabase.auth.signOut();
      sessionStorage.removeItem(RECOVERY_FLAG);
      window.history.replaceState(null, '', window.location.pathname);
      setPhase('done');
    } catch (err) {
      console.error(err);
      setError(tr('Something went wrong. Please try again.', 'Algo salió mal. Inténtalo de nuevo.', 'Etwas ist schiefgelaufen. Bitte versuche es erneut.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PublicHeader />
      <main className="login-page">
        <AuthArt />
        {phase === 'checking' && (
          <div className="login-form" aria-busy="true">
            <Eyebrow>{tr('Reset password', 'Restablecer contraseña', 'Passwort zurücksetzen')}</Eyebrow>
            <h1>{tr('One moment…', 'Un momento…', 'Einen Moment…')}</h1>
            <p>{tr('Checking your reset link.', 'Comprobando tu enlace de restablecimiento.', 'Dein Link wird überprüft.')}</p>
          </div>
        )}
        {phase === 'invalid' && (
          <div className="login-form">
            <Eyebrow>{tr('Reset password', 'Restablecer contraseña', 'Passwort zurücksetzen')}</Eyebrow>
            <h1>{tr('This link has expired.', 'Este enlace ha caducado.', 'Dieser Link ist abgelaufen.')}</h1>
            <p>{tr('Each reset link works once and only for a short time, and your password hasn’t changed. If you have several reset emails, open the newest one. Otherwise, request a new link.', 'Cada enlace funciona una sola vez y por poco tiempo, y tu contraseña no ha cambiado. Si tienes varios correos de restablecimiento, abre el más reciente. Si no, solicita un nuevo enlace.', 'Jeder Link funktioniert nur einmal und nur kurze Zeit, und dein Passwort ist unverändert. Wenn du mehrere E-Mails zum Zurücksetzen hast, öffne die neueste. Andernfalls fordere einen neuen Link an.')}</p>
            {/* Supabase only writes this detail in English; the text above already says what to do. */}
            {linkError && lang === 'en' && <p className="auth-error">{linkError}</p>}
            <Link className="button dark" href="/login?forgot=1">{tr('Request a new link', 'Solicitar un nuevo enlace', 'Neuen Link anfordern')}<ArrowRight /></Link>
            <p className="small-note"><ShieldCheck />{tr('Remembered it?', '¿La recordaste?', 'Wieder eingefallen?')} <Link href="/login">{tr('Sign in', 'Iniciar sesión', 'Anmelden')}</Link></p>
          </div>
        )}
        {phase === 'ready' && (
          <form className="login-form" onSubmit={submit}>
            <Eyebrow>{tr('Reset password', 'Restablecer contraseña', 'Passwort zurücksetzen')}</Eyebrow>
            <h1>{tr('Set a new password.', 'Crea una nueva contraseña.', 'Neues Passwort festlegen.')}</h1>
            <p>{tr('Choose a password you’ll remember, then sign in with it.', 'Elige una contraseña que recuerdes y luego inicia sesión con ella.', 'Wähle ein Passwort, das du dir merken kannst, und melde dich damit an.')}</p>
            <label className="auth-field">{tr('New password', 'Nueva contraseña', 'Neues Passwort')}<Input type={showPassword ? 'text' : 'password'} required minLength={MIN_PASSWORD} value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" autoFocus /></label>
            <label className="auth-field">{tr('Confirm new password', 'Confirma la nueva contraseña', 'Neues Passwort bestätigen')}<Input type={showPassword ? 'text' : 'password'} required minLength={MIN_PASSWORD} value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="new-password" /></label>
            <div className="auth-row"><button type="button" className="auth-link" aria-pressed={showPassword} onClick={() => setShowPassword(v => !v)}>{showPassword ? tr('Hide password', 'Ocultar contraseña', 'Passwort verbergen') : tr('Show password', 'Mostrar contraseña', 'Passwort anzeigen')}</button></div>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="button dark" type="submit" disabled={submitting || !password || !confirm}>
              {submitting ? tr('Updating…', 'Actualizando…', 'Aktualisieren…') : tr('Update password', 'Actualizar contraseña', 'Passwort aktualisieren')}<Check />
            </button>
            <p className="small-note"><button type="button" className="auth-link" onClick={cancel} disabled={submitting}>← {tr('Back to sign in', 'Volver a iniciar sesión', 'Zurück zur Anmeldung')}</button></p>
          </form>
        )}
        {phase === 'done' && (
          <div className="login-form">
            <Eyebrow>{tr('All set', 'Todo listo', 'Alles erledigt')}</Eyebrow>
            <h1>{tr('Password updated.', 'Contraseña actualizada.', 'Passwort aktualisiert.')}</h1>
            <p>{tr('Sign in with your new password to continue.', 'Inicia sesión con tu nueva contraseña para continuar.', 'Melde dich mit deinem neuen Passwort an, um fortzufahren.')}</p>
            <Link className="button dark" href="/login">{tr('Sign in', 'Iniciar sesión', 'Anmelden')}<ArrowRight /></Link>
          </div>
        )}
      </main>
    </>
  );
}

type ConfirmPhase = 'checking' | 'confirmed' | 'unknown';

/**
 * Landing page for the sign-up confirmation email. Supabase has already confirmed the address by the
 * time the link redirects here; the browser client then exchanges the link's code for a session, so
 * on the same browser the new member is signed in and can go straight to their dashboard.
 */
export function ConfirmEmailPage() {
  const { tr } = useElevation();
  const [phase, setPhase] = useState<ConfirmPhase>('checking');
  const [expired, setExpired] = useState(false);
  const [email, setEmail] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const urlError = readUrlAuthError();
    // Link from our confirmation email: ?token_hash=…&type=signup. Verifying it confirms the address and signs the member in.
    const emailToken = readEmailToken();
    if (emailToken && emailToken.type !== 'recovery' && !urlError) {
      window.history.replaceState(null, '', window.location.pathname);
      verifyEmailToken(emailToken.tokenHash, emailToken.type).then(({ ok }) => {
        setExpired(!ok);
        setPhase(ok ? 'confirmed' : 'unknown');
      });
      return;
    }
    supabaseBrowser().auth.getSession().then(({ data }) => {
      // The session is established only if the link was opened in the browser that signed up
      // (PKCE). Otherwise the email is still confirmed, but the member needs to sign in themselves.
      setExpired(!!urlError);
      setPhase(data.session && !urlError ? 'confirmed' : 'unknown');
    });
  }, []);

  return (
    <>
      <PublicHeader />
      <main className="login-page">
        <AuthArt />
        {phase === 'checking' && (
          <div className="login-form" aria-busy="true">
            <Eyebrow>{tr('Confirm your email', 'Confirma tu correo', 'Bestätige deine E-Mail')}</Eyebrow>
            <h1>{tr('One moment…', 'Un momento…', 'Einen Moment…')}</h1>
            <p>{tr('Confirming your email address.', 'Confirmando tu correo electrónico.', 'Deine E-Mail-Adresse wird bestätigt.')}</p>
          </div>
        )}
        {phase === 'confirmed' && (
          <div className="login-form">
            <Eyebrow>{tr('Email confirmed', 'Correo confirmado', 'E-Mail bestätigt')}</Eyebrow>
            <h1>{tr('Welcome to Elevation.', 'Bienvenido a Elevation.', 'Willkommen bei Elevation.')}</h1>
            <p>{tr('Your email is confirmed and you’re signed in. Your member dashboard is ready.', 'Tu correo está confirmado y ya iniciaste sesión. Tu panel de miembro está listo.', 'Deine E-Mail ist bestätigt und du bist angemeldet. Dein Mitgliederbereich ist bereit.')}</p>
            <Link className="button dark" href="/member">{tr('Go to my dashboard', 'Ir a mi panel', 'Zu meinem Bereich')}<ArrowRight /></Link>
          </div>
        )}
        {phase === 'unknown' && (
          <div className="login-form">
            <Eyebrow>{tr('Confirm your email', 'Confirma tu correo', 'Bestätige deine E-Mail')}</Eyebrow>
            <h1>{expired ? tr('This link has expired.', 'Este enlace ha caducado.', 'Dieser Link ist abgelaufen.') : tr('Try signing in.', 'Intenta iniciar sesión.', 'Versuche dich anzumelden.')}</h1>
            <p>
              {expired
                ? tr('Confirmation links only work for a short time. Enter your email and we’ll send a fresh one.', 'Los enlaces de confirmación solo funcionan por poco tiempo. Ingresa tu correo y te enviaremos uno nuevo.', 'Bestätigungslinks funktionieren nur kurze Zeit. Gib deine E-Mail ein und wir senden dir einen neuen.')
                : tr('If you just clicked the link in your confirmation email, your address is likely confirmed — sign in to continue. If signing in says your email isn’t confirmed, we can send a fresh link.', 'Si acabas de hacer clic en el enlace de tu correo de confirmación, tu dirección probablemente ya está confirmada: inicia sesión para continuar. Si te dice que tu correo no está confirmado, podemos enviarte un enlace nuevo.', 'Wenn du gerade auf den Link in deiner Bestätigungs-E-Mail geklickt hast, ist deine Adresse wahrscheinlich bestätigt – melde dich an. Falls es heißt, deine E-Mail sei nicht bestätigt, senden wir dir gern einen neuen Link.')}
            </p>
            <Link className="button dark" href="/login">{tr('Sign in', 'Iniciar sesión', 'Anmelden')}<ArrowRight /></Link>
            <div className="auth-resend-block">
              <label className="auth-field">{tr('Need a new confirmation email?', '¿Necesitas un nuevo correo de confirmación?', 'Neue Bestätigungs-E-Mail nötig?')}<Input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder={tr('Your email', 'Tu correo', 'Deine E-Mail')} /></label>
              <ResendButton email={email} />
            </div>
          </div>
        )}
      </main>
    </>
  );
}
