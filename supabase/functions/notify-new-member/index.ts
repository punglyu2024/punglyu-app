// 새 가입 신청 알림: members 에 '승인 대기' 행이 들어오면(004_알림.sql 트리거) 관리자 휴대폰으로 앱 알림.
// 비밀값(Edge Functions → Secrets): VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY (값은 ~/풍류/private/vapid.json, 교수님이 붙여 넣음)
// Verify JWT 는 끔(트리거가 부름). 대신 DB 를 다시 읽어 10분 안의 진짜 새 신청일 때만 보내므로 함부로 불러도 스팸이 안 됨.
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2';

const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || Object.values(JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}'))[0] as string;
const sb = createClient(Deno.env.get('SUPABASE_URL')!, key);
webpush.setVapidDetails('mailto:punglyu2024@gmail.com', Deno.env.get('VAPID_PUBLIC_KEY')!, Deno.env.get('VAPID_PRIVATE_KEY')!);

Deno.serve(async (req) => {
  const { type, record } = await req.json().catch(() => ({}));
  if (type !== 'INSERT' || !record?.id) return new Response('skip');
  const { data: m } = await sb.from('members').select('name,student_no,entry_year,status,created_at').eq('id', record.id).maybeSingle();
  if (!m || m.status !== 'pending' || Date.now() - Date.parse(m.created_at) > 10 * 60e3) return new Response('skip');
  const { data: admins } = await sb.from('members').select('user_id').in('role', ['admin', 'owner']).eq('status', 'active').not('user_id', 'is', null);
  const uids = (admins || []).map((a) => a.user_id);
  const msg = JSON.stringify({ title: '새 가입 신청', body: `${m.name}${m.entry_year ? ` (${m.entry_year} 입부)` : ''} 님이 가입을 신청했습니다.`, url: 'https://punglyu.pages.dev/#/admin' });
  const { data: subs } = await sb.from('push_subs').select('endpoint,sub').in('uid', uids);
  let sent = 0;
  for (const s of subs || []) {
    try { await webpush.sendNotification(s.sub, msg); sent++; } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await sb.from('push_subs').delete().eq('endpoint', s.endpoint); // 알림 끈·지운 휴대폰
    }
  }
  return new Response(`sent ${sent}/${subs?.length || 0}`);
});
