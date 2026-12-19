'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, X } from 'lucide-react';
import { useElevation } from './provider';
import { supabaseBrowser } from '@/lib/supabase/client';

/**
 * First-visit walkthrough of the member dashboard: dims the page, spotlights one section at a time and
 * explains it. Elements are found through `data-tour="…"` attributes placed on the real dashboard, so
 * the tour always points at what is on screen. Steps whose element isn't visible (for example the
 * sidebar links on a phone, where the sidebar is a slide-out menu) are skipped or use a fallback.
 *
 * "Seen" is remembered on the account (auth user metadata `tour_done`) and in localStorage, so it
 * shows once per member. Accounts created before the tour launched never see it automatically;
 * anyone can replay it with the "Tour" button in the top bar.
 */
const TOUR_LAUNCH = Date.parse('2026-12-19T00:00:00Z');
const REPLAY_FLAG = 'elevation-tour-replay';
const START_EVENT = 'elevation:start-tour';

type L3 = [string, string, string];
type Step = {
  id: string;
  target?: string;
  fallback?: { target: string; title: L3; body: L3 };
  title: L3;
  body: L3;
  place?: 'right' | 'bottom' | 'left';
};

const STEPS: Step[] = [
  { id: 'welcome',
    title: ['Welcome to Elevation', 'Te damos la bienvenida a Elevation', 'Willkommen bei Elevation'],
    body: ['Here’s a quick look around your learning room. It takes about a minute, and you can skip it any time.', 'Un breve recorrido por tu aula de estudio. Toma cerca de un minuto y puedes omitirlo cuando quieras.', 'Ein kurzer Rundgang durch deinen Lernraum. Er dauert etwa eine Minute, und du kannst ihn jederzeit überspringen.'] },
  { id: 'continue', target: '[data-tour="continue"]', place: 'bottom',
    title: ['Pick up where you left off', 'Continúa donde lo dejaste', 'Mach dort weiter, wo du warst'],
    body: ['Your next session is always here. One click takes you straight into the lesson, and Elevation remembers your place.', 'Tu próxima sesión siempre está aquí. Con un clic entras directo a la lección, y Elevation recuerda dónde ibas.', 'Deine nächste Einheit ist immer hier. Ein Klick bringt dich direkt in die Lektion, und Elevation merkt sich deine Stelle.'] },
  { id: 'summary', target: '[data-tour="summary"]', place: 'bottom',
    title: ['Your progress at a glance', 'Tu progreso de un vistazo', 'Dein Fortschritt auf einen Blick'],
    body: ['Sessions completed, studies explored and notes you’ve written. These grow as you study.', 'Sesiones completadas, estudios explorados y notas que has escrito. Crecen a medida que estudias.', 'Abgeschlossene Einheiten, entdeckte Studien und deine Notizen. Sie wachsen, während du lernst.'] },
  { id: 'nav', target: '[data-tour="nav"]', place: 'right',
    fallback: { target: '[data-tour="menu"]', title: ['Your menu', 'Tu menú', 'Dein Menü'], body: ['Tap here to open the menu: your overview, courses, notes and settings are all inside.', 'Toca aquí para abrir el menú: tu resumen, cursos, notas y configuración están dentro.', 'Tippe hier, um das Menü zu öffnen: Übersicht, Kurse, Notizen und Einstellungen findest du darin.'] },
    title: ['Move around from here', 'Muévete desde aquí', 'Von hier aus navigieren'],
    body: ['This menu is your way around: your overview, courses, notes and settings.', 'Este menú es tu guía: tu resumen, cursos, notas y configuración.', 'Mit diesem Menü kommst du überall hin: Übersicht, Kurse, Notizen und Einstellungen.'] },
  { id: 'courses', target: '[data-tour="courses"]', place: 'right',
    title: ['All the courses', 'Todos los cursos', 'Alle Kurse'],
    body: ['Open Courses to see every study. Pick one and you’ll find its sessions in order, with video, audio and notes.', 'Abre Cursos para ver todos los estudios. Elige uno y encontrarás sus sesiones en orden, con video, audio y notas.', 'Öffne Kurse, um alle Studien zu sehen. Wähle eine aus, und du findest ihre Einheiten der Reihe nach, mit Video, Audio und Notizen.'] },
  { id: 'rhythm', target: '[data-tour="rhythm"]', place: 'left',
    title: ['Build a rhythm', 'Crea un ritmo', 'Finde deinen Rhythmus'],
    body: ['Each day you finish a session gets marked here. Small, steady steps are what make a study stick.', 'Cada día en que completas una sesión queda marcado aquí. Los pasos pequeños y constantes hacen que el estudio permanezca.', 'Jeder Tag, an dem du eine Einheit abschließt, wird hier markiert. Kleine, stetige Schritte lassen ein Studium haften.'] },
  { id: 'notes', target: '[data-tour="reflect"]', place: 'left',
    title: ['Keep your thoughts', 'Guarda tus reflexiones', 'Halte deine Gedanken fest'],
    body: ['Capture questions and “aha” moments as you study. Notes are private to your account, and you can find them all under My notes.', 'Anota preguntas y momentos de claridad mientras estudias. Las notas son privadas de tu cuenta y las encuentras todas en Mis notas.', 'Halte Fragen und Aha-Momente beim Lernen fest. Notizen sind privat in deinem Konto, und du findest sie alle unter Meine Notizen.'] },
  { id: 'settings', target: '[data-tour="settings"]', place: 'right',
    title: ['Make it yours', 'Hazlo tuyo', 'Mach es zu deinem'],
    body: ['In Settings you can add a profile photo, change your name, choose your language and update your password.', 'En Configuración puedes añadir una foto de perfil, cambiar tu nombre, elegir tu idioma y actualizar tu contraseña.', 'In den Einstellungen kannst du ein Profilfoto hinzufügen, deinen Namen ändern, deine Sprache wählen und dein Passwort aktualisieren.'] },
  { id: 'language', target: '[data-tour="language"]', place: 'bottom',
    title: ['Study in your language', 'Estudia en tu idioma', 'Lerne in deiner Sprache'],
    body: ['Switch between English, Spanish and German at any time. Your choice is saved to your account.', 'Cambia entre inglés, español y alemán cuando quieras. Tu elección se guarda en tu cuenta.', 'Wechsle jederzeit zwischen Englisch, Spanisch und Deutsch. Deine Wahl wird in deinem Konto gespeichert.'] },
  { id: 'done',
    title: ['You’re all set', 'Todo listo', 'Alles bereit'],
    body: ['That’s the tour. You can replay it any time with the Tour button at the top. Ready to begin?', 'Eso es todo. Puedes repetir el recorrido cuando quieras con el botón Recorrido, arriba. ¿Listo para empezar?', 'Das war der Rundgang. Du kannst ihn jederzeit mit der Schaltfläche „Rundgang“ oben wiederholen. Bereit loszulegen?'] },
];

const visibleRect = (sel: string) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width > 4 && r.height > 4 ? r : null;
};

/** Mounted in the member shell. Starts itself for new members on /member, or when "Tour" is pressed. */
export function MemberTour() {
  const { tr, user, profile, coursesLoaded, courses, completed } = useElevation();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [vw, setVw] = useState({ w: 1280, h: 800 });
  const nextRef = useRef<HTMLButtonElement>(null);
  const pick = (t: L3) => tr(t[0], t[1], t[2]);

  // Steps that can be shown right now (their element exists and is visible, or they have no element / a fallback).
  const resolved = useCallback(() => STEPS.map(step => {
    if (!step.target) return { step, target: undefined as string | undefined, fb: false };
    if (visibleRect(step.target)) return { step, target: step.target, fb: false };
    if (step.fallback && visibleRect(step.fallback.target)) return { step, target: step.fallback.target, fb: true };
    return null;
  }).filter(Boolean) as { step: Step; target?: string; fb: boolean }[], []);

  const [steps, setSteps] = useState<{ step: Step; target?: string; fb: boolean }[]>([]);

  const start = useCallback(() => {
    setSteps(resolved());
    setIndex(0);
    setOpen(true);
  }, [resolved]);

  const finish = useCallback(() => {
    setOpen(false);
    if (!user) return;
    try { localStorage.setItem(`elevation-tour-done-${user.id}`, '1'); } catch { /* storage unavailable */ }
    if (!user.user_metadata?.tour_done) {
      supabaseBrowser().auth.updateUser({ data: { tour_done: true } }).then(({ error }) => { if (error) console.error(error); });
    }
  }, [user]);

  // Auto-start once for a new member on the dashboard.
  const autoTried = useRef(false);
  useEffect(() => {
    if (autoTried.current || !user || !coursesLoaded || path !== '/member') return;
    autoTried.current = true;
    let seen = !!user.user_metadata?.tour_done;
    try { seen = seen || localStorage.getItem(`elevation-tour-done-${user.id}`) === '1'; } catch { /* storage unavailable */ }
    const isNew = Date.parse(user.created_at) >= TOUR_LAUNCH;
    if (seen || !isNew) return;
    const t = setTimeout(start, 900);
    return () => clearTimeout(t);
  }, [user, coursesLoaded, path, start]);

  // Replay: from the Tour button (same page) or after it navigated here.
  useEffect(() => {
    const go = () => { sessionStorage.removeItem(REPLAY_FLAG); setTimeout(start, 450); };
    window.addEventListener(START_EVENT, go);
    if (path === '/member' && coursesLoaded && sessionStorage.getItem(REPLAY_FLAG)) go();
    return () => window.removeEventListener(START_EVENT, go);
  }, [path, coursesLoaded, start]);

  const current = open ? steps[index] : undefined;
  const targetSel = current?.target;

  // Track the highlighted element's position (scroll, resize, layout shifts).
  useLayoutEffect(() => {
    if (!open) return;
    let raf = 0;
    const measure = () => {
      setVw({ w: window.innerWidth, h: window.innerHeight });
      const r = targetSel ? visibleRect(targetSel) : null;
      setRect(r ? new DOMRect(r.x, r.y, r.width, r.height) : null);
    };
    if (targetSel) document.querySelector(targetSel)?.scrollIntoView({ block: window.innerWidth < 640 ? 'start' : 'center', behavior: 'smooth' });
    measure();
    const tick = () => { measure(); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const stop = setTimeout(() => cancelAnimationFrame(raf), 900); // settles after the smooth scroll
    const onChange = () => { cancelAnimationFrame(raf); measure(); };
    window.addEventListener('resize', onChange);
    window.addEventListener('scroll', onChange, true);
    return () => { cancelAnimationFrame(raf); clearTimeout(stop); window.removeEventListener('resize', onChange); window.removeEventListener('scroll', onChange, true); };
  }, [open, index, targetSel]);

  useEffect(() => { if (open) nextRef.current?.focus(); }, [open, index]);

  const go = useCallback((delta: number) => {
    setIndex(i => {
      const n = i + delta;
      if (n < 0) return 0;
      if (n >= steps.length) return i;
      return n;
    });
  }, [steps.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
      else if (e.key === 'ArrowRight') { if (index < steps.length - 1) go(1); }
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, index, steps.length, go, finish]);

  if (!open || !current) return null;

  const { step, fb } = current;
  const title = fb && step.fallback ? step.fallback.title : step.title;
  const body = fb && step.fallback ? step.fallback.body : step.body;
  const last = index === steps.length - 1;
  const first = index === 0;
  const centered = !targetSel || !rect;
  const firstName = profile.fullName.trim().split(/\s+/)[0];
  const firstCourse = courses.find(c => c.status !== 'draft' && c.lessons.length > 0);
  const mobile = vw.w < 640;
  const pad = 8;

  // Card position: beside the spotlight on larger screens, docked to the bottom on phones.
  const CARD_W = Math.min(360, vw.w - 24);
  let cardStyle: React.CSSProperties;
  if (centered) {
    cardStyle = { left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: Math.min(420, vw.w - 24) };
  } else if (mobile) {
    cardStyle = { left: 12, right: 12, bottom: 12, width: 'auto' };
  } else {
    const place = step.place ?? 'bottom';
    const spaceRight = vw.w - (rect.right + pad);
    const spaceLeft = rect.left - pad;
    let left: number; let top: number;
    if (place === 'right' && spaceRight >= CARD_W + 16) { left = rect.right + pad + 16; top = rect.top; }
    else if (place === 'left' && spaceLeft >= CARD_W + 16) { left = rect.left - pad - 16 - CARD_W; top = rect.top; }
    else { left = rect.left; top = rect.bottom + pad + 16; if (top + 250 > vw.h) top = Math.max(12, rect.top - pad - 16 - 250); }
    left = Math.max(12, Math.min(left, vw.w - CARD_W - 12));
    top = Math.max(12, Math.min(top, vw.h - 260));
    cardStyle = { left, top, width: CARD_W };
  }

  return (
    <div className="tour-root" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {rect && !centered
        ? <div className="tour-spot" style={{ left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }} />
        : <div className="tour-dim" />}
      <div className="tour-card" style={cardStyle}>
        <button type="button" className="tour-close" onClick={finish} aria-label={tr('Skip tour', 'Omitir recorrido', 'Rundgang überspringen')}><X /></button>
        {centered && <span className="tour-icon"><Compass /></span>}
        <div className="tour-count">{tr('Step', 'Paso', 'Schritt')} {index + 1} / {steps.length}</div>
        <h3 id="tour-title">{first && firstName ? `${pick(title)}, ${firstName}` : pick(title)}</h3>
        <p>{pick(body)}</p>
        <div className="tour-dots" aria-hidden="true">{steps.map((_, i) => <i key={i} className={i === index ? 'on' : i < index ? 'past' : ''} />)}</div>
        <div className="tour-actions">
          {!first ? <button type="button" className="tour-btn ghost" onClick={() => go(-1)}><ArrowLeft />{tr('Back', 'Atrás', 'Zurück')}</button>
            : <button type="button" className="tour-btn ghost" onClick={finish}>{tr('Skip tour', 'Omitir', 'Überspringen')}</button>}
          {last
            ? <Link href={firstCourse ? `/member/lesson/${firstCourse.id}` : '/member/studies'} className="tour-btn primary" onClick={finish}>{completed.length ? tr('Continue studying', 'Continuar estudiando', 'Weiterlernen') : tr('Start my first lesson', 'Empezar mi primera lección', 'Meine erste Lektion starten')}<ArrowRight /></Link>
            : <button ref={nextRef} type="button" className="tour-btn primary" onClick={() => go(1)}>{first ? tr('Start the tour', 'Comenzar el recorrido', 'Rundgang starten') : tr('Next', 'Siguiente', 'Weiter')}<ArrowRight /></button>}
        </div>
        {last && <button type="button" className="tour-finish" onClick={finish}>{tr('Just close', 'Solo cerrar', 'Nur schließen')}</button>}
      </div>
    </div>
  );
}

/** "Tour" button for the top bar: replays the walkthrough from the dashboard. */
export function TakeTourButton() {
  const { tr } = useElevation();
  const path = usePathname();
  const router = useRouter();
  return (
    <button type="button" className="tour-launch" onClick={() => {
      if (path === '/member') window.dispatchEvent(new Event(START_EVENT));
      else { sessionStorage.setItem(REPLAY_FLAG, '1'); router.push('/member'); }
    }}>
      <Compass /><span>{tr('Tour', 'Recorrido', 'Rundgang')}</span>
    </button>
  );
}
