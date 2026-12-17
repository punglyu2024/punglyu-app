-- 사진첩과 투표. 승인된 부원만 보고 쓴다. 내 것은 내가, 관리자는 모두 지운다.

-- ---------- 사진첩 ----------
create table public.albums (
  id         uuid primary key default gen_random_uuid(),
  title      text not null check (length(title) between 1 and 60),
  taken_on   date,
  member_id  uuid not null default public.my_id() references public.members(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.photos (
  id         uuid primary key default gen_random_uuid(),
  album_id   uuid not null references public.albums(id) on delete cascade,
  path       text not null unique,          -- 저장소 안 큰 사진 경로. 작은 사진은 같은 이름 끝에 _t
  member_id  uuid not null default public.my_id() references public.members(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.albums enable row level security;
alter table public.photos enable row level security;
revoke all on public.albums, public.photos from anon;
grant select, insert, delete on public.albums, public.photos to authenticated;
create policy albums_read on public.albums for select to authenticated using (public.is_member());
create policy albums_ins  on public.albums for insert to authenticated with check (public.is_member() and member_id = public.my_id());
create policy albums_del  on public.albums for delete to authenticated using (member_id = public.my_id() or public.is_admin());
create policy photos_read on public.photos for select to authenticated using (public.is_member());
create policy photos_ins  on public.photos for insert to authenticated with check (public.is_member() and member_id = public.my_id());
create policy photos_del  on public.photos for delete to authenticated using (member_id = public.my_id() or public.is_admin()
  or exists (select 1 from public.albums a where a.id = album_id and a.member_id = public.my_id()));

-- 저장소: 비공개 통, 사진 한 장 5MB 까지(앱이 줄여서 올림)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy photos_obj_read on storage.objects for select to authenticated using (bucket_id = 'photos' and public.is_member());
create policy photos_obj_ins  on storage.objects for insert to authenticated with check (bucket_id = 'photos' and public.is_member());
-- 사진첩 주인이 지울 때도 남의 사진 파일까지 지워야 하므로 부원이면 지울 수 있게 두고, 누가 무엇을 지우는지는 photos 표 권한이 막는다
create policy photos_obj_del  on storage.objects for delete to authenticated using (bucket_id = 'photos' and public.is_member());

-- ---------- 투표 ----------
create table public.polls (
  id         uuid primary key default gen_random_uuid(),
  title      text not null check (length(title) between 1 and 120),
  options    text[] not null check (array_length(options, 1) between 2 and 10),
  multi      boolean not null default false,   -- 여러 개 고르기
  closes_on  date,                              -- 이날까지 투표(비우면 글쓴이가 닫을 때까지)
  closed     boolean not null default false,
  member_id  uuid not null default public.my_id() references public.members(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.poll_votes (
  poll_id    uuid not null references public.polls(id) on delete cascade,
  member_id  uuid not null default public.my_id() references public.members(id) on delete cascade,
  choice     smallint not null check (choice >= 0),
  created_at timestamptz not null default now(),
  primary key (poll_id, member_id, choice)
);
alter table public.polls enable row level security;
alter table public.poll_votes enable row level security;
revoke all on public.polls, public.poll_votes from anon;
grant select, insert, update, delete on public.polls to authenticated;
grant select, insert, delete on public.poll_votes to authenticated;
create policy polls_read on public.polls for select to authenticated using (public.is_member());
create policy polls_ins  on public.polls for insert to authenticated with check (public.is_member() and member_id = public.my_id());
create policy polls_upd  on public.polls for update to authenticated using (member_id = public.my_id() or public.is_admin());
create policy polls_del  on public.polls for delete to authenticated using (member_id = public.my_id() or public.is_admin());
create policy votes_read on public.poll_votes for select to authenticated using (public.is_member());
-- 열린 투표에만, 있는 항목에만, 하나 고르기면 한 표만
create policy votes_ins on public.poll_votes for insert to authenticated with check (
  public.is_member() and member_id = public.my_id() and exists (
    select 1 from public.polls p where p.id = poll_id and not p.closed
      and (p.closes_on is null or p.closes_on >= (now() at time zone 'Asia/Seoul')::date)
      and choice < array_length(p.options, 1)
      and (p.multi or not exists (select 1 from public.poll_votes v where v.poll_id = p.id and v.member_id = public.my_id()))));
create policy votes_del on public.poll_votes for delete to authenticated using (member_id = public.my_id() and exists (
  select 1 from public.polls p where p.id = poll_id and not p.closed
    and (p.closes_on is null or p.closes_on >= (now() at time zone 'Asia/Seoul')::date)));
