-- Аккаунты, комментарии и отметки людей на фотографиях.
-- Выполнять после supabase.sql. Можно запускать повторно. Записи не удаляет.

-- ── Кто хозяин карты: по учётной записи, а не по адресу почты ─────────
create table if not exists public.family_admins (
  user_id uuid primary key references auth.users on delete cascade
);
alter table public.family_admins enable row level security;

alter table public.profiles add column if not exists person text;
alter table public.notes add column if not exists author uuid;
alter table public.notes add column if not exists ok boolean default false;
alter table public.invites add column if not exists role text not null default 'member';
alter table public.invites add column if not exists max_uses int not null default 50;
alter table public.invites add column if not exists uses int not null default 0;
alter table public.invites add column if not exists expires_at timestamptz not null default now() + interval '30 days';

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.family_admins where user_id = auth.uid()) $$;

-- Участник, которого приняли. Записи остальных видят только они сами и хозяин.
create or replace function public.author_ok(a uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = a and status = 'approved') $$;

-- Может писать: профиль заполнен и не отклонён.
create or replace function public.can_write() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = auth.uid() and status <> 'refused') $$;

-- ── Комментарии и отметки ─────────────────────────────────────────────
create table if not exists public.comments (
  id          bigint generated always as identity primary key,
  kind        text not null check (kind in ('photo','person','note')),
  target      text not null check (char_length(target) between 1 and 120),
  body        text not null check (char_length(btrim(body)) between 1 and 2000),
  author      uuid not null default auth.uid() references auth.users on delete cascade,
  author_name text not null default '',
  created_at  timestamptz not null default now()
);
create index if not exists comments_target_idx on public.comments (kind, target, created_at);
create index if not exists comments_author_idx on public.comments (author, created_at);

create table if not exists public.photo_tags (
  id          bigint generated always as identity primary key,
  photo       text not null check (char_length(photo) between 1 and 120),
  person      text check (char_length(person) <= 60),       -- id человека на древе
  name        text check (char_length(name) between 1 and 60), -- или имя, если его там нет
  x           real check (x between 0 and 1),               -- место на снимке, доли ширины и высоты
  y           real check (y between 0 and 1),
  author      uuid default auth.uid() references auth.users on delete cascade,
  author_name text not null default '',
  created_at  timestamptz not null default now(),
  check ((person is null) <> (name is null)),
  check ((x is null) = (y is null))
);
create unique index if not exists photo_tags_person_idx on public.photo_tags (photo, person, author);
create index if not exists photo_tags_photo_idx on public.photo_tags (photo);

-- Имя и автора подставляет база: подписаться чужим именем нельзя.
create or replace function public.stamp_author() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if auth.uid() is null then return new; end if;
  new.author := auth.uid();
  new.created_at := now();
  if tg_table_name = 'notes' then
    new.ok := false;
    new.who := (select name from public.profiles where id = auth.uid());
  else
    new.author_name := coalesce((select name from public.profiles where id = auth.uid()), '');
  end if;
  if tg_table_name = 'comments' then
    select count(*) into n from public.comments where author = auth.uid() and created_at > now() - interval '10 minutes';
    if n >= 40 then raise exception 'too many comments'; end if;
  end if;
  return new;
end $$;
drop trigger if exists stamp on public.comments;
create trigger stamp before insert on public.comments for each row execute function public.stamp_author();
drop trigger if exists stamp on public.photo_tags;
create trigger stamp before insert on public.photo_tags for each row execute function public.stamp_author();
drop trigger if exists stamp on public.notes;
create trigger stamp before insert on public.notes for each row execute function public.stamp_author();

-- ── Права: старые правила снимаются целиком и пишутся заново ──────────
do $$ declare p record; begin
  for p in select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('notes','profiles','invites','comments','photo_tags','family_admins')
  loop execute format('drop policy %I on public.%I', p.policyname, p.tablename); end loop;
end $$;
alter table public.notes enable row level security;
alter table public.profiles enable row level security;
alter table public.invites enable row level security;
alter table public.comments enable row level security;
alter table public.photo_tags enable row level security;

create policy "admins self" on public.family_admins for select to authenticated using (user_id = auth.uid());

-- Профиль видит сам человек и хозяин. Менять можно только через функции ниже,
-- иначе человек мог бы сам себя принять.
create policy "profiles read" on public.profiles for select to authenticated using (id = auth.uid() or public.is_owner());

create policy "invites owner read"   on public.invites for select to authenticated using (public.is_owner());
create policy "invites owner create" on public.invites for insert to authenticated with check (public.is_owner() and role = 'member');
create policy "invites owner revoke" on public.invites for delete to authenticated using (public.is_owner());

-- author is null — записи, сделанные до появления аккаунтов.
create policy "notes read" on public.notes for select to anon, authenticated
  using (author is null or public.author_ok(author) or author = auth.uid() or public.is_owner());
create policy "notes insert" on public.notes for insert to authenticated with check (
  author = auth.uid() and public.can_write()
  and coalesce(char_length(text), 0) <= 2000
  and coalesce(char_length(name), 0) <= 60
  and coalesce(char_length(years), 0) <= 30
  and coalesce(char_length(kin), 0) <= 60
  and coalesce(char_length(place), 0) <= 60
  and coalesce(char_length(src), 0) <= 120
  and (year is null or year between 1500 and 2100)
  and (text is not null or media is not null)
  and (media is null or (jsonb_typeof(media) = 'array' and jsonb_array_length(media) <= 5))
);
create policy "notes delete" on public.notes for delete to authenticated using (author = auth.uid() or public.is_owner());

create policy "comments read" on public.comments for select to anon, authenticated
  using (public.author_ok(author) or author = auth.uid() or public.is_owner());
create policy "comments insert" on public.comments for insert to authenticated with check (author = auth.uid() and public.can_write());
create policy "comments delete" on public.comments for delete to authenticated using (author = auth.uid() or public.is_owner());

create policy "tags read" on public.photo_tags for select to anon, authenticated
  using (author is null or public.author_ok(author) or author = auth.uid() or public.is_owner());
create policy "tags insert" on public.photo_tags for insert to authenticated with check (author = auth.uid() and public.can_write());
create policy "tags delete" on public.photo_tags for delete to authenticated using (author = auth.uid() or public.is_owner());

grant usage on schema public to anon, authenticated, service_role;
grant select on public.family_admins to service_role;
grant select on public.notes, public.comments, public.photo_tags to anon, authenticated;
grant insert, delete on public.notes, public.comments, public.photo_tags, public.invites to authenticated;
grant select on public.profiles, public.invites, public.family_admins to authenticated;
revoke insert, update, delete on public.profiles, public.family_admins from anon, authenticated;
revoke update on public.notes, public.invites, public.comments, public.photo_tags from anon, authenticated;

-- ── Профиль, приглашение, решение хозяина ─────────────────────────────
create or replace function public.save_profile(
  p_name text, p_person text default null, p_mother text default null,
  p_father text default null, p_invite text default null, p_lang text default 'ru')
returns public.profiles
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); inv public.invites; r public.profiles;
begin
  if me is null then raise exception 'not signed in'; end if;
  insert into public.profiles (id, email, name, person, mother, father, lang, status)
  values (me, (select email from auth.users where id = me), left(btrim(p_name), 60), nullif(left(p_person, 60), ''),
          nullif(left(p_mother, 60), ''), nullif(left(p_father, 60), ''), left(p_lang, 5), 'pending')
  on conflict (id) do update set name = excluded.name, person = excluded.person,
    mother = excluded.mother, father = excluded.father, lang = excluded.lang;
  select * into r from public.profiles where id = me;
  if coalesce(p_invite, '') <> '' and r.status <> 'refused' then
    select * into inv from public.invites
      where code = p_invite and uses < max_uses and expires_at > now() for update;
    if found and (r.status <> 'approved' or inv.role = 'owner') then
      update public.invites set uses = uses + 1, used_by = me where code = inv.code;
      update public.profiles set status = 'approved', invite = left(inv.code, 24) where id = me;
      if inv.role = 'owner' then
        insert into public.family_admins (user_id) values (me) on conflict do nothing;
      end if;
    end if;
  end if;
  select * into r from public.profiles where id = me;
  return r;
end $$;

create or replace function public.decide(p_id uuid, p_ok boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_owner() then raise exception 'owner only'; end if;
  update public.profiles set status = case when p_ok then 'approved' else 'refused' end where id = p_id;
end $$;

revoke execute on function public.save_profile(text,text,text,text,text,text), public.decide(uuid,boolean) from public, anon;
grant execute on function public.save_profile(text,text,text,text,text,text), public.decide(uuid,boolean) to authenticated;

-- Сколько аккаунтов заведено за последний час: защита от роботов, см. functions/family.
create or replace function public.signups_last_hour() returns int
language sql stable security definer set search_path = '' as
$$ select count(*)::int from auth.users where created_at > now() - interval '1 hour' $$;
revoke execute on function public.signups_last_hour() from public, anon, authenticated;
grant execute on function public.signups_last_hour() to service_role;

-- ── Файлы: загружают только вошедшие ──────────────────────────────────
drop policy if exists "media read for all" on storage.objects;
drop policy if exists "media upload for all" on storage.objects;
drop policy if exists "media read" on storage.objects;
drop policy if exists "media upload" on storage.objects;
drop policy if exists "media upload members" on storage.objects;
create policy "media upload members" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.can_write());

-- ── Подписи, сделанные раньше кнопкой «кто на фото», становятся отметками ──
insert into public.photo_tags (photo, person, author, author_name, created_at)
select distinct on (n.photo, n.person) n.photo, n.person, null::uuid, coalesce(left(n.who, 60), ''), n.created_at
from public.notes n
where n.photo ~ '^ph[0-9]{2}$' and n.person is not null
  and not exists (select 1 from public.photo_tags t where t.photo = n.photo and t.person = n.person)
order by n.photo, n.person, n.created_at;
