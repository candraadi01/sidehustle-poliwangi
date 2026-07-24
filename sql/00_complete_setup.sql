-- SideHustle Poliwangi — Complete Supabase setup
-- Safe to run from Supabase SQL Editor. The script is designed to be idempotent.

create extension if not exists pgcrypto;

grant usage on schema public to anon, authenticated;

-- =========================================================
-- 1. PROFILES
-- =========================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default '',
  role text not null default 'student',
  verification_status text not null default 'unverified',
  nim text,
  program_study text,
  cohort text,
  bio text,
  whatsapp text,
  instagram text,
  avatar_url text,
  avatar_public_id text,
  verification_document_url text,
  verification_document_public_id text,
  rejection_reason text,
  submitted_at timestamptz,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists full_name text not null default '';
alter table public.profiles add column if not exists role text not null default 'student';
alter table public.profiles add column if not exists verification_status text not null default 'unverified';
alter table public.profiles add column if not exists nim text;
alter table public.profiles add column if not exists program_study text;
alter table public.profiles add column if not exists cohort text;
alter table public.profiles add column if not exists bio text;
alter table public.profiles add column if not exists whatsapp text;
alter table public.profiles add column if not exists instagram text;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists avatar_public_id text;
alter table public.profiles add column if not exists verification_document_url text;
alter table public.profiles add column if not exists verification_document_public_id text;
alter table public.profiles add column if not exists rejection_reason text;
alter table public.profiles add column if not exists submitted_at timestamptz;
alter table public.profiles add column if not exists verified_at timestamptz;
alter table public.profiles add column if not exists created_at timestamptz not null default now();
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_role_check') then
    alter table public.profiles
      add constraint profiles_role_check check (role in ('student', 'admin'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_verification_status_check') then
    alter table public.profiles
      add constraint profiles_verification_status_check
      check (verification_status in ('unverified', 'pending', 'verified', 'rejected', 'suspended'));
  end if;
end $$;

create unique index if not exists profiles_nim_unique
  on public.profiles(nim)
  where nim is not null and btrim(nim) <> '';

create index if not exists profiles_role_idx on public.profiles(role);
create index if not exists profiles_verification_status_idx on public.profiles(verification_status);

-- =========================================================
-- 2. PRODUCTS / LISTINGS
-- =========================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text not null,
  price numeric not null check (price >= 0),
  category text not null,
  stock integer not null default 0 check (stock >= 0),
  image_url text not null,
  image_public_id text,
  gallery jsonb not null default '[]'::jsonb,
  contact_whatsapp text,
  contact_instagram text,
  price_type text not null default 'starting_from',
  availability_status text not null default 'available',
  availability_note text,
  location text,
  listing_status text not null default 'draft',
  moderation_status text not null default 'approved',
  moderation_reason text,
  moderated_at timestamptz,
  moderated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products add column if not exists gallery jsonb not null default '[]'::jsonb;
alter table public.products add column if not exists contact_whatsapp text;
alter table public.products add column if not exists contact_instagram text;
alter table public.products add column if not exists price_type text not null default 'starting_from';
alter table public.products add column if not exists availability_status text not null default 'available';
alter table public.products add column if not exists availability_note text;
alter table public.products add column if not exists location text;
alter table public.products add column if not exists listing_status text not null default 'draft';
alter table public.products add column if not exists moderation_status text not null default 'approved';
alter table public.products add column if not exists moderation_reason text;
alter table public.products add column if not exists moderated_at timestamptz;
alter table public.products add column if not exists moderated_by uuid references auth.users(id) on delete set null;
alter table public.products add column if not exists created_at timestamptz not null default now();
alter table public.products add column if not exists updated_at timestamptz not null default now();

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'products_price_type_check') then
    alter table public.products add constraint products_price_type_check
      check (price_type in ('fixed', 'starting_from', 'per_package', 'per_hour', 'per_item', 'contact', 'free'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_availability_status_check') then
    alter table public.products add constraint products_availability_status_check
      check (availability_status in ('available', 'limited', 'unavailable'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_listing_status_check') then
    alter table public.products add constraint products_listing_status_check
      check (listing_status in ('draft', 'published', 'inactive', 'rejected'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_moderation_status_check') then
    alter table public.products add constraint products_moderation_status_check
      check (moderation_status in ('approved', 'blocked'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_category_check') then
    alter table public.products add constraint products_category_check
      check (category in (
        'Makanan dan Minuman',
        'Desain dan Kreatif',
        'Fotografi dan Video',
        'Jasa Akademik',
        'Teknologi',
        'Fashion dan Kerajinan',
        'Produk Digital',
        'Lainnya'
      ));
  end if;
end $$;

create index if not exists products_user_id_idx on public.products(user_id);
create index if not exists products_category_idx on public.products(category);
create index if not exists products_listing_status_idx on public.products(listing_status);
create index if not exists products_moderation_status_idx on public.products(moderation_status);
create index if not exists products_created_at_idx on public.products(created_at desc);

-- =========================================================
-- 3. AUTOMATIC PROFILE CREATION AND TIMESTAMPS
-- =========================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.set_product_availability()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.availability_status = case
    when coalesce(new.stock, 0) <= 0 then 'unavailable'
    when new.stock <= 3 then 'limited'
    else 'available'
  end;
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1), 'Mahasiswa')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists products_set_availability on public.products;
create trigger products_set_availability
before insert or update of stock on public.products
for each row execute function public.set_product_availability();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Protect Cloudinary references even when an authenticated user calls the
-- Supabase Data API directly instead of using the application route handlers.
create or replace function public.enforce_profile_media_ownership()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_prefix text := 'sidehustle-poliwangi/profiles/' || new.id::text || '/';
begin
  if new.avatar_url is distinct from old.avatar_url
     or new.avatar_public_id is distinct from old.avatar_public_id then
    if new.avatar_url is null and new.avatar_public_id is null then
      return new;
    end if;

    if new.avatar_url is null
       or new.avatar_public_id is null
       or new.avatar_url not like 'https://res.cloudinary.com/%'
       or new.avatar_public_id not like v_prefix || '%' then
      raise exception 'Referensi foto profil tidak valid untuk akun ini';
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.enforce_product_media_ownership()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_prefix text := 'sidehustle-poliwangi/listings/' || new.user_id::text || '/';
  v_item jsonb;
  v_public_id text;
  v_url text;
  v_is_legacy boolean;
begin
  if new.image_url not like 'https://res.cloudinary.com/%' then
    raise exception 'URL gambar utama harus berasal dari Cloudinary';
  end if;

  if new.image_public_id is not null then
    if tg_op = 'UPDATE' then
      v_is_legacy := new.image_public_id = old.image_public_id;
    else
      v_is_legacy := false;
    end if;

    if not v_is_legacy and new.image_public_id not like (v_prefix || '%') then
      raise exception 'Public ID gambar utama tidak sesuai dengan pemilik listing';
    end if;
  end if;

  if jsonb_typeof(coalesce(new.gallery, '[]'::jsonb)) <> 'array' then
    raise exception 'Galeri harus berupa array JSON';
  end if;

  for v_item in
    select value from jsonb_array_elements(coalesce(new.gallery, '[]'::jsonb))
  loop
    v_url := v_item ->> 'url';
    v_public_id := v_item ->> 'public_id';

    if v_url is null
       or v_public_id is null
       or v_url not like 'https://res.cloudinary.com/%' then
      raise exception 'Data foto galeri tidak valid';
    end if;

    if tg_op = 'UPDATE' then
      v_is_legacy := exists (
        select 1
        from jsonb_array_elements(coalesce(old.gallery, '[]'::jsonb)) as old_item
        where old_item ->> 'public_id' = v_public_id
      );
    else
      v_is_legacy := false;
    end if;

    if not v_is_legacy and v_public_id not like (v_prefix || '%') then
      raise exception 'Public ID foto galeri tidak sesuai dengan pemilik listing';
    end if;
  end loop;

  return new;
end;
$$;

drop trigger if exists profiles_enforce_media_ownership on public.profiles;
create trigger profiles_enforce_media_ownership
before update of avatar_url, avatar_public_id on public.profiles
for each row execute function public.enforce_profile_media_ownership();

drop trigger if exists products_enforce_media_ownership on public.products;
create trigger products_enforce_media_ownership
before insert or update of image_url, image_public_id, gallery, user_id on public.products
for each row execute function public.enforce_product_media_ownership();

insert into public.profiles (id, email, full_name)
select
  id,
  email,
  coalesce(nullif(raw_user_meta_data ->> 'full_name', ''), split_part(email, '@', 1), 'Mahasiswa')
from auth.users
on conflict (id) do update set email = excluded.email;

-- Normalize data created by older revisions.
update public.products
set availability_status = case
  when stock <= 0 then 'unavailable'
  when stock <= 3 then 'limited'
  else 'available'
end;

update public.products
set
  moderation_status = 'blocked',
  moderation_reason = coalesce(moderation_reason, 'Dinonaktifkan oleh admin'),
  moderated_at = coalesce(moderated_at, updated_at, now())
where listing_status = 'inactive' and moderation_status = 'approved';

update public.products as product
set listing_status = 'draft'
where product.listing_status = 'published'
  and not exists (
    select 1 from public.profiles as profile
    where profile.id = product.user_id
      and profile.verification_status = 'verified'
  );

-- =========================================================
-- 4. ADMIN AND VERIFICATION FUNCTIONS
-- =========================================================
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.submit_verification(
  p_document_url text,
  p_document_public_id text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Pengguna belum login';
  end if;

  if p_document_url is null or length(btrim(p_document_url)) = 0 then
    raise exception 'Dokumen verifikasi wajib diunggah';
  end if;

  if p_document_url not like 'https://res.cloudinary.com/%'
     or p_document_public_id is null
     or p_document_public_id not like (
       'sidehustle-poliwangi/verifications/' || auth.uid()::text || '/%'
     ) then
    raise exception 'Referensi dokumen verifikasi tidak valid untuk akun ini';
  end if;

  update public.profiles
  set
    verification_document_url = p_document_url,
    verification_document_public_id = p_document_public_id,
    verification_status = 'pending',
    rejection_reason = null,
    submitted_at = now(),
    verified_at = null
  where id = auth.uid()
    and role = 'student'
    and verification_status in ('unverified', 'rejected')
    and length(btrim(coalesce(full_name, ''))) >= 3
    and length(btrim(coalesce(nim, ''))) >= 5
    and length(btrim(coalesce(program_study, ''))) > 0
    and length(btrim(coalesce(cohort, ''))) = 4
    and length(btrim(coalesce(bio, ''))) >= 10;

  if not found then
    raise exception 'Lengkapi profil atau periksa status pengajuan sebelum mengirim verifikasi';
  end if;
end;
$$;

create or replace function public.admin_review_verification(
  p_user_id uuid,
  p_decision text,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Akses admin diperlukan';
  end if;

  if p_decision not in ('approved', 'rejected') then
    raise exception 'Keputusan verifikasi tidak valid';
  end if;

  if p_decision = 'approved' then
    update public.profiles
    set
      verification_status = 'verified',
      verified_at = now(),
      rejection_reason = null
    where id = p_user_id
      and role = 'student'
      and verification_status = 'pending';
  else
    if p_reason is null or length(btrim(p_reason)) < 5 then
      raise exception 'Alasan penolakan minimal 5 karakter';
    end if;

    update public.profiles
    set
      verification_status = 'rejected',
      verified_at = null,
      rejection_reason = btrim(p_reason)
    where id = p_user_id
      and role = 'student'
      and verification_status = 'pending';
  end if;

  if not found then
    raise exception 'Pengajuan tidak ditemukan atau sudah diproses';
  end if;
end;
$$;

create or replace function public.admin_set_listing_moderation(
  p_product_id uuid,
  p_action text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Akses admin diperlukan';
  end if;

  if p_action not in ('block', 'restore') then
    raise exception 'Aksi moderasi tidak valid';
  end if;

  select user_id into v_owner_id
  from public.products
  where id = p_product_id;

  if v_owner_id is null then
    raise exception 'Listing tidak ditemukan';
  end if;

  if p_action = 'block' then
    update public.products
    set
      moderation_status = 'blocked',
      moderation_reason = 'Dinonaktifkan oleh admin',
      moderated_at = now(),
      moderated_by = auth.uid(),
      listing_status = 'inactive'
    where id = p_product_id;
  else
    if not exists (
      select 1 from public.profiles
      where id = v_owner_id and verification_status = 'verified'
    ) then
      raise exception 'Pemilik listing belum terverifikasi';
    end if;

    update public.products
    set
      moderation_status = 'approved',
      moderation_reason = null,
      moderated_at = null,
      moderated_by = null,
      listing_status = 'published'
    where id = p_product_id;
  end if;
end;
$$;

create or replace function public.admin_delete_listing(p_product_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_assets jsonb;
begin
  if not public.is_admin() then
    raise exception 'Akses admin diperlukan';
  end if;

  select jsonb_build_object(
    'image_public_id', image_public_id,
    'gallery', coalesce(gallery, '[]'::jsonb)
  ) into v_assets
  from public.products
  where id = p_product_id;

  if v_assets is null then
    raise exception 'Listing tidak ditemukan';
  end if;

  delete from public.products where id = p_product_id;
  return v_assets;
end;
$$;

drop function if exists public.admin_set_listing_status(uuid, text);

revoke all on function public.is_admin() from public;
revoke all on function public.submit_verification(text, text) from public;
revoke all on function public.admin_review_verification(uuid, text, text) from public;
revoke all on function public.admin_set_listing_moderation(uuid, text) from public;
revoke all on function public.admin_delete_listing(uuid) from public;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.submit_verification(text, text) to authenticated;
grant execute on function public.admin_review_verification(uuid, text, text) to authenticated;
grant execute on function public.admin_set_listing_moderation(uuid, text) to authenticated;
grant execute on function public.admin_delete_listing(uuid) to authenticated;

-- =========================================================
-- 5. ROW LEVEL SECURITY AND PRIVILEGES
-- =========================================================
alter table public.profiles enable row level security;
alter table public.products enable row level security;

-- Remove policies from all previous revisions.
drop policy if exists "Users can read own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Admins can read all profiles" on public.profiles;

drop policy if exists "Public can read products" on public.products;
drop policy if exists "Public can read published products" on public.products;
drop policy if exists "Users can read own products" on public.products;
drop policy if exists "Users can insert own products" on public.products;
drop policy if exists "Users can update own products" on public.products;
drop policy if exists "Users can delete own products" on public.products;
drop policy if exists "Admins can read all products" on public.products;

create policy "Users can read own profile"
on public.profiles for select to authenticated
using (auth.uid() = id);

create policy "Users can update own profile"
on public.profiles for update to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Admins can read all profiles"
on public.profiles for select to authenticated
using (public.is_admin());

create policy "Public can read published products"
on public.products for select to anon, authenticated
using (
  listing_status = 'published'
  and moderation_status = 'approved'
  and exists (
    select 1 from public.profiles
    where id = user_id and verification_status = 'verified'
  )
);

create policy "Users can read own products"
on public.products for select to authenticated
using (auth.uid() = user_id);

create policy "Admins can read all products"
on public.products for select to authenticated
using (public.is_admin());

create policy "Users can insert own products"
on public.products for insert to authenticated
with check (
  auth.uid() = user_id
  and moderation_status = 'approved'
  and moderated_by is null
  and moderated_at is null
  and moderation_reason is null
  and (
    listing_status <> 'published'
    or exists (
      select 1 from public.profiles
      where id = auth.uid() and verification_status = 'verified'
    )
  )
);

create policy "Users can update own products"
on public.products for update to authenticated
using (auth.uid() = user_id and moderation_status = 'approved')
with check (
  auth.uid() = user_id
  and moderation_status = 'approved'
  and moderated_by is null
  and moderated_at is null
  and moderation_reason is null
  and (
    listing_status <> 'published'
    or exists (
      select 1 from public.profiles
      where id = auth.uid() and verification_status = 'verified'
    )
  )
);

create policy "Users can delete own products"
on public.products for delete to authenticated
using (auth.uid() = user_id and moderation_status = 'approved');

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (
  full_name,
  nim,
  program_study,
  cohort,
  bio,
  whatsapp,
  instagram,
  avatar_url,
  avatar_public_id,
  updated_at
) on public.profiles to authenticated;

revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert (
  user_id,
  name,
  description,
  price,
  category,
  stock,
  image_url,
  image_public_id,
  gallery,
  contact_whatsapp,
  contact_instagram,
  price_type,
  availability_status,
  availability_note,
  location,
  listing_status,
  updated_at
) on public.products to authenticated;
grant update (
  name,
  description,
  price,
  category,
  stock,
  image_url,
  image_public_id,
  gallery,
  contact_whatsapp,
  contact_instagram,
  price_type,
  availability_status,
  availability_note,
  location,
  listing_status,
  updated_at
) on public.products to authenticated;
grant delete on public.products to authenticated;

-- =========================================================
-- 6. SAFE PUBLIC PROFILE VIEW
-- =========================================================
drop view if exists public.public_profiles;
create view public.public_profiles
with (security_barrier = true)
as
select
  id,
  full_name,
  program_study,
  cohort,
  bio,
  whatsapp,
  instagram,
  avatar_url,
  verification_status
from public.profiles
where role = 'student' and verification_status = 'verified';

revoke all on public.public_profiles from public;
grant select on public.public_profiles to anon, authenticated;
