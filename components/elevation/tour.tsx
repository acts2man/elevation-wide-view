'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, X } from 'lucide-react';
import { useElevation } from './provider';
import { supabaseBrowser } from '@/lib/supabase/client';

/**
 * First-visit walkthroughs: one for the member dashboard (MemberTour) and one for the admin studio (AdminTour).
 * Member tour: dims the page, spotlights one section at a time and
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
const ADMIN_START_EVENT = 'elevation:start-admin-tour';

type L3 = [string, string, string];
type Step = {
  id: string;
  target?: string;
  fallback?: { target: string; title: L3; body: L3 };
  title: L3;
  body: L3;
  place?: 'right' | 'bottom' | 'left';
  /** Admin steps can live on another page: the tour navigates there first and waits for the target. */
  path?: string;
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

const ADMIN_STEPS: Step[] = [
  { id: 'welcome', path: '/admin',
    title: ['Welcome to the Admin Studio', 'Te damos la bienvenida a la administración', 'Willkommen im Admin-Studio'],
    body: ['A short tour of where you manage studies, sessions, members and translations. It takes about two minutes, and you can skip it any time.', 'Un breve recorrido por donde gestionas estudios, sesiones, miembros y traducciones. Toma unos dos minutos y puedes omitirlo cuando quieras.', 'Ein kurzer Rundgang durch die Bereiche für Studien, Einheiten, Mitglieder und Übersetzungen. Er dauert etwa zwei Minuten, und du kannst ihn jederzeit überspringen.'] },
  { id: 'stats', path: '/admin', target: '[data-tour="a-stats"]', place: 'bottom',
    title: ['Your ministry at a glance', 'Tu ministerio de un vistazo', 'Dein Dienst auf einen Blick'],
    body: ['Members, study collections, sessions and languages, kept up to date. Below you’ll find activity over time and shortcuts to common tasks.', 'Miembros, colecciones de estudio, sesiones e idiomas, siempre actualizados. Más abajo verás la actividad en el tiempo y accesos directos.', 'Mitglieder, Studienreihen, Einheiten und Sprachen, stets aktuell. Weiter unten siehst du die Aktivität im Zeitverlauf und Verknüpfungen zu häufigen Aufgaben.'] },
  { id: 'nav', target: '[data-tour="nav"]', place: 'right',
    fallback: { target: '[data-tour="menu"]', title: ['Your workspace menu', 'Tu menú de trabajo', 'Dein Arbeitsmenü'], body: ['Tap here to open the menu. Studies, sessions, members, translations and settings are all inside. Let’s visit each one.', 'Toca aquí para abrir el menú. Estudios, sesiones, miembros, traducciones y configuración están dentro. Visitemos cada uno.', 'Tippe hier, um das Menü zu öffnen. Studien, Einheiten, Mitglieder, Übersetzungen und Einstellungen findest du darin. Wir besuchen jeden Bereich.'] },
    title: ['Your workspace menu', 'Tu menú de trabajo', 'Dein Arbeitsmenü'],
    body: ['Everything you manage lives here: the study library, sessions, members, translations and settings. Let’s visit each one.', 'Todo lo que gestionas está aquí: biblioteca de estudios, sesiones, miembros, traducciones y configuración. Visitemos cada uno.', 'Alles, was du verwaltest, findest du hier: Studienbibliothek, Einheiten, Mitglieder, Übersetzungen und Einstellungen. Wir besuchen jeden Bereich.'] },
  { id: 'study-create', path: '/admin/studies', target: '[data-tour="a-study-create"]', place: 'left',
    title: ['Create a new study', 'Crea un estudio nuevo', 'Eine neue Studie erstellen'],
    body: ['Press “Create a study” to start a collection: give it a title, a short description and a category (you can add or delete categories right there in the form). Keep it In preparation while you build it, then set it to Published when members should see it.', 'Pulsa «Crear estudio» para empezar una colección: dale un título, una breve descripción y una categoría (puedes añadir o eliminar categorías ahí mismo en el formulario). Déjalo En preparación mientras lo armas y pásalo a Publicado cuando los miembros deban verlo.', 'Tippe auf „Studie erstellen“, um eine Reihe zu beginnen: Gib ihr einen Titel, eine kurze Beschreibung und eine Kategorie (Kategorien kannst du direkt im Formular hinzufügen oder löschen). Lass sie In Vorbereitung, während du sie aufbaust, und stelle sie auf Veröffentlicht, wenn Mitglieder sie sehen sollen.'] },
  { id: 'study-filters', path: '/admin/studies', target: '[data-tour="a-study-filters"]', place: 'bottom',
    title: ['Find and filter', 'Encuentra y filtra', 'Finden und filtern'],
    body: ['Switch between all collections, the published ones and those still in preparation, or search by title.', 'Cambia entre todas las colecciones, las publicadas y las que están en preparación, o busca por título.', 'Wechsle zwischen allen Reihen, den veröffentlichten und denen in Vorbereitung, oder suche nach dem Titel.'] },
  { id: 'study-grid', path: '/admin/studies', target: '[data-tour="a-study-grid"]', place: 'bottom',
    title: ['Manage each study', 'Gestiona cada estudio', 'Jede Studie verwalten'],
    body: ['Each card shows a study, how many sessions it has and whether it’s published. Use the pencil to edit its details or status, and “View as member” to see exactly what members see.', 'Cada tarjeta muestra un estudio, cuántas sesiones tiene y si está publicado. Usa el lápiz para editar sus datos o su estado, y «Ver como miembro» para ver lo mismo que ven los miembros.', 'Jede Karte zeigt eine Studie, ihre Anzahl an Einheiten und ob sie veröffentlicht ist. Mit dem Stift bearbeitest du Details oder Status, mit „Als Mitglied ansehen“ siehst du genau, was Mitglieder sehen.'] },
  { id: 'session-pick', path: '/admin/sessions', target: '[data-tour="a-session-study"]', place: 'bottom',
    title: ['Choose a study', 'Elige un estudio', 'Eine Studie wählen'],
    body: ['Sessions live inside a study. Pick the one you’re working on here, and the table below lists its sessions in order.', 'Las sesiones viven dentro de un estudio. Elige aquí en cuál trabajas y la tabla de abajo mostrará sus sesiones en orden.', 'Einheiten gehören zu einer Studie. Wähle hier die Studie, an der du arbeitest, und die Tabelle darunter listet ihre Einheiten der Reihe nach auf.'] },
  { id: 'session-add', path: '/admin/sessions', target: '[data-tour="a-session-add"]', place: 'bottom',
    title: ['Add a new session', 'Añade una sesión nueva', 'Eine neue Einheit hinzufügen'],
    body: ['Press “Add session” to add a lesson to the end of the selected study. A blank session is created and the editor opens right away so you can fill it in.', 'Pulsa «Añadir sesión» para agregar una lección al final del estudio elegido. Se crea una sesión en blanco y se abre el editor para que la completes.', 'Tippe auf „Einheit hinzufügen“, um eine Lektion am Ende der gewählten Studie anzulegen. Es wird eine leere Einheit erstellt und der Editor öffnet sich sofort.'] },
  { id: 'session-edit', path: '/admin/sessions', target: '[data-tour="a-session-edit"]', place: 'left',
    title: ['Add video, audio and notes', 'Añade video, audio y notas', 'Video, Audio und Notizen hinzufügen'],
    body: ['Use this button on any row to edit a session: set its title, upload a video file or paste a YouTube, Vimeo or Gumlet link, and add audio, a cover image and a description. Titles save in the language you’re viewing, so switch language to add translations.', 'Usa este botón en cualquier fila para editar una sesión: pon su título, sube un archivo de video o pega un enlace de YouTube, Vimeo o Gumlet, y añade audio, una imagen de portada y una descripción. Los títulos se guardan en el idioma que estás viendo; cambia de idioma para añadir traducciones.', 'Mit dieser Schaltfläche bearbeitest du eine Einheit in jeder Zeile: Titel festlegen, eine Videodatei hochladen oder einen YouTube-, Vimeo- oder Gumlet-Link einfügen sowie Audio, ein Titelbild und eine Beschreibung hinzufügen. Titel werden in der Sprache gespeichert, die du gerade ansiehst – wechsle die Sprache, um Übersetzungen hinzuzufügen.'] },
  { id: 'members', path: '/admin/members', target: '[data-tour="a-members"]', place: 'bottom',
    title: ['Your community', 'Tu comunidad', 'Deine Gemeinschaft'],
    body: ['Everyone who signs up appears here with their progress. Search or filter by role, open a person to make them an administrator, or export the whole list as a CSV.', 'Todos los que se registran aparecen aquí con su progreso. Busca o filtra por rol, abre a una persona para nombrarla administradora, o exporta la lista completa en CSV.', 'Alle, die sich registrieren, erscheinen hier mit ihrem Fortschritt. Suche oder filtere nach Rolle, öffne eine Person, um sie zum Administrator zu machen, oder exportiere die ganze Liste als CSV.'] },
  { id: 'languages', path: '/admin/languages', target: '[data-tour="a-lang"]', place: 'bottom',
    title: ['Keep translations clear', 'Mantén las traducciones claras', 'Übersetzungen klar halten'],
    body: ['Review how your studies read in English, Spanish and German, and correct any title that needs work.', 'Revisa cómo se leen tus estudios en inglés, español y alemán y corrige cualquier título que lo necesite.', 'Prüfe, wie sich deine Studien auf Englisch, Spanisch und Deutsch lesen, und korrigiere Titel, die Feinschliff brauchen.'] },
  { id: 'settings', path: '/admin/settings', target: '[data-tour="a-settings"]', place: 'bottom',
    title: ['Your account and access', 'Tu cuenta y el acceso', 'Dein Konto und der Zugang'],
    body: ['Update your own profile here, and see how new members get in. Anyone can sign up, and you decide who becomes an administrator.', 'Actualiza aquí tu propio perfil y mira cómo entran los nuevos miembros. Cualquiera puede registrarse y tú decides quién es administrador.', 'Aktualisiere hier dein eigenes Profil und sieh, wie neue Mitglieder Zugang erhalten. Jeder kann sich registrieren, und du entscheidest, wer Administrator wird.'] },
  { id: 'language', target: '[data-tour="language"]', place: 'bottom',
    title: ['Work in your language', 'Trabaja en tu idioma', 'Arbeite in deiner Sprache'],
    body: ['Switch between English, Spanish and German here. It also decides which language the session titles you add or edit are saved in.', 'Cambia entre inglés, español y alemán aquí. También decide en qué idioma se guardan los títulos de sesión que añades o editas.', 'Wechsle hier zwischen Englisch, Spanisch und Deutsch. Das bestimmt auch, in welcher Sprache die Einheitentitel gespeichert werden, die du hinzufügst oder bearbeitest.'] },
  { id: 'done', path: '/admin/settings',
    title: ['You’re ready to teach', 'Todo listo para enseñar', 'Du bist bereit zu lehren'],
    body: ['That’s the tour. Replay it any time with the Tour button at the top. A good first step: create a study, then add its sessions.', 'Eso es todo. Puedes repetir el recorrido cuando quieras con el botón Recorrido, arriba. Un buen primer paso: crea un estudio y añade sus sesiones.', 'Das war der Rundgang. Du kannst ihn jederzeit mit der Schaltfläche „Rundgang“ oben wiederholen. Ein guter erster Schritt: Erstelle eine Studie und füge ihre Einheiten hinzu.'] },
];

const visibleRect = (sel: string) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width > 4 && r.height > 4 ? r : null;
};

type Resolved = { step: Step; target?: string; fb: boolean };

/** Steps that can be shown: their element is visible now (or they use a fallback), or they live on another page. */
const resolveSteps = (all: Step[], pathname: string): Resolved[] => all.map(step => {
  if (!step.target) return { step, target: undefined, fb: false };
  if (step.path && step.path !== pathname) return { step, target: step.target, fb: false };
  if (visibleRect(step.target)) return { step, target: step.target, fb: false };
  if (step.fallback && visibleRect(step.fallback.target)) return { step, target: step.fallback.target, fb: true };
  return null;
}).filter(Boolean) as Resolved[];

type TourConfig = {
  steps: Step[];
  /** Key in the account's auth metadata recording that the tour was seen. */
  metaKey: string;
  storageKey: string;
  startEvent: string;
  replayFlag?: string;
  /** Page the tour auto-starts on (and where a replay flag is honoured). */
  home: string;
  ready: boolean;
  /** Whether this account should get the tour automatically. */
  eligible: boolean;
};

function useTour({ steps: all, metaKey, storageKey, startEvent, replayFlag, home, ready, eligible }: TourConfig) {
  const { user } = useElevation();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [steps, setSteps] = useState<Resolved[]>([]);

  const start = useCallback(() => {
    setSteps(resolveSteps(all, path));
    setIndex(0);
    setOpen(true);
  }, [all, path]);

  const finish = useCallback(() => {
    setOpen(false);
    if (!user) return;
    try { localStorage.setItem(`${storageKey}-${user.id}`, '1'); } catch { /* storage unavailable */ }
    if (!user.user_metadata?.[metaKey]) {
      supabaseBrowser().auth.updateUser({ data: { [metaKey]: true } }).then(({ error }) => { if (error) console.error(error); });
    }
  }, [user, metaKey, storageKey]);

  // Auto-start once for an eligible account on its home page.
  const autoTried = useRef(false);
  useEffect(() => {
    if (autoTried.current || !user || !ready || !eligible || path !== home) return;
    autoTried.current = true;
    let seen = !!user.user_metadata?.[metaKey];
    try { seen = seen || localStorage.getItem(`${storageKey}-${user.id}`) === '1'; } catch { /* storage unavailable */ }
    if (seen) return;
    const t = setTimeout(start, 900);
    return () => clearTimeout(t);
  }, [user, ready, eligible, path, home, metaKey, storageKey, start]);

  // Replay: from the Tour button, or after it navigated here.
  useEffect(() => {
    const go = () => { if (replayFlag) sessionStorage.removeItem(replayFlag); setTimeout(start, 450); };
    window.addEventListener(startEvent, go);
    if (replayFlag && path === home && ready && sessionStorage.getItem(replayFlag)) go();
    return () => window.removeEventListener(startEvent, go);
  }, [path, home, ready, replayFlag, startEvent, start]);

  return { open, steps, index, setIndex, finish };
}

/** The overlay itself: spotlight, card, keyboard handling, and (for admin steps) navigation between pages. */
function TourRunner({ steps, index, setIndex, finish, final, firstName }: {
  steps: Resolved[]; index: number; setIndex: React.Dispatch<React.SetStateAction<number>>; finish: () => void;
  final: { label: string; href: string }; firstName: string;
}) {
  const { tr } = useElevation();
  const pathname = usePathname();
  const router = useRouter();
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [vw, setVw] = useState({ w: 1280, h: 800 });
  const [readyKey, setReadyKey] = useState('');
  const nextRef = useRef<HTMLButtonElement>(null);
  const pick = (t: L3) => tr(t[0], t[1], t[2]);

  const current = steps[index];
  const targetSel = current?.target;
  const stepPath = current?.step.path;
  const stepKey = `${index}:${targetSel ?? ''}`;

  // Steps on another page: go there first.
  useEffect(() => { if (stepPath && stepPath !== pathname) router.push(stepPath); }, [stepPath, pathname, router]);

  // Track the highlighted element's position (scroll, resize, layout shifts, and the page loading after a navigation).
  useLayoutEffect(() => {
    let raf = 0;
    let scrolled = false;
    let settleUntil = 0;
    const t0 = performance.now();
    const measure = () => {
      setVw({ w: window.innerWidth, h: window.innerHeight });
      const r = targetSel ? visibleRect(targetSel) : null;
      setRect(r ? new DOMRect(r.x, r.y, r.width, r.height) : null);
      const now = performance.now();
      if (r && !scrolled) {
        scrolled = true;
        settleUntil = now + 900; // settles after the smooth scroll
        document.querySelector(targetSel!)?.scrollIntoView({ block: window.innerWidth < 640 ? 'start' : 'center', behavior: 'smooth' });
      }
      if (r || !targetSel || now - t0 > 2500) setReadyKey(stepKey);
      return { found: !!r, now };
    };
    const tick = () => {
      const { found, now } = measure();
      if (found ? now < settleUntil : !!targetSel && now - t0 < 2500) raf = requestAnimationFrame(tick);
    };
    tick();
    const onChange = () => { cancelAnimationFrame(raf); measure(); };
    window.addEventListener('resize', onChange);
    window.addEventListener('scroll', onChange, true);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onChange); window.removeEventListener('scroll', onChange, true); };
  }, [stepKey, targetSel]);

  const ready = readyKey === stepKey;
  useEffect(() => { if (ready) nextRef.current?.focus(); }, [ready, index]);

  const go = useCallback((delta: number) => {
    setIndex(i => {
      const n = i + delta;
      if (n < 0) return 0;
      if (n >= steps.length) return i;
      return n;
    });
  }, [steps.length, setIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
      else if (e.key === 'ArrowRight') { if (index < steps.length - 1) go(1); }
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, steps.length, go, finish]);

  if (!current) return null;
  // Waiting for the next page / element: keep the page dimmed, show no card yet.
  if (!ready) return <div className="tour-root" aria-hidden="true"><div className="tour-dim" /></div>;

  const { step, fb } = current;
  const title = fb && step.fallback ? step.fallback.title : step.title;
  const body = fb && step.fallback ? step.fallback.body : step.body;
  const last = index === steps.length - 1;
  const first = index === 0;
  const centered = !targetSel || !rect;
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
            ? <Link href={final.href} className="tour-btn primary" onClick={finish}>{final.label}<ArrowRight /></Link>
            : <button ref={nextRef} type="button" className="tour-btn primary" onClick={() => go(1)}>{first ? tr('Start the tour', 'Comenzar el recorrido', 'Rundgang starten') : tr('Next', 'Siguiente', 'Weiter')}<ArrowRight /></button>}
        </div>
        {last && <button type="button" className="tour-finish" onClick={finish}>{tr('Just close', 'Solo cerrar', 'Nur schließen')}</button>}
      </div>
    </div>
  );
}

/** Mounted in the member shell. Starts itself for new members on /member, or when "Tour" is pressed. */
export function MemberTour() {
  const { tr, user, profile, coursesLoaded, courses, completed } = useElevation();
  const isNew = !!user && Date.parse(user.created_at) >= TOUR_LAUNCH;
  const { open, steps, index, setIndex, finish } = useTour({
    steps: STEPS, metaKey: 'tour_done', storageKey: 'elevation-tour-done', startEvent: START_EVENT, replayFlag: REPLAY_FLAG,
    home: '/member', ready: coursesLoaded, eligible: isNew,
  });
  if (!open || !steps.length) return null;
  const firstCourse = courses.find(c => c.status !== 'draft' && c.lessons.length > 0);
  return <TourRunner steps={steps} index={index} setIndex={setIndex} finish={finish} firstName={profile.fullName.trim().split(/\s+/)[0]}
    final={{ href: firstCourse ? `/member/lesson/${firstCourse.id}` : '/member/studies', label: completed.length ? tr('Continue studying', 'Continuar estudiando', 'Weiterlernen') : tr('Start my first lesson', 'Empezar mi primera lección', 'Meine erste Lektion starten') }} />;
}

/**
 * Mounted in the admin shell. Starts on the next visit to the admin overview for every administrator
 * (existing ones included) until they finish or skip it, then only when "Tour" is pressed.
 */
export function AdminTour() {
  const { tr, role, profile, coursesLoaded } = useElevation();
  const { open, steps, index, setIndex, finish } = useTour({
    steps: ADMIN_STEPS, metaKey: 'admin_tour_done', storageKey: 'elevation-admin-tour-done', startEvent: ADMIN_START_EVENT,
    home: '/admin', ready: coursesLoaded, eligible: role === 'admin',
  });
  if (!open || !steps.length) return null;
  return <TourRunner steps={steps} index={index} setIndex={setIndex} finish={finish} firstName={profile.fullName.trim().split(/\s+/)[0]}
    final={{ href: '/admin/studies', label: tr('Go to Study library', 'Ir a la biblioteca', 'Zur Studienbibliothek') }} />;
}

/** "Tour" button for the top bar: replays the walkthrough (the admin tour navigates between pages by itself). */
export function TakeTourButton({ admin = false }: { admin?: boolean }) {
  const { tr } = useElevation();
  const path = usePathname();
  const router = useRouter();
  return (
    <button type="button" className="tour-launch" onClick={() => {
      if (admin) window.dispatchEvent(new Event(ADMIN_START_EVENT));
      else if (path === '/member') window.dispatchEvent(new Event(START_EVENT));
      else { sessionStorage.setItem(REPLAY_FLAG, '1'); router.push('/member'); }
    }}>
      <Compass /><span>{tr('Tour', 'Recorrido', 'Rundgang')}</span>
    </button>
  );
}
