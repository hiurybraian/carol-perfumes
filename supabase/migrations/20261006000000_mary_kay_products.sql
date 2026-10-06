-- Run after 20261005000000_store.sql. The earlier perfumes table is retained
-- for historical compatibility; the Carolaine Viana storefront uses products.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text not null default 'Mary Kay',
  category text not null,
  size_label text not null default '',
  price numeric(10,2) not null check (price >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  description text not null default '',
  image_url text not null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "read published products or admin" on public.products;
create policy "read published products or admin" on public.products for select to anon, authenticated
  using (published or (select public.is_admin()));
drop policy if exists "admin insert product" on public.products;
create policy "admin insert product" on public.products for insert to authenticated
  with check ((select public.is_admin()));
drop policy if exists "admin update product" on public.products;
create policy "admin update product" on public.products for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "admin delete product" on public.products;
create policy "admin delete product" on public.products for delete to authenticated
  using ((select public.is_admin()));

create or replace function public.touch_product_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists touch_product_updated_at on public.products;
create trigger touch_product_updated_at before update on public.products
for each row execute function public.touch_product_updated_at();

grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;

-- After the verified Carolaine Auth user exists, grant her access separately:
-- insert into public.user_roles (user_id, role)
-- select id, 'admin' from auth.users where email = '<verified Carolaine email>'
-- on conflict do nothing;
