-- MMART STUDIO catalog schema (run once in the Supabase SQL editor)

create table if not exists public.mmart_images (
  id text primary key,
  file text not null,
  category text not null,
  caption text not null default '',
  caption_hy text not null default '',
  date text not null default '',
  likes integer not null default 0,
  w integer not null default 0,
  h integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.mmart_images enable row level security;

-- Anyone can read the catalog; writes go through the service role key only.
create policy "Public read" on public.mmart_images for select using (true);

grant select on public.mmart_images to anon, authenticated;

create index if not exists mmart_images_category_idx
  on public.mmart_images (category);
