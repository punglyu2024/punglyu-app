-- 風流 PUNGLYU 동아리 앱 — Supabase 스키마 (1차: 가입·명부 · 공지 · 일정 · 공모전 · 팀원 모집)
-- 사용법: Supabase 대시보드 → SQL Editor 에 통째로 붙여 넣고 Run. (새 프로젝트에서 한 번)
-- 원칙: 모든 표 RLS. 명부(전화·학번)는 본인과 관리자만. 다른 부원에게는 이름·입부 연도·재학/졸업·직함만(people 뷰).
--       글(공모전·모집·지원)은 승인된 부원만 보고 쓴다. 공지·일정은 관리자만 쓴다.

-- ========== 명부 ==========
create table public.members (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid unique references auth.users(id) on delete set null,
  email             text not null unique check (email = lower(email) and length(email) between 3 and 120),
  name              text not null check (length(name) between 1 and 40),
  student_no        text not null default '' check (length(student_no) <= 20),
  entry_year        int  not null check (entry_year between 1990 and 2100),          -- 기수 = 입부 연도
  school_status     text not null default '재학' check (school_status in ('재학','휴학','졸업')),
  phone             text not null default '' check (length(phone) <= 20),
  position          text not null default '' check (length(position) <= 20),        -- 직함(회장·부회장·총무…), 관리자가 정함
  status            text not null default 'pending' check (status in ('pending','active','inactive','rejected')),
  role              text not null default 'member' check (role in ('member','admin')),
  apply_note        text not null default '' check (length(apply_note) <= 500),
  privacy_agreed_at timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where user_id = auth.uid() and role = 'admin' and status = 'active');
$$;
create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where user_id = auth.uid() and status = 'active');
$$;
create or replace function public.my_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from members where user_id = auth.uid();
$$;

-- 본인은 상태·역할·직함·이메일·계정을 못 바꾼다. 가입 신청은 늘 '승인 대기'.
create or replace function public.guard_members() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.user_id := auth.uid(); new.email := lower(auth.jwt()->>'email');
      new.status := 'pending'; new.role := 'member'; new.position := '';
      if new.privacy_agreed_at is null then raise exception '개인정보 수집·이용 동의가 필요합니다' using errcode = '23514'; end if;
      new.privacy_agreed_at := now();
    else
      new.user_id := old.user_id; new.email := old.email; new.status := old.status; new.role := old.role;
      new.position := old.position; new.privacy_agreed_at := old.privacy_agreed_at;
    end if;
  end if;
  new.email := lower(new.email);
  new.updated_at := now();
  return new;
end $$;
create trigger members_guard before insert or update on public.members for each row execute function public.guard_members();

alter table public.members enable row level security;
revoke all on public.members from anon;
grant select, insert, update, delete on public.members to authenticated;
create policy m_read   on public.members for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy m_insert on public.members for insert to authenticated
  with check (public.is_admin() or (user_id = auth.uid() and not exists (select 1 from public.members x where x.user_id = auth.uid())));
create policy m_update on public.members for update to authenticated using (user_id = auth.uid() or public.is_admin()) with check (true);
create policy m_delete on public.members for delete to authenticated using (public.is_admin());

-- 다른 부원에게 보이는 최소 정보 (전화·학번·이메일 없음). 승인된 부원만 볼 수 있다.
create view public.people with (security_barrier) as
  select id, name, entry_year, school_status, position from public.members
  where status = 'active' and public.is_member();
revoke all on public.people from anon;
grant select on public.people to authenticated;

-- ========== 공지 · 일정 (관리자가 씀) ==========
create table public.notices (
  id         uuid primary key default gen_random_uuid(),
  title      text not null check (length(title) between 1 and 120),
  body       text not null default '' check (length(body) <= 5000),
  pinned     boolean not null default false,
  author_id  uuid default public.my_id() references public.members(id) on delete set null,
  created_at timestamptz not null default now()
);
create table public.events (
  id         uuid primary key default gen_random_uuid(),
  title      text not null check (length(title) between 1 and 120),
  starts_at  timestamptz not null,
  place      text not null default '' check (length(place) <= 120),
  kind       text not null default '모임' check (kind in ('촬영','모임','공모전','행사','기타')),
  note       text not null default '' check (length(note) <= 1000),
  author_id  uuid default public.my_id() references public.members(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ========== 공모전 · 같이 하기 · 팀원 모집 (부원 누구나 씀) ==========
create table public.contests (
  id         uuid primary key default gen_random_uuid(),
  title      text not null check (length(title) between 1 and 120),
  organizer  text not null default '' check (length(organizer) <= 80),
  field      text not null default '영상' check (field in ('영상','드론','사진','기타')),
  deadline   date not null,
  prize      text not null default '' check (length(prize) <= 80),
  url        text not null default '' check (url = '' or url ~* '^https?://'),
  note       text not null default '' check (length(note) <= 2000),
  solo       boolean not null default false,                                   -- 개인전(팀 없이 정보만 공유)
  author_id  uuid not null default public.my_id() references public.members(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.contest_joins (                                            -- 공모전 [함께하기]
  contest_id uuid references public.contests(id) on delete cascade,
  member_id  uuid default public.my_id() references public.members(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (contest_id, member_id)
);
create table public.recruits (                                                 -- 팀원 모집글(구인란)
  id         uuid primary key default gen_random_uuid(),
  contest_id uuid references public.contests(id) on delete set null,
  title      text not null check (length(title) between 1 and 120),
  body       text not null default '' check (length(body) <= 2000),
  roles      text[] not null default '{}',                                       -- 필요한 역할: 촬영·편집·드론 조종·기획·음악·음향·출연…
  closed     boolean not null default false,
  author_id  uuid not null default public.my_id() references public.members(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.recruit_apps (                                             -- 지원
  recruit_id uuid references public.recruits(id) on delete cascade,
  member_id  uuid default public.my_id() references public.members(id) on delete cascade,
  role       text not null check (length(role) between 1 and 20),
  note       text not null default '' check (length(note) <= 500),
  status     text not null default '지원' check (status in ('지원','함께함','다음에')),
  created_at timestamptz not null default now(),
  primary key (recruit_id, member_id)
);
-- 지원자는 상태를 못 바꾼다(모집글 쓴 사람·관리자만 '함께함'/'다음에')
create or replace function public.guard_apps() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() and not exists (select 1 from recruits r where r.id = new.recruit_id and r.author_id = public.my_id()) then
    new.status := case when tg_op = 'INSERT' then '지원' else old.status end;
  end if;
  return new;
end $$;
create trigger recruit_apps_guard before insert or update on public.recruit_apps for each row execute function public.guard_apps();

-- ========== RLS: 승인된 부원만 읽음 ==========
do $$ declare t text; begin
  foreach t in array array['notices','events','contests','contest_joins','recruits','recruit_apps'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.is_member())', t || '_read', t);
  end loop;
end $$;
create policy notices_write on public.notices for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy events_write  on public.events  for all to authenticated using (public.is_admin()) with check (public.is_admin());
-- 내 글은 내가, 관리자는 모두 고치고 지움
create policy contests_ins on public.contests for insert to authenticated with check (public.is_member() and author_id = public.my_id());
create policy contests_upd on public.contests for update to authenticated using (author_id = public.my_id() or public.is_admin()) with check (author_id = public.my_id() or public.is_admin());
create policy contests_del on public.contests for delete to authenticated using (author_id = public.my_id() or public.is_admin());
create policy joins_ins on public.contest_joins for insert to authenticated with check (public.is_member() and member_id = public.my_id());
create policy joins_del on public.contest_joins for delete to authenticated using (member_id = public.my_id() or public.is_admin());
create policy recruits_ins on public.recruits for insert to authenticated with check (public.is_member() and author_id = public.my_id());
create policy recruits_upd on public.recruits for update to authenticated using (author_id = public.my_id() or public.is_admin()) with check (author_id = public.my_id() or public.is_admin());
create policy recruits_del on public.recruits for delete to authenticated using (author_id = public.my_id() or public.is_admin());
create policy apps_ins on public.recruit_apps for insert to authenticated with check (public.is_member() and member_id = public.my_id());
create policy apps_upd on public.recruit_apps for update to authenticated
  using (member_id = public.my_id() or public.is_admin() or exists (select 1 from public.recruits r where r.id = recruit_id and r.author_id = public.my_id()));
create policy apps_del on public.recruit_apps for delete to authenticated
  using (member_id = public.my_id() or public.is_admin() or exists (select 1 from public.recruits r where r.id = recruit_id and r.author_id = public.my_id()));

-- ========== 첫 관리자 지정 ==========
-- 앱에서 punglyu2024@gmail.com 으로 먼저 가입 신청을 한 뒤, SQL Editor 에서 한 번 실행:
-- update public.members set status = 'active', role = 'admin', position = '지도교수' where email = 'punglyu2024@gmail.com';
-- 회장은 앱의 [명부] 화면에서 관리자가 직함 '회장' + 관리자 권한을 주면 됨.
