# Elevation Bible Study

A multilingual site with a public ministry website, member learning room, and admin studio. Built with React, Vinext, Tailwind, Shadcn primitives, and Lucide icons.

## Experiences

- `/`: Public site, study approach, membership options (everything is free), language selection, and teacher biography.
- `/studies`: Searchable course library with category filters. Studies marked "In preparation" are only listed for signed-in members and administrators.
- `/robots.txt`, `/sitemap.xml`: Generated from `app/robots.ts` and `app/sitemap.ts`. The picture shown when a link is shared is `app/opengraph-image.jpg`.
- `/contact`: Multilingual contact form. Messages are saved to `contact_messages` and emailed through the `send-contact-message` Supabase edge function (Resend, from Elevation Bible Study); the sender gets a confirmation email.
- `/signup`, `/login`: Members create their own account (language, name, email, password) and sign in. Choosing a language is required and switches the site to it. New accounts confirm their email first; the link lands on `/auth/confirm`, and the confirmation email can be re-sent from the sign-up and sign-in screens. "Forgot password?" on `/login` swaps the panel to a reset form and emails a link to `/reset-password`, where the member sets a new password and is signed out to log in again. The confirmation and reset emails are branded and sent by the `send-auth-email` edge function through Resend; setup notes are in `supabase/email-templates/`.
- `/member`: Member overview with real progress, notes and a weekly rhythm built from completed sessions.
- `/member/studies`: All courses. The sidebar **Courses** menu drops down to each course; picking one opens its lessons.
- `/member/lesson/[course]`: Curriculum, inline video player, lesson completion, notes, and audio downloads.
- `/member/notes`: Session notes and personal reflections.
- `/member/settings`: Name, profile photo, preferred language and password.
- `/admin`: Live totals, session activity and member languages.
- `/admin/studies`, `/admin/sessions`: Create studies, add sessions, and upload or link videos, graphics, descriptions and audio in English, Spanish and German (members get the English media, with a note, until their language is added). A session is only created when it is saved. Deleting a session or study also deletes its files and members' notes and progress on it (the `delete_session` and `delete_study` database functions).
- `/admin/members`: Every account that has signed up (name, email, join date, language, role, progress, last activity), search and filters, CSV export, and a switch to make someone an administrator.
- `/admin/languages`: English, Spanish, and German study-title review (saved to the database).
- `/admin/settings`: The administrator's own profile plus a summary of how member access works.

## Data and launch boundary

All data lives in Supabase (project in `.env.local.example`): `courses`, `session_media`, `profiles`, `member_progress`, `member_notes`, and the `session-media` and `avatars` storage buckets. Row Level Security keeps members to their own notes, progress and profile (they cannot change their own role) and lets administrators read all profiles and progress. There is no sample data bundled with the site. Session titles, media addresses and the files in `session-media` are readable by signed-in accounts only: the bucket is private and `lib/supabase/media.ts` exchanges each saved address for a temporary link. Visitors' language is a device preference in localStorage; signing in switches the site to the language saved on the member's account, which they choose at sign-up and can change in the sidebar, top bar or Settings. There is no payment collection; contact messages are emailed to the ministry inbox and stored in `contact_messages` (see `supabase/functions/send-contact-message`).

## Content and imagery

Ministry content and the curriculum themes are based on the user-provided reference at https://elevation-wide-view.lovable.app/. Course and session content is managed by administrators in the admin studio. The original uploaded Elevation logo is preserved, displayed at a larger size with stronger contrast and a light sidebar panel. Members upload their own profile photos from Settings. Rev. William Fussell’s uploaded photograph appears in the homepage teacher section and the lesson sidebar. Two original generated editorial images (`summit.webp` and `scripture.webp`) depict an alpine summit and an open Bible; they are used as atmosphere, not documentary photographs of the teacher.

## Commands

Install and run locally with `npm install` and `npm run dev`. The GitHub version uses a standard Next.js build for Netlify; `netlify.toml` supplies the build command and publish directory.
