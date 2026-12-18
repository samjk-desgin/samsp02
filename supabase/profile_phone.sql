-- Add an optional phone number to SOCIVA profiles.
-- This is a user-provided contact field, not an identity verification field.
alter table public.profiles
  add column if not exists phone text;

comment on column public.profiles.phone is
  'Optional user-provided phone number; do not use for government or SSC identity verification.';
