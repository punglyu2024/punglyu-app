-- 소통: 오늘의 기분(날씨) + 한마디. 승인된 부원만 읽고 쓴다. 내 글은 내가, 관리자는 모두 지운다.
create table public.talks (
  id         uuid primary key default gen_random_uuid(),
  member_id  uuid not null default public.my_id() references public.members(id) on delete cascade,
  mood       text check (mood in ('맑음','구름','비','바람','피곤')),
  body       text not null default '' check (length(body) <= 300),
  created_at timestamptz not null default now(),
  check (mood is not null or length(body) > 0)
);
alter table public.talks enable row level security;
revoke all on public.talks from anon;
grant select, insert, delete on public.talks to authenticated;
create policy talks_read on public.talks for select to authenticated using (public.is_member());
create policy talks_ins  on public.talks for insert to authenticated with check (public.is_member() and member_id = public.my_id());
create policy talks_del  on public.talks for delete to authenticated using (member_id = public.my_id() or public.is_admin());
