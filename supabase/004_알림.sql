-- 관리자 휴대폰 알림. 관리자가 [알림 켜기]를 누르면 그 휴대폰 주소가 push_subs 에 저장되고,
-- members 에 '승인 대기' 행이 들어오면 notify-new-member 함수가 관리자(관리자·최고 관리자) 휴대폰으로 알림. 여러 번 실행해도 안전.
create table if not exists public.push_subs (
  endpoint   text primary key,
  uid        uuid not null default auth.uid() references auth.users on delete cascade,
  sub        jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
drop policy if exists ps_sel on public.push_subs;
drop policy if exists ps_ins on public.push_subs;
drop policy if exists ps_upd on public.push_subs;
drop policy if exists ps_del on public.push_subs;
create policy ps_sel on public.push_subs for select to authenticated using (uid = auth.uid());
create policy ps_ins on public.push_subs for insert to authenticated with check (uid = auth.uid() and public.is_admin());
create policy ps_upd on public.push_subs for update to authenticated using (uid = auth.uid()) with check (uid = auth.uid() and public.is_admin());
create policy ps_del on public.push_subs for delete to authenticated using (uid = auth.uid());
revoke all on public.push_subs from anon;

create extension if not exists pg_net with schema extensions;
create or replace function public.notify_new_member() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'pending' then
    perform net.http_post(
      url := 'https://ncpmrcniencpopotkfoz.supabase.co/functions/v1/notify-new-member',
      body := jsonb_build_object('type', 'INSERT', 'record', jsonb_build_object('id', new.id)),
      headers := '{"Content-Type":"application/json"}'::jsonb,
      timeout_milliseconds := 15000);  -- 함수 첫 실행은 기본 5초를 넘김(교훈)
  end if;
  return new;
end $$;
revoke all on function public.notify_new_member() from public, anon, authenticated;
drop trigger if exists members_notify on public.members;
create trigger members_notify after insert on public.members for each row execute function public.notify_new_member();
