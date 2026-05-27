create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  credits integer not null default 5 check (credits >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.generation_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  image_url text not null,
  image_path text not null,
  chinese_summary text not null,
  final_prompt text not null,
  form_values jsonb not null,
  status text not null check (status in ('success', 'failed')),
  error_message text,
  created_at timestamptz not null default now()
);

create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null,
  reason text not null check (reason in ('signup_bonus', 'image_generation', 'manual_adjustment', 'upgrade_placeholder')),
  generation_id uuid references public.generation_history(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.generation_history enable row level security;
alter table public.credit_transactions enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "history_select_own" on public.generation_history
  for select using (auth.uid() = user_id);

create policy "history_insert_own" on public.generation_history
  for insert with check (auth.uid() = user_id);

create policy "credits_select_own" on public.credit_transactions
  for select using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, credits)
  values (new.id, coalesce(new.email, ''), 5);

  insert into public.credit_transactions (user_id, amount, reason)
  values (new.id, 5, 'signup_bonus');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.deduct_credit_for_generation(target_generation_id uuid)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  current_profile public.profiles;
  target_user_id uuid;
begin
  select user_id into target_user_id
  from public.generation_history
  where id = target_generation_id;

  if target_user_id is null then
    raise exception 'generation_not_found';
  end if;

  if target_user_id <> auth.uid() then
    raise exception 'generation_forbidden';
  end if;

  select * into current_profile
  from public.profiles
  where id = auth.uid()
  for update;

  if current_profile.credits < 1 then
    raise exception 'insufficient_credits';
  end if;

  update public.profiles
  set credits = credits - 1,
      updated_at = now()
  where id = auth.uid()
  returning * into current_profile;

  insert into public.credit_transactions (user_id, amount, reason, generation_id)
  values (auth.uid(), -1, 'image_generation', target_generation_id);

  return current_profile;
end;
$$;
