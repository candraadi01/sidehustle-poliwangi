-- SideHustle Poliwangi — security hardening for an existing Supabase project
-- Run this once when upgrading the database that was built during development.
-- It does not delete products, profiles, users, or Cloudinary assets.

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

revoke all on function public.submit_verification(text, text) from public;
grant execute on function public.submit_verification(text, text) to authenticated;
