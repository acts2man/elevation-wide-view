export type Language = 'en' | 'es' | 'de';
export type Localized = [string, string, string];
export const pick = (text: Localized, lang: Language) => text[lang === 'en' ? 0 : lang === 'es' ? 1 : 2];
/** A study category (admins can add and delete these). `id` is what courses.category stores. */
export type Category = { id: string; name: Localized; position: number };
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'foundations', name: ['Foundations', 'Fundamentos', 'Grundlagen'], position: 1 },
  { id: 'new-testament', name: ['New Testament', 'Nuevo Testamento', 'Neues Testament'], position: 2 },
  { id: 'prophecy', name: ['Prophecy', 'Profecía', 'Prophetie'], position: 3 },
];
export type Course = { id: string; title: Localized; subtitle: Localized; description: Localized; count: number; theme: string; category: string; status: 'preview' | 'draft'; lessons: Localized[]; videos?: Localized[]; images?: Localized[]; descriptions?: Localized[]; audio?: Localized[]; audioNames?: Localized[] };
export const LANGUAGES: Language[] = ['en', 'es', 'de'];
export const LANGUAGE_NAMES: Record<Language, string> = { en: 'English', es: 'Español', de: 'Deutsch' };
/** What was saved for exactly this language: '' if it has not been added. */
export const savedIn = (list: Localized[] | undefined, index: number, lang: Language) => { const v = list?.[index]; return v ? pick(v, lang).trim() : ''; };
/** Session media in the member's language, or the English version until that language is added. */
const inLanguage = (list: Localized[] | undefined, index: number, lang: Language) => savedIn(list, index, lang) || savedIn(list, index, 'en');
/** True when a member is given the English version because their language has not been added yet. */
export const isEnglishFallback = (list: Localized[] | undefined, index: number, lang: Language) => lang !== 'en' && !savedIn(list, index, lang) && !!savedIn(list, index, 'en');
/** Hosted video link for a session (index-aligned with lessons). Accepts a direct file URL (mp4/webm/m3u8), a YouTube link, or a Vimeo link. */
export const lessonVideo = (course: Course, index: number, lang: Language) => inLanguage(course.videos, index, lang);
/** Custom graphic shown behind the player for a session (index-aligned with lessons). A URL or an uploaded data URL. */
export const lessonImage = (course: Course, index: number, lang: Language) => inLanguage(course.images, index, lang);
/** Session-specific description shown under the player, in the given language. */
export const lessonDescription = (course: Course, index: number, lang: Language) => savedIn(course.descriptions, index, lang);
/** Downloadable audio for a session (index-aligned with lessons). A URL or an uploaded data URL. */
export const lessonAudio = (course: Course, index: number, lang: Language) => inLanguage(course.audio, index, lang);
/** Display filename of the audio that lessonAudio returns, if any. */
export const lessonAudioName = (course: Course, index: number, lang: Language) => savedIn(course.audioNames, index, isEnglishFallback(course.audio, index, lang) ? 'en' : lang);
/** Courses come from Supabase (see ElevationProvider); nothing is bundled with the site. */
export const initialCourses: Course[] = [];
/** An error whose message is already written for the person, in their language. Any other error gets a generic message. */
/** Progress keys are `<study id>-<session index>`. Study ids can contain dashes themselves, so only the last number is cut off. */
export const studyOfKey=(key:string)=>key.replace(/-\d+$/,'');
export class FriendlyError extends Error {}
export type Profile = { fullName: string; avatarUrl: string; language: Language | null };
/** Two-letter initials from a display name, falling back to the email. */
export const initialsFor = (name: string | null | undefined, email: string | null | undefined) => {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (email || '').slice(0, 2).toUpperCase() || '··';
};
