-- 최고 관리자(owner) 추가 — schema.sql 을 이미 실행한 프로젝트에 한 번 Run.
-- artforsoul@shingu.ac.kr 로 가입하면 승인 없이 바로 '최고 관리자 · 지도교수'.
-- 최고 관리자만: 관리자 지정·해제. 다른 관리자는 최고 관리자 정보를 고치거나 지울 수 없다.

alter table public.members drop constraint if exists members_role_check;
alter table public.members add constraint members_role_check check (role in ('member','admin','owner'));

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where user_id = auth.uid() and role in ('admin','owner') and status = 'active');
$$;
create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where user_id = auth.uid() and role = 'owner' and status = 'active');
$$;

create or replace function public.guard_members() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.user_id := auth.uid(); new.email := lower(auth.jwt()->>'email');
      new.status := 'pending'; new.role := 'member'; new.position := '';
      if new.privacy_agreed_at is null then raise exception '개인정보 수집·이용 동의가 필요합니다' using errcode = '23514'; end if;
      new.privacy_agreed_at := now();
      if new.email = 'artforsoul@shingu.ac.kr' then new.status := 'active'; new.role := 'owner'; new.position := '지도교수'; end if;
    else
      new.user_id := old.user_id; new.email := old.email; new.status := old.status; new.role := old.role;
      new.position := old.position; new.privacy_agreed_at := old.privacy_agreed_at;
    end if;
  elsif auth.uid() is not null and not public.is_owner() then   -- 일반 관리자(회장 등)
    if tg_op = 'INSERT' then new.role := 'member';
    else
      if old.role = 'owner' then raise exception '최고 관리자 정보는 본인만 고칠 수 있습니다' using errcode = '42501'; end if;
      new.role := old.role;   -- 관리자 지정·해제는 최고 관리자만
    end if;
  end if;
  new.email := lower(new.email);
  new.updated_at := now();
  return new;
end $$;

drop policy if exists m_delete on public.members;
create policy m_delete on public.members for delete to authenticated
  using (public.is_admin() and (role <> 'owner' or public.is_owner()));

-- 이미 가입 신청을 해 둔 경우에도 바로 올린다
update public.members set status = 'active', role = 'owner', position = '지도교수' where email = 'artforsoul@shingu.ac.kr';
