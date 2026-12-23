'use client';
import { useEffect, useState } from 'react';
import { supabaseBrowser } from './client';
import { SUPABASE_URL } from './config';

const BUCKET = 'session-media';
const STORED_PREFIX = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`;
const LIFETIME = 6 * 60 * 60; // seconds
const RENEW_BEFORE = 60 * 60 * 1000; // hand out a cached link only if it still has an hour left

/**
 * The storage path behind a saved session file, or null for anything else (YouTube, Vimeo, Gumlet, data URLs).
 * session_media keeps the address in its original "public" form as an identifier. The bucket is private, so that
 * address does not open by itself: signed-in members exchange it for a temporary link.
 */
export function storedMediaPath(url: string): string | null {
  if (!url.startsWith(STORED_PREFIX)) return null;
  return decodeURIComponent(url.slice(STORED_PREFIX.length).split('?')[0]);
}

const links = new Map<string, { url: string; expires: number }>();

async function temporaryLink(path: string, fresh: boolean): Promise<string> {
  const cached = links.get(path);
  if (!fresh && cached && cached.expires - Date.now() > RENEW_BEFORE) return cached.url;
  const { data, error } = await supabaseBrowser().storage.from(BUCKET).createSignedUrl(path, LIFETIME);
  if (error) throw error;
  links.set(path, { url: data.signedUrl, expires: Date.now() + LIFETIME * 1000 });
  return data.signedUrl;
}

/** A temporary link that saves the file under `name` instead of opening it. */
export async function downloadLink(url: string, name: string): Promise<string> {
  const path = storedMediaPath(url);
  if (!path) return url;
  const { data, error } = await supabaseBrowser().storage.from(BUCKET).createSignedUrl(path, LIFETIME, { download: name });
  if (error) throw error;
  return data.signedUrl;
}

/**
 * Turns a saved media address into one the browser can load. `src` is empty until the link is ready, and does not
 * change afterwards, so a playing video is never restarted. Raise `attempt` to ask for a fresh link.
 */
export function useMediaUrl(url: string, attempt = 0): { src: string; failed: boolean } {
  const key = `${attempt}:${url}`;
  const [result, setResult] = useState({ key: '', src: '', failed: false });
  const path = storedMediaPath(url);
  useEffect(() => {
    if (!path) return;
    let alive = true;
    temporaryLink(path, attempt > 0).then(
      src => { if (alive) setResult({ key, src, failed: false }); },
      err => { console.error(err); if (alive) setResult({ key, src: '', failed: true }); },
    );
    return () => { alive = false; };
  }, [path, attempt, key]);
  if (!path) return { src: url, failed: false };
  return result.key === key ? result : { src: '', failed: false };
}
