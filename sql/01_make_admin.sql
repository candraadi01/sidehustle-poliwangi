-- Run this only after the admin account has registered through the application.
-- Replace the email below with the intended administrator email.

update public.profiles
set
  role = 'admin',
  verification_status = 'verified',
  verified_at = now()
where email = 'GANTI_DENGAN_EMAIL_ADMIN'
returning id, email, role, verification_status;
