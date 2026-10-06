-- Execute in the Supabase/Lovable Cloud SQL editor before enabling the store.
create table if not exists public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'customer')),
  primary key (user_id, role)
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.perfumes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text not null,
  olfactory_family text not null,
  concentration text not null,
  volume_ml integer not null check (volume_ml > 0),
  price numeric(10,2) not null check (price >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  description text not null default '',
  notes_top text not null default '',
  notes_heart text not null default '',
  notes_base text not null default '',
  image_url text not null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (
  select 1 from public.user_roles where user_id = (select auth.uid()) and role = 'admin'
) $$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.user_roles enable row level security;
alter table public.profiles enable row level security;
alter table public.perfumes enable row level security;

drop policy if exists "read own role" on public.user_roles;
create policy "read own role" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "insert own profile" on public.profiles;
create policy "insert own profile" on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "read published or admin" on public.perfumes;
create policy "read published or admin" on public.perfumes for select to anon, authenticated
  using (published or (select public.is_admin()));
drop policy if exists "admin insert perfume" on public.perfumes;
create policy "admin insert perfume" on public.perfumes for insert to authenticated
  with check ((select public.is_admin()));
drop policy if exists "admin update perfume" on public.perfumes;
create policy "admin update perfume" on public.perfumes for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "admin delete perfume" on public.perfumes;
create policy "admin delete perfume" on public.perfumes for delete to authenticated
  using ((select public.is_admin()));

create or replace function public.touch_perfume_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists touch_perfume_updated_at on public.perfumes;
create trigger touch_perfume_updated_at before update on public.perfumes
for each row execute function public.touch_perfume_updated_at();

-- After Carol has a Supabase Auth user, grant her role with her exact email:
-- insert into public.user_roles (user_id, role)
-- select id, 'admin' from auth.users where email = 'carol@example.com'
-- on conflict do nothing;
