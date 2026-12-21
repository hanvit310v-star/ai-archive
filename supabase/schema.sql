-- ─────────────────────────────────────────────
-- AI Archive용 Supabase 설정
-- Supabase 사이트 > SQL Editor 에 이 내용을 통째로 붙여 넣고 Run 을 누르세요.
-- (여러 번 실행해도 문제없게 만들어 두었어요)
-- ─────────────────────────────────────────────

-- 1) 글을 저장하는 표(테이블)
create table if not exists public.posts (
  id           uuid primary key default gen_random_uuid(),
  title        text not null default '',
  subtitle     text not null default '',
  excerpt      text not null default '',
  content      text not null default '',
  plain_text   text not null default '',          -- 검색용 글자
  cover_url    text,
  kind         text not null default 'article' check (kind in ('article', 'video', 'photo', 'link')),
  series       text,                               -- 시리즈(연재) 이름
  link_url     text,                               -- 링크 기록의 원문 주소
  tags         text[] not null default '{}',
  status       text not null default 'draft' check (status in ('draft', 'published')),
  author_id    uuid default auth.uid() references auth.users (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  published_at timestamptz
);

create index if not exists posts_status_published_idx on public.posts (status, published_at desc);
create index if not exists posts_tags_idx on public.posts using gin (tags);
create index if not exists posts_series_idx on public.posts (series);

-- 예전 버전에서 옮겨 오는 경우: 시리즈·링크 칸과 '링크' 형식 추가
alter table public.posts add column if not exists series text;
alter table public.posts add column if not exists link_url text;
alter table public.posts drop constraint if exists posts_kind_check;
alter table public.posts add constraint posts_kind_check check (kind in ('article', 'video', 'photo', 'link'));

-- 수정할 때마다 updated_at 자동 갱신
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before update on public.posts
for each row execute function public.touch_updated_at();

-- 2) 권한 규칙 (Row Level Security: 누가 어떤 줄을 보고 고칠 수 있는지)
alter table public.posts enable row level security;

-- 사이트(Data API)가 이 표에 접근할 수 있게 열어 두기 (실제 허용 범위는 아래 규칙이 정해요)
grant select on public.posts to anon, authenticated;
grant insert, update, delete on public.posts to authenticated;

drop policy if exists "발행된 글은 누구나 읽기" on public.posts;
create policy "발행된 글은 누구나 읽기" on public.posts
  for select using (status = 'published');

drop policy if exists "작성자는 자기 글 모두 읽기" on public.posts;
create policy "작성자는 자기 글 모두 읽기" on public.posts
  for select to authenticated using (author_id = auth.uid());

drop policy if exists "로그인한 사람만 글 쓰기" on public.posts;
create policy "로그인한 사람만 글 쓰기" on public.posts
  for insert to authenticated with check (author_id = auth.uid());

drop policy if exists "작성자만 글 수정" on public.posts;
create policy "작성자만 글 수정" on public.posts
  for update to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());

drop policy if exists "작성자만 글 삭제" on public.posts;
create policy "작성자만 글 삭제" on public.posts
  for delete to authenticated using (author_id = auth.uid());

-- 3) 사진·영상 파일 보관함 (공개 읽기, 파일당 50MB)
insert into storage.buckets (id, name, public, file_size_limit)
values ('media', 'media', true, 52428800)
on conflict (id) do update set public = true, file_size_limit = 52428800;

drop policy if exists "로그인한 사람만 파일 올리기" on storage.objects;
create policy "로그인한 사람만 파일 올리기" on storage.objects
  for insert to authenticated with check (bucket_id = 'media');

drop policy if exists "올린 사람만 파일 지우기" on storage.objects;
create policy "올린 사람만 파일 지우기" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and owner = auth.uid());
