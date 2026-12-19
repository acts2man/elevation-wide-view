-- Study categories become data so admins can add and delete them from the study editor.
-- courses.category keeps holding the category id; the foreign key stops a category that is
-- still in use from being deleted (restrict), so no study is ever left without one.
create table if not exists public.study_categories (
  id text primary key,
  name_en text not null,
  name_es text not null,
  name_de text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.study_categories enable row level security;

drop policy if exists "categories public read" on public.study_categories;
create policy "categories public read" on public.study_categories for select using (true);

drop policy if exists "categories admins write" on public.study_categories;
create policy "categories admins write" on public.study_categories for all
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

grant select on public.study_categories to anon, authenticated;
grant insert, update, delete on public.study_categories to authenticated;

insert into public.study_categories (id, name_en, name_es, name_de, position) values
  ('foundations', 'Foundations', 'Fundamentos', 'Grundlagen', 1),
  ('new-testament', 'New Testament', 'Nuevo Testamento', 'Neues Testament', 2),
  ('prophecy', 'Prophecy', 'Profecía', 'Prophetie', 3)
on conflict (id) do nothing;

-- Any study already pointing at an unknown category is moved to Foundations before the key is added.
update public.courses set category = 'foundations'
  where category not in (select id from public.study_categories);

do $$ begin
  alter table public.courses add constraint courses_category_fkey
    foreign key (category) references public.study_categories(id) on delete restrict on update cascade;
exception when duplicate_object then null; end $$;
