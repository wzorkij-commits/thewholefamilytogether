-- Семейная копилка: записи и фотографии от родных.
-- Выполнить целиком в SQL Editor проекта Supabase.

create table if not exists public.notes (
  id          bigint generated always as identity primary key,
  person      text,                 -- id человека на древе, если он там есть
  name        text,                 -- имя, если человека в древе нет
  years       text,
  kin         text,                 -- кем приходится семье
  place       text,
  year        int,
  text        text,
  src         text,                 -- откуда это известно
  photo       text,                 -- старое поле: один файл
  media       jsonb,                -- [{key,type,name}] — фотографии, аудио, видео
  who         text,                 -- кто прислал
  created_at  timestamptz not null default now()
);

alter table public.notes enable row level security;

create policy "notes read for all"   on public.notes for select to anon using (true);
create policy "notes insert for all" on public.notes for insert to anon with check (
  coalesce(char_length(text), 0) <= 2000
  and coalesce(char_length(who), 0)  <= 60
  and coalesce(char_length(name), 0) <= 60
  and coalesce(char_length(src), 0)  <= 120
  and (year is null or year between 1500 and 2100)
  and (text is not null or photo is not null or media is not null)
  and (media is null or jsonb_array_length(media) <= 5)
);

create index if not exists notes_person_idx on public.notes (person, created_at desc);
create index if not exists notes_time_idx   on public.notes (created_at desc);

-- Хранилище фотографий: публичное на чтение, любой может загрузить файл.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800,
        array['image/jpeg','image/png','image/webp','image/heic','image/gif',
              'audio/mpeg','audio/mp4','audio/aac','audio/ogg','audio/wav','audio/webm',
              'video/mp4','video/quicktime','video/webm'])
on conflict (id) do update
  set public = true,
      file_size_limit = 52428800,
      allowed_mime_types = array['image/jpeg','image/png','image/webp','image/heic','image/gif',
              'audio/mpeg','audio/mp4','audio/aac','audio/ogg','audio/wav','audio/webm',
              'video/mp4','video/quicktime','video/webm'];

create policy "media read for all"   on storage.objects for select to anon using (bucket_id = 'media');
create policy "media upload for all" on storage.objects for insert to anon with check (bucket_id = 'media');

-- Менять и удалять чужое нельзя: политик update и delete для anon нет.
-- Чистить записи и файлы можно в панели Supabase.
