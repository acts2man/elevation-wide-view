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
export type Course = { id: string; title: Localized; subtitle: Localized; description: Localized; count: number; theme: string; category: string; status: 'preview' | 'draft'; lessons: Localized[]; videos?: string[]; images?: string[]; descriptions?: Localized[]; audio?: string[]; audioNames?: string[] };
/** Hosted video link for a session (index-aligned with lessons). Accepts a direct file URL (mp4/webm/m3u8), a YouTube link, or a Vimeo link. */
export const lessonVideo = (course: Course, index: number) => (course.videos?.[index] ?? '').trim();
/** Custom graphic shown behind the player for a session (index-aligned with lessons). A URL or an uploaded data URL. */
export const lessonImage = (course: Course, index: number) => (course.images?.[index] ?? '').trim();
/** Session-specific description shown under the player, in the given language. */
export const lessonDescription = (course: Course, index: number, lang: Language) => { const d = course.descriptions?.[index]; return d ? pick(d, lang).trim() : ''; };
/** Downloadable audio for a session (index-aligned with lessons). A URL or an uploaded data URL. */
export const lessonAudio = (course: Course, index: number) => (course.audio?.[index] ?? '').trim();
/** Display filename for the uploaded audio, if any. */
export const lessonAudioName = (course: Course, index: number) => (course.audioNames?.[index] ?? '').trim();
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
