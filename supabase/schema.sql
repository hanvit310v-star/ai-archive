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

-- 주소 칸에는 http(s):// 주소만 (javascript: 같은 위험한 주소 저장 차단)
-- not valid: 예전 글은 검사하지 않고, 앞으로 저장하는 글부터 검사해요
alter table public.posts drop constraint if exists posts_link_url_check;
alter table public.posts add constraint posts_link_url_check
  check (link_url is null or link_url = '' or link_url ~* '^https?://') not valid;
alter table public.posts drop constraint if exists posts_cover_url_check;
alter table public.posts add constraint posts_cover_url_check
  check (cover_url is null or cover_url = '' or cover_url ~* '^https?://') not valid;

-- 수정할 때마다 updated_at 자동 갱신
-- (search_path 고정: 다른 곳에 같은 이름 함수를 몰래 만들어 끼워 넣는 공격 방지)
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before update on public.posts
for each row execute function public.touch_updated_at();

-- 2) 사이트 주인 등록 (주인 한 명만 글·파일을 다룰 수 있게)
-- '로그인한 사람 = 주인'으로 믿지 않고, 여기 등록된 계정만 주인으로 인정해요.
-- 회원가입이나 익명 로그인이 실수로 켜져도 다른 사람은 글을 쓰거나 파일을 올릴 수 없어요.
-- private 칸은 사이트(Data API)에서 직접 열어 볼 수 없는 안쪽 공간이에요.
create schema if not exists private;

create table if not exists private.owner (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table private.owner enable row level security;
revoke all on private.owner from public, anon, authenticated;

-- 지금 로그인한 사람이 주인인지 알려 주는 함수
create or replace function private.is_owner()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.owner where user_id = (select auth.uid()));
$$;
revoke all on function private.is_owner() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_owner() to authenticated;

-- 계정이 딱 하나면 그 계정을 주인으로 자동 등록해요.
-- 여러 개라면 아래 안내 문구가 뜨니, 맨 아래 '주인 직접 등록' 줄을 사용하세요.
do $$
begin
  if (select count(*) from auth.users) = 1 then
    insert into private.owner (user_id) select id from auth.users on conflict do nothing;
  elsif not exists (select 1 from private.owner) then
    raise notice '계정이 1개가 아니라서 주인을 자동 등록하지 못했어요. 파일 맨 아래 안내를 따라 직접 등록하세요.';
  end if;
end $$;

-- 3) 권한 규칙 (Row Level Security: 누가 어떤 줄을 보고 고칠 수 있는지)
alter table public.posts enable row level security;

-- 표 접근 권한을 처음부터 다시 정리 (필요한 만큼만 열기)
revoke all on public.posts from anon, authenticated;
-- 방문자(anon)는 읽기만, 그리고 필요한 칸만 (작성자 계정 ID는 숨김)
grant select (id, title, subtitle, excerpt, content, plain_text, cover_url, kind, series, link_url,
              tags, status, created_at, updated_at, published_at) on public.posts to anon;
-- 로그인한 사람에게 표를 열어 두되, 실제로 무엇을 할 수 있는지는 아래 규칙(주인 확인)이 정해요
grant select, insert, update, delete on public.posts to authenticated;

drop policy if exists "발행된 글은 누구나 읽기" on public.posts;
create policy "발행된 글은 누구나 읽기" on public.posts
  for select to anon, authenticated using (status = 'published');

drop policy if exists "작성자는 자기 글 모두 읽기" on public.posts;
drop policy if exists "주인은 초안까지 모두 읽기" on public.posts;
create policy "주인은 초안까지 모두 읽기" on public.posts
  for select to authenticated using ((select private.is_owner()));

drop policy if exists "로그인한 사람만 글 쓰기" on public.posts;
drop policy if exists "주인만 글 쓰기" on public.posts;
create policy "주인만 글 쓰기" on public.posts
  for insert to authenticated
  with check ((select private.is_owner()) and author_id = (select auth.uid()));

drop policy if exists "작성자만 글 수정" on public.posts;
drop policy if exists "주인만 글 수정" on public.posts;
create policy "주인만 글 수정" on public.posts
  for update to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()) and author_id = (select auth.uid()));

drop policy if exists "작성자만 글 삭제" on public.posts;
drop policy if exists "주인만 글 삭제" on public.posts;
create policy "주인만 글 삭제" on public.posts
  for delete to authenticated using ((select private.is_owner()));

-- 4) 사진·영상 파일 보관함 (공개 읽기, 파일당 50MB, 사진·영상 형식만)
-- SVG·HTML처럼 안에 코드를 숨길 수 있는 파일은 받지 않아요.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800, array[
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif',
  'video/mp4', 'video/webm', 'video/quicktime'
])
on conflict (id) do update set
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 파일 목록 보기·덮어쓰기 규칙은 일부러 만들지 않아요 (방문자는 주소를 아는 파일만 볼 수 있음)
drop policy if exists "로그인한 사람만 파일 올리기" on storage.objects;
drop policy if exists "주인만 파일 올리기" on storage.objects;
create policy "주인만 파일 올리기" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and (select private.is_owner()));

drop policy if exists "올린 사람만 파일 지우기" on storage.objects;
drop policy if exists "주인만 파일 지우기" on storage.objects;
create policy "주인만 파일 지우기" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and (select private.is_owner()) and owner = (select auth.uid()));

-- 5) 주인 프로필 (이름·프로필 사진) — 한 줄만 있는 표
-- 방문자도 읽을 수 있고(글 화면·소개에 보여야 하니까), 바꾸는 건 주인만 할 수 있어요.
create table if not exists public.profile (
  id           smallint primary key default 1 check (id = 1),   -- 언제나 1번 한 줄만
  display_name text not null default '' check (char_length(display_name) <= 40),
  avatar_url   text check (avatar_url is null or avatar_url = '' or avatar_url ~* '^https?://'),
  updated_at   timestamptz not null default now()
);

drop trigger if exists profile_touch on public.profile;
create trigger profile_touch before update on public.profile
for each row execute function public.touch_updated_at();

alter table public.profile enable row level security;
revoke all on public.profile from anon, authenticated;
grant select on public.profile to anon, authenticated;
grant insert, update on public.profile to authenticated;

drop policy if exists "프로필은 누구나 읽기" on public.profile;
create policy "프로필은 누구나 읽기" on public.profile
  for select to anon, authenticated using (true);

drop policy if exists "주인만 프로필 만들기" on public.profile;
create policy "주인만 프로필 만들기" on public.profile
  for insert to authenticated with check ((select private.is_owner()));

drop policy if exists "주인만 프로필 수정" on public.profile;
create policy "주인만 프로필 수정" on public.profile
  for update to authenticated
  using ((select private.is_owner())) with check ((select private.is_owner()));

-- ─────────────────────────────────────────────
-- 확인: 아래 줄만 따로 실행하면 주인이 몇 명 등록됐는지 보여요 (1이어야 정상)
--   select count(*) from private.owner;
--
-- 주인 직접 등록 (자동 등록이 안 됐을 때만): '내아이디'를 실제 로그인 아이디로 바꿔 실행
--   insert into private.owner (user_id)
--   select id from auth.users where email = '내아이디@ai-archive.local'
--   on conflict do nothing;
-- ─────────────────────────────────────────────
