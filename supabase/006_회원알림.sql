-- 부원 모두에게 휴대폰 알림. 공지·일정·공모전·팀원 모집·투표·사진첩이 새로 올라오면 notify-members 함수가
-- [알림 켜기]를 한 부원 휴대폰으로 알림(올린 사람 빼고). 오늘의 기분(talks)은 너무 잦아서 뺌. 여러 번 실행해도 안전.

-- 1) 관리자만 켤 수 있던 알림을 부원 누구나 켤 수 있게
drop policy if exists ps_ins on public.push_subs;
drop policy if exists ps_upd on public.push_subs;
create policy ps_ins on public.push_subs for insert to authenticated with check (uid = auth.uid() and public.is_member());
create policy ps_upd on public.push_subs for update to authenticated using (uid = auth.uid()) with check (uid = auth.uid() and public.is_member());

-- 2) 같은 글로 두 번 보내지 않게 기록(함수만 씀)
create table if not exists public.push_sent (
  tbl     text not null,
  id      uuid not null,
  sent_at timestamptz not null default now(),
  primary key (tbl, id)
);
alter table public.push_sent enable row level security;
revoke all on public.push_sent from anon, authenticated;

-- 3) 새 글이 들어오면 함수 부르기
create or replace function public.notify_members() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform net.http_post(
    url := 'https://ncpmrcniencpopotkfoz.supabase.co/functions/v1/notify-members',
    body := jsonb_build_object('table', tg_table_name, 'id', new.id),
    headers := '{"Content-Type":"application/json"}'::jsonb,
    timeout_milliseconds := 15000);
  return new;
end $$;
revoke all on function public.notify_members() from public, anon, authenticated;

do $$ declare t text; begin
  foreach t in array array['notices','events','contests','recruits','polls','albums'] loop
    execute format('drop trigger if exists %I on public.%I', t || '_notify', t);
    execute format('create trigger %I after insert on public.%I for each row execute function public.notify_members()', t || '_notify', t);
  end loop;
end $$;
