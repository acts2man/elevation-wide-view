'use client';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { Toaster } from '@/components/ui/sonner';
import { LabelsContext } from '@/components/ui/labels';
import { usePathname, useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';
import { RECOVERY_FLAG } from '@/lib/supabase/auth-urls';
import { storedMediaPath } from '@/lib/supabase/media';
import { uploadWithProgress } from '@/lib/supabase/upload';
import { toast } from 'sonner';
import { FriendlyError, initialCourses, DEFAULT_CATEGORIES, LANGUAGES, pick, type Category, type Course, type Language, type Localized, type Profile } from './data';

type Note = { id: string; course: string; lesson: number; text: string };
type ProfilePatch = { fullName?: string; language?: Language | null };
type Role = 'admin' | 'member' | null;
/** What changed in one language of a session. A chosen file wins over an address; an empty address removes what was there. */
export type SessionPatch = { title?: string; description?: string; videoUrl?: string; videoFile?: File; audioUrl?: string; audioFile?: File; image?: string };
export type SessionPatches = Partial<Record<Language, SessionPatch>>;
type StudyInput = { id?:string; title:string; description:string; category:string; status:Course['status'] };
type State = {
 lang:Language; setLang:(v:Language)=>void; tr:(en:string,es:string,de:string)=>string; tx:(t:Localized)=>string; setNotFound:(v:boolean)=>void;
 courses:Course[]; setCourses:React.Dispatch<React.SetStateAction<Course[]>>;
 saveSession:(courseId:string,index:number|'new',patches:SessionPatches,onProgress?:(label:string,fraction:number,language:Language)=>void)=>Promise<void>; savingSession:boolean;
 deleteSession:(courseId:string,index:number)=>Promise<void>; deleteStudy:(courseId:string)=>Promise<void>; saveStudy:(input:StudyInput)=>Promise<void>;
 categories:Category[]; addCategory:(name:string)=>Promise<string>; deleteCategory:(id:string)=>Promise<void>;
 coursesLoaded:boolean; /** The signed-in member's own progress and notes have arrived (or nobody is signed in). */ memberLoaded:boolean; saveCourseTitle:(courseId:string,language:Language,title:string)=>Promise<void>;
 user:User|null; role:Role; profile:Profile; signOut:()=>Promise<void>;
 updateProfile:(patch:ProfilePatch)=>Promise<void>; uploadAvatar:(file:File)=>Promise<void>; removeAvatar:()=>Promise<void>; changePassword:(password:string)=>Promise<void>;
 completed:string[]; completedAt:Record<string,string>; complete:(key:string)=>void; notes:Note[]; saveNote:(note:Note)=>void;
};
const Context=createContext<State|null>(null);
const PLACEHOLDER_TITLE:Localized=['New session','Nueva sesión','Neue Einheit'];
/** Browser-tab titles by route; every other route uses DEFAULT_PAGE_TITLE. The English ones match each page's metadata. */
const DEFAULT_PAGE_TITLE:Localized=['Elevation Bible Study — The Thousand-Foot View','Elevation Bible Study — La perspectiva desde lo alto','Elevation Bible Study — Der Blick aus der Höhe'];
const PAGE_TITLES:Record<string,Localized>={
 '/contact':['Contact','Contacto','Kontakt'],
 '/auth/confirm':['Confirm your email','Confirma tu correo','Bestätige deine E-Mail'],
 '/reset-password':['Set a new password','Crea una nueva contraseña','Neues Passwort festlegen'],
};
const NOT_FOUND_TITLE:Localized=['Page not found','Página no encontrada','Seite nicht gefunden'];
const EMPTY_PROFILE:Profile={fullName:'',avatarUrl:'',language:null};

type CourseRow = { id:string; title_en:string; title_es?:string|null; title_de?:string|null; subtitle_en?:string|null; subtitle_es?:string|null; subtitle_de?:string|null; description_en?:string|null; description_es?:string|null; description_de?:string|null; theme:string; category:string; status:string; lesson_count:number };

/** Course structure (title/description/lesson count) lives in Supabase so admins can add sessions and studies without a code deploy. */
function applyCourseRows(courses:Course[],rows:CourseRow[]):Course[]{
 const byId=new Map(rows.map(r=>[r.id,r]));
 // A study that is no longer in the database was deleted.
 const merged=courses.flatMap(c=>{
  const r=byId.get(c.id);
  if(!r)return [];
  byId.delete(c.id);
  return [buildCourseFromRow(r,c)];
 });
 for(const r of byId.values())merged.push(buildCourseFromRow(r));
 return merged;
}
function buildCourseFromRow(r:CourseRow,existing?:Course):Course{
 const title:Localized=[r.title_en,r.title_es||r.title_en,r.title_de||r.title_en];
 const subtitle:Localized=[r.subtitle_en||'',r.subtitle_es||r.subtitle_en||'',r.subtitle_de||r.subtitle_en||''];
 const description:Localized=[r.description_en||'',r.description_es||r.description_en||'',r.description_de||r.description_en||''];
 const lessons:Localized[]=Array.from({length:r.lesson_count},(_,i)=>existing?.lessons[i]??[...PLACEHOLDER_TITLE] as Localized);
 return {id:r.id,title,subtitle,description,count:r.lesson_count,theme:r.theme,category:r.category,status:r.status as Course['status'],lessons,videos:existing?.videos,images:existing?.images,audio:existing?.audio,audioNames:existing?.audioNames,descriptions:existing?.descriptions};
}

type MediaColumn = 'video_url'|'image_url'|'audio_url'|'audio_name';
/** Media columns without a suffix hold the English version. */
const mediaColumn=(name:MediaColumn,language:Language)=>language==='en'?name:`${name}_${language}` as const;
type SessionRow = { course_id:string; lesson_index:number; title_en?:string|null; title_es?:string|null; title_de?:string|null; description_en?:string|null; description_es?:string|null; description_de?:string|null } & Partial<Record<MediaColumn|`${MediaColumn}_es`|`${MediaColumn}_de`,string|null>>;

/** Session titles, video links, graphics, descriptions, and audio all live in Supabase, so every open screen (any tab, any device) sees the same data. */
function applySessionRows(courses:Course[],rows:SessionRow[]):Course[]{
 const byCourse=new Map<string,Map<number,SessionRow>>();
 for(const r of rows){
  if(!byCourse.has(r.course_id))byCourse.set(r.course_id,new Map());
  byCourse.get(r.course_id)!.set(r.lesson_index,r);
 }
 return courses.map(c=>{
  const rows=byCourse.get(c.id);
  if(!rows)return c;
  const lessons=c.lessons.map((l,i)=>{
   const r=rows.get(i);if(!r)return l;
   const a=[...l] as Localized;
   // A session that isn't translated yet shows its English title, not the "New session" placeholder.
   if(r.title_en){a[0]=r.title_en;a[1]=r.title_en;a[2]=r.title_en}
   if(r.title_es)a[1]=r.title_es;if(r.title_de)a[2]=r.title_de;
   return a;
  });
  const media=(name:MediaColumn)=>c.lessons.map((_,i)=>LANGUAGES.map(l=>rows.get(i)?.[mediaColumn(name,l)]??'') as Localized);
  const videos=media('video_url'),images=media('image_url'),audio=media('audio_url'),audioNames=media('audio_name');
  const descriptions=c.lessons.map((_,i)=>{
   const r=rows.get(i);
   return [r?.description_en??'',r?.description_es??'',r?.description_de??''] as Localized;
  });
  return {...c,lessons,videos,images,audio,audioNames,descriptions};
 });
}

function dataUrlToBlob(dataUrl:string):{blob:Blob;ext:string}{
 const match=/^data:([^;]+);base64,(.+)$/.exec(dataUrl)!;
 const contentType=match[1];
 const ext=contentType.split('/')[1]?.split('+')[0]||'bin';
 const bytes=atob(match[2]);
 const buffer=new Uint8Array(bytes.length);
 for(let i=0;i<bytes.length;i++)buffer[i]=bytes.charCodeAt(i);
 return {blob:new Blob([buffer],{type:contentType}),ext};
}

export function ElevationProvider({children}:{children:ReactNode}) {
 const supabase=supabaseBrowser();
 const router=useRouter();
 const path=usePathname();
 const [lang,setLanguage]=useState<Language>('en');
 const [courses,setCourses]=useState(initialCourses);
 const [user,setUser]=useState<User|null>(null);
 const [role,setRole]=useState<Role>(null);
 const [profile,setProfile]=useState<Profile>(EMPTY_PROFILE);
 const [coursesLoaded,setCoursesLoaded]=useState(false);
 const [categories,setCategories]=useState<Category[]>(DEFAULT_CATEGORIES);
 const [completed,setCompleted]=useState<string[]>([]);
 const [completedAt,setCompletedAt]=useState<Record<string,string>>({});
 const [notes,setNotes]=useState<Note[]>([]);
 const [savingSession,setSavingSession]=useState(false);

 useEffect(()=>{const saved=localStorage.getItem('elevation-language');if(saved==='en'||saved==='es'||saved==='de')setLanguage(saved)},[]);
 /** The account whose saved language is already showing, so reloading the profile never undoes a choice just made. */
 const languageAppliedFor=useRef<string|null>(null);
 const showLanguage=(v:Language)=>{setLanguage(v);localStorage.setItem('elevation-language',v)};

 // Session titles and media are only returned to signed-in accounts, so they are loaded again after sign-in.
 const [sessionsFor,setSessionsFor]=useState<string|null>(null);
 const loadAll=async()=>{
  const {data:{session}}=await supabase.auth.getSession();
  const [{data:courseRows,error:courseErr},{data:mediaRows,error:mediaErr},{data:categoryRows,error:categoryErr}]=await Promise.all([
   supabase.from('courses').select('*').order('created_at',{ascending:true}),
   supabase.from('session_media').select('*'),
   supabase.from('study_categories').select('*').order('position',{ascending:true}).order('created_at',{ascending:true}),
  ]);
  if(!categoryErr&&categoryRows&&categoryRows.length)setCategories(categoryRows.map(r=>({id:r.id,name:[r.name_en,r.name_es,r.name_de] as Localized,position:r.position})));
  setCourses(cs=>{
   let next=cs;
   if(!courseErr&&courseRows)next=applyCourseRows(next,courseRows as CourseRow[]);
   if(!mediaErr&&mediaRows)next=applySessionRows(next,mediaRows as SessionRow[]);
   return next;
  });
  if(!courseErr)setCoursesLoaded(true);
  setSessionsFor(session?.user.id??null);
 };
 useEffect(()=>{
  loadAll();
  // Coming back to the tab refreshes it too, so a page left open in the background doesn't need to.
  const interval=window.setInterval(()=>{if(document.visibilityState==='visible')loadAll()},120000);
  window.addEventListener('focus',loadAll);
  return ()=>{window.clearInterval(interval);window.removeEventListener('focus',loadAll)};
 },[]);

 const userId=user?.id;
 useEffect(()=>{if(!userId)return;const t=window.setTimeout(loadAll,0);return ()=>window.clearTimeout(t)},[userId]);

 const applyProfileRow=(uid:string,row:{role?:string|null;full_name?:string|null;avatar_url?:string|null;language?:string|null}|null)=>{
  const r:Role=row?.role==='admin'?'admin':'member';
  setRole(r);
  document.cookie=`elevation_role=${r}; path=/; max-age=2592000; samesite=lax`;
  const language=row?.language==='en'||row?.language==='es'||row?.language==='de'?row.language:null;
  setProfile({fullName:row?.full_name??'',avatarUrl:row?.avatar_url??'',language});
  // Members get the site in the language they chose for their account, whatever this device was showing before.
  if(language&&languageAppliedFor.current!==uid){languageAppliedFor.current=uid;showLanguage(language)}
 };
 const [sessionChecked,setSessionChecked]=useState(false);
 const [ownDataFor,setOwnDataFor]=useState<string|null>(null);
 const loadOwnData=async(uid:string)=>{
  const [{data:profileRow},{data:progress},{data:noteRows}]=await Promise.all([
   supabase.from('profiles').select('role,full_name,avatar_url,language').eq('id',uid).single(),
   supabase.from('member_progress').select('course_id,lesson_index,completed_at').eq('member_id',uid),
   supabase.from('member_notes').select('course_id,lesson_index,text').eq('member_id',uid),
  ]);
  applyProfileRow(uid,profileRow);
  if(progress){
   setCompleted(progress.map(p=>`${p.course_id}-${p.lesson_index}`));
   setCompletedAt(Object.fromEntries(progress.map(p=>[`${p.course_id}-${p.lesson_index}`,p.completed_at as string])));
  }
  if(noteRows)setNotes(noteRows.filter(n=>n.text).map(n=>({id:`${n.course_id}-${n.lesson_index}`,course:n.course_id,lesson:n.lesson_index,text:n.text})));
  setOwnDataFor(uid);
 };
 useEffect(()=>{
  supabase.auth.getSession().then(({data})=>{
   const u=data.session?.user??null;setUser(u);setSessionChecked(true);
   if(u)loadOwnData(u.id);
  });
  const {data:sub}=supabase.auth.onAuthStateChange((event,session)=>{
   if(event==='PASSWORD_RECOVERY'){
    // A reset-password email link was opened: Supabase created a short-lived recovery session. Send the
    // person to the set-new-password screen (never the member area), wherever the link landed.
    sessionStorage.setItem(RECOVERY_FLAG,'1');
    if(window.location.pathname!=='/reset-password')router.replace('/reset-password');
   }
   if(event==='SIGNED_OUT')sessionStorage.removeItem(RECOVERY_FLAG);
   const u=session?.user??null;setUser(u);
   if(u)loadOwnData(u.id);
   else{languageAppliedFor.current=null;setOwnDataFor(null);setRole(null);setProfile(EMPTY_PROFILE);setCompleted([]);setCompletedAt({});setNotes([]);document.cookie='elevation_role=; path=/; max-age=0'}
  });
  return ()=>sub.subscription.unsubscribe();
 },[]);

 const [notFound,setNotFound]=useState(false);
 useEffect(()=>{
  document.documentElement.lang=lang;
  const page=notFound?NOT_FOUND_TITLE:PAGE_TITLES[path];
  const title=page?`${pick(page,lang)} | Elevation Bible Study`:pick(DEFAULT_PAGE_TITLE,lang);
  // Next.js writes the page's English title into <head> at its own pace (after this effect on a first load), so put ours back whenever it does.
  const apply=()=>{if(document.title!==title)document.title=title};
  apply();
  const observer=new MutationObserver(apply);
  observer.observe(document.head,{childList:true,subtree:true,characterData:true});
  return ()=>observer.disconnect();
 },[lang,path,notFound]);
 const setLang=(v:Language)=>{
  showLanguage(v);
  if(user)languageAppliedFor.current=user.id;
  // Signed in: also remember it on the account, for the member's other devices.
  if(user&&profile.language!==v)updateProfile({language:v}).catch(err=>console.error(err));
 };
 const tr=(en:string,es:string,de:string)=>pick([en,es,de],lang);

 const complete=(key:string)=>{
  if(!user)return;
  const wasComplete=completed.includes(key);
  setCompleted(old=>wasComplete?old.filter(k=>k!==key):[...old,key]);
  setCompletedAt(old=>{const n={...old};if(wasComplete)delete n[key];else n[key]=new Date().toISOString();return n});
  const [courseId,lessonIndexStr]=key.split(/-(\d+)$/);
  const lessonIndex=Number(lessonIndexStr);
  const request=wasComplete
   ?supabase.from('member_progress').delete().match({member_id:user.id,course_id:courseId,lesson_index:lessonIndex})
   :supabase.from('member_progress').insert({member_id:user.id,course_id:courseId,lesson_index:lessonIndex});
  Promise.resolve(request).then(({error})=>{
   if(!error)return;
   console.error(error);
   setCompleted(old=>wasComplete?[...old,key]:old.filter(k=>k!==key));
   toast.error(tr('Could not save your progress. Please try again.','No se pudo guardar tu progreso. Inténtalo de nuevo.','Dein Fortschritt konnte nicht gespeichert werden. Bitte versuche es erneut.'));
  });
 };
 const saveNote=(note:Note)=>{
  if(!user)return;
  setNotes(old=>[...old.filter(n=>n.id!==note.id),note]);
  Promise.resolve(supabase.from('member_notes').upsert({member_id:user.id,course_id:note.course,lesson_index:note.lesson,text:note.text,updated_at:new Date().toISOString()})).then(({error})=>{
   if(!error)return;
   console.error(error);
   toast.error(tr('Could not save your note. Please try again.','No se pudo guardar tu nota. Inténtalo de nuevo.','Deine Notiz konnte nicht gespeichert werden. Bitte versuche es erneut.'));
  });
 };
 const signOut=async()=>{await supabase.auth.signOut()};

 const updateProfile=async(patch:ProfilePatch)=>{
  if(!user)throw new Error('Not signed in');
  const row:Record<string,unknown>={};
  if(patch.fullName!==undefined)row.full_name=patch.fullName.trim();
  if(patch.language!==undefined)row.language=patch.language;
  const {error}=await supabase.from('profiles').update(row).eq('id',user.id);
  if(error)throw error;
  if(patch.language&&patch.language!==lang)showLanguage(patch.language);
  if(patch.fullName!==undefined)await supabase.auth.updateUser({data:{full_name:patch.fullName.trim()}});
  setProfile(p=>({...p,...(patch.fullName!==undefined?{fullName:patch.fullName.trim()}:{}),...(patch.language!==undefined?{language:patch.language}:{})}));
 };
 const uploadAvatar=async(file:File)=>{
  if(!user)throw new Error('Not signed in');
  if(!file.type.startsWith('image/'))throw new FriendlyError(tr('Please choose an image file.','Elige un archivo de imagen.','Bitte wähle eine Bilddatei.'));
  if(file.size>5*1024*1024)throw new FriendlyError(tr('Please choose an image under 5 MB.','Elige una imagen de menos de 5 MB.','Bitte wähle ein Bild unter 5 MB.'));
  const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
  const path=`${user.id}/avatar-${Date.now()}.${ext}`;
  const {error:uploadError}=await supabase.storage.from('avatars').upload(path,file,{contentType:file.type,cacheControl:'3600'});
  if(uploadError)throw uploadError;
  const url=supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
  const {error}=await supabase.from('profiles').update({avatar_url:url}).eq('id',user.id);
  if(error)throw error;
  setProfile(p=>({...p,avatarUrl:url}));
  // Tidy up earlier photos so the bucket doesn't fill with unused files.
  const {data:old}=await supabase.storage.from('avatars').list(user.id);
  const stale=(old??[]).map(f=>`${user.id}/${f.name}`).filter(n=>n!==path);
  if(stale.length)await supabase.storage.from('avatars').remove(stale);
 };
 const removeAvatar=async()=>{
  if(!user)throw new Error('Not signed in');
  const {error}=await supabase.from('profiles').update({avatar_url:null}).eq('id',user.id);
  if(error)throw error;
  setProfile(p=>({...p,avatarUrl:''}));
  const {data:old}=await supabase.storage.from('avatars').list(user.id);
  const all=(old??[]).map(f=>`${user.id}/${f.name}`);
  if(all.length)await supabase.storage.from('avatars').remove(all);
 };
 const changePassword=async(password:string)=>{
  const {error}=await supabase.auth.updateUser({password});
  if(error?.code==='same_password')throw new FriendlyError(tr('Choose a password you haven’t used before.','Elige una contraseña que no hayas usado antes.','Wähle ein Passwort, das du noch nicht verwendet hast.'));
  if(error?.code==='weak_password')throw new FriendlyError(tr('That password is too easy to guess. Try a longer one.','Esa contraseña es demasiado fácil de adivinar. Prueba una más larga.','Dieses Passwort ist zu leicht zu erraten. Versuche ein längeres.'));
  if(error)throw error;
 };
 const saveCourseTitle=async(courseId:string,language:Language,title:string)=>{
  const col=`title_${language}`;
  const {error}=await supabase.from('courses').update({[col]:title,updated_at:new Date().toISOString()}).eq('id',courseId);
  if(error)throw error;
  const idx=language==='en'?0:language==='es'?1:2;
  setCourses(old=>old.map(c=>{if(c.id!==courseId)return c;const t=[...c.title] as Localized;t[idx]=title;return {...c,title:t}}));
 };

 /** Deletes stored files that no lesson uses any more. The lesson is already gone, so a failure here only leaves a stray file. */
 const removeFiles=async(urls:string[]|null)=>{
  const paths=(urls??[]).map(storedMediaPath).filter((p):p is string=>!!p);
  if(!paths.length)return;
  const {error}=await supabase.storage.from('session-media').remove(paths);
  if(error)console.error(error);
 };
 const deleteSession=async(courseId:string,index:number)=>{
  const course=courses.find(c=>c.id===courseId);
  if(!course)return;
  const {data,error}=await supabase.rpc('delete_session',{p_course_id:courseId,p_lesson_index:index,p_expected_count:course.lessons.length});
  if(error){await loadAll();throw error}
  const without=<T,>(list?:T[])=>list?.filter((_,i)=>i!==index);
  setCourses(old=>old.map(c=>c.id!==courseId?c:{...c,count:c.count-1,lessons:without(c.lessons)!,videos:without(c.videos),images:without(c.images),audio:without(c.audio),audioNames:without(c.audioNames),descriptions:without(c.descriptions)}));
  await Promise.all([removeFiles(data),loadAll(),user?loadOwnData(user.id):undefined]);
 };
 const deleteStudy=async(courseId:string)=>{
  const {data,error}=await supabase.rpc('delete_study',{p_course_id:courseId});
  if(error){await loadAll();throw error}
  setCourses(old=>old.filter(c=>c.id!==courseId));
  await Promise.all([removeFiles(data),loadAll(),user?loadOwnData(user.id):undefined]);
 };

 const addCategory=async(name:string)=>{
  const clean=name.trim().replace(/\s+/g,' ');
  if(!clean)throw new Error('empty');
  const base=clean.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  let id=base||`category-${Date.now()}`;
  if(categories.some(c=>c.id===id))id=`${id}-${Date.now().toString(36)}`;
  if(categories.some(c=>pick(c.name,lang).toLowerCase()===clean.toLowerCase()))throw new Error('duplicate');
  const position=categories.reduce((m,c)=>Math.max(m,c.position),0)+1;
  // The name is saved for all three languages (the current one is what was typed); it can be reworded later.
  const {error}=await supabase.from('study_categories').insert({id,name_en:clean,name_es:clean,name_de:clean,position});
  if(error){await loadAll();throw error}
  await loadAll();
  return id;
 };
 const deleteCategory=async(id:string)=>{
  if(courses.some(c=>c.category===id))throw new Error('in-use');
  if(categories.length<=1)throw new Error('last');
  const {error}=await supabase.from('study_categories').delete().eq('id',id);
  if(error){await loadAll();throw error}
  await loadAll();
 };

 const saveStudy=async(input:StudyInput)=>{
  const existing=input.id?courses.find(c=>c.id===input.id):undefined;
  const now=new Date().toISOString();
  if(existing){
   // Only what was changed: an unchanged field may be showing the English text because it isn't translated yet.
   const row:Record<string,unknown>={category:input.category,status:input.status,updated_at:now};
   if(input.title!==pick(existing.title,lang))row[`title_${lang}`]=input.title;
   if(input.description!==pick(existing.description,lang))row[`description_${lang}`]=input.description;
   const {data,error}=await supabase.from('courses').update(row).eq('id',existing.id).select('id');
   await loadAll();
   if(error)throw error;
   if(!data.length)throw new Error('This study no longer exists');
   return;
  }
  const text=(field:string,value:string)=>({[`${field}_en`]:value,[`${field}_${lang}`]:value});
  const {error}=await supabase.from('courses').insert({id:`study-${Date.now()}`,...text('title',input.title),...text('subtitle',input.description),...text('description',input.description),theme:'foundation',category:input.category,status:input.status,lesson_count:0,updated_at:now});
  await loadAll();
  if(error)throw error;
 };

 const saveSession=async(courseId:string,target:number|'new',patches:SessionPatches,onProgress?:(label:string,fraction:number,language:Language)=>void)=>{
  const index=target==='new'?courses.find(c=>c.id===courseId)?.lessons.length??0:target;
  setSavingSession(true);
  try{
   const row:Record<string,unknown>={course_id:courseId,lesson_index:index,updated_at:new Date().toISOString()};
   for(const language of LANGUAGES){
    const patch=patches[language];
    if(!patch)continue;
    const upload=async(kind:'video'|'audio'|'image',blob:Blob,ext:string)=>{
     const path=`${courseId}/${index}-${kind}-${language}-${Date.now()}.${ext}`;
     await uploadWithProgress('session-media',path,blob,f=>onProgress?.(kind,f,language));
     return supabase.storage.from('session-media').getPublicUrl(path).data.publicUrl;
    };
    const extension=(file:File,fallback:string)=>/\.([a-z0-9]+)$/i.exec(file.name)?.[1]??fallback;
    if(patch.title!==undefined)row[`title_${language}`]=patch.title;
    if(patch.description!==undefined)row[`description_${language}`]=patch.description;
    if(patch.videoFile)row[mediaColumn('video_url',language)]=await upload('video',patch.videoFile,extension(patch.videoFile,'mp4'));
    else if(patch.videoUrl!==undefined)row[mediaColumn('video_url',language)]=patch.videoUrl.trim()||null;
    if(patch.image?.startsWith('data:')){const {blob,ext}=dataUrlToBlob(patch.image);row[mediaColumn('image_url',language)]=await upload('image',blob,ext)}
    else if(patch.image==='')row[mediaColumn('image_url',language)]=null;
    if(patch.audioFile){
     row[mediaColumn('audio_url',language)]=await upload('audio',patch.audioFile,extension(patch.audioFile,'mp3'));
     row[mediaColumn('audio_name',language)]=patch.audioFile.name;
    }else if(patch.audioUrl===''){row[mediaColumn('audio_url',language)]=null;row[mediaColumn('audio_name',language)]=null}
   }
   // Every session needs an English title: it is what the other languages show until they have their own.
   if(target==='new'&&!row.title_en)row.title_en=row.title_es||row.title_de;
   let count=0;
   if(target==='new'){
    // The study may have grown or shrunk during a long upload, so ask for its current end.
    const {data,error}=await supabase.from('courses').select('lesson_count').eq('id',courseId).single();
    if(error)throw error;
    count=data.lesson_count;row.lesson_index=count;
   }
   const {error}=await supabase.from('session_media').upsert(row,{onConflict:'course_id,lesson_index'});
   if(error)throw error;
   if(target==='new'){
    // The session only becomes part of the study here, once everything in it is saved.
    const {data,error:countError}=await supabase.from('courses').update({lesson_count:count+1,updated_at:new Date().toISOString()}).eq('id',courseId).eq('lesson_count',count).select('id');
    if(countError)throw countError;
    if(!data.length)throw new Error('Another session was added at the same time');
   }
   await loadAll();
  }finally{setSavingSession(false)}
 };

 const labels={close:tr('Close','Cerrar','Schließen'),sidebar:tr('Menu','Menú','Menü'),sidebarDescription:tr('Displays the menu.','Muestra el menú.','Zeigt das Menü an.'),toggleSidebar:tr('Show or hide the menu','Mostrar u ocultar el menú','Menü ein- oder ausblenden')};
 return <Context.Provider value={{lang,setLang,tr,tx:(t)=>pick(t,lang),setNotFound,courses,setCourses,saveSession,savingSession,deleteSession,deleteStudy,saveStudy,categories,addCategory,deleteCategory,coursesLoaded:coursesLoaded&&(!userId||sessionsFor===userId),memberLoaded:sessionChecked&&(!userId||ownDataFor===userId),saveCourseTitle,user,role,profile,signOut,updateProfile,uploadAvatar,removeAvatar,changePassword,completed,completedAt,complete,notes,saveNote}}><LabelsContext.Provider value={labels}>{children}</LabelsContext.Provider><Toaster position="bottom-right" richColors containerAriaLabel={tr('Notifications','Notificaciones','Benachrichtigungen')} /></Context.Provider>
}
export function useElevation(){const context=useContext(Context);if(!context)throw new Error('ElevationProvider is required');return context}
