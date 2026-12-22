-- Run this in Supabase SQL Editor after creating a project.
-- 1) Create a Storage bucket named "artworks" and make it PUBLIC (for public portfolio images).
insert into storage.buckets (id, name, public)
values ('artworks', 'artworks', true)
on conflict (id) do nothing;

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table if not exists public.artworks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'ART & DESIGN',
  year text,
  description text,
  image_url text not null,
  storage_path text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
alter table public.artworks enable row level security;

-- An authenticated user can only see their own admin membership row.
-- This is required for the admin checks used by the artwork/storage policies.
create policy "Admins can read own membership"
on public.admins for select to authenticated
using (user_id = auth.uid());

-- Public visitors can only see published artworks.
create policy "Public can read published artworks"
on public.artworks for select
using (published = true or exists (
  select 1 from public.admins where admins.user_id = auth.uid()
));

-- Only the owner account listed in public.admins can create, edit or delete.
create policy "Admins can insert artworks"
on public.artworks for insert to authenticated
with check (exists (select 1 from public.admins where admins.user_id = auth.uid()));

create policy "Admins can update artworks"
on public.artworks for update to authenticated
using (exists (select 1 from public.admins where admins.user_id = auth.uid()))
with check (exists (select 1 from public.admins where admins.user_id = auth.uid()));

create policy "Admins can delete artworks"
on public.artworks for delete to authenticated
using (exists (select 1 from public.admins where admins.user_id = auth.uid()));

-- Public image reads; only the admin can upload, change or remove files.
create policy "Public can view artwork images"
on storage.objects for select
using (bucket_id = 'artworks');

create policy "Admins can upload artwork images"
on storage.objects for insert to authenticated
with check (bucket_id = 'artworks' and exists (
  select 1 from public.admins where admins.user_id = auth.uid()
));

create policy "Admins can update artwork images"
on storage.objects for update to authenticated
using (bucket_id = 'artworks' and exists (
  select 1 from public.admins where admins.user_id = auth.uid()
))
with check (bucket_id = 'artworks' and exists (
  select 1 from public.admins where admins.user_id = auth.uid()
));

create policy "Admins can delete artwork images"
on storage.objects for delete to authenticated
using (bucket_id = 'artworks' and exists (
  select 1 from public.admins where admins.user_id = auth.uid()
));

-- After creating your account in Supabase Authentication > Users,
-- copy its UUID and run this, replacing the placeholder:
-- insert into public.admins (user_id) values ('YOUR-AUTH-USER-UUID');
