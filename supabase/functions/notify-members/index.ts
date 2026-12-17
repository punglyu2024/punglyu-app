// 새 글 알림: 공지·일정·공모전·팀원 모집·투표·사진첩이 들어오면(006_회원알림.sql 트리거) [알림 켜기]한 부원 휴대폰으로 알림.
// 비밀값은 notify-new-member 와 같은 VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY(프로젝트 공통). Verify JWT 는 끔(트리거가 부름).
// 함부로 불러도: DB 를 다시 읽어 10분 안의 진짜 새 글일 때만, push_sent 에 한 번만 기록되므로 같은 글로 두 번 안 감.
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2';

const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || Object.values(JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}'))[0] as string;
const sb = createClient(Deno.env.get('SUPABASE_URL')!, key);
webpush.setVapidDetails('mailto:punglyu2024@gmail.com', Deno.env.get('VAPID_PUBLIC_KEY')!, Deno.env.get('VAPID_PRIVATE_KEY')!);

const APP = 'https://punglyu.pages.dev/';
const when = (s: string) => new Date(s).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' });
// 표 → [작성자 열, 알림 제목, 본문, 열 주소]
const KIND: Record<string, { by: string; cols: string; msg: (r: any) => [string, string, string] }> = {
  notices:  { by: 'author_id', cols: 'title', msg: (r) => ['새 공지', r.title, `#/n/${r.id}`] },
  events:   { by: 'author_id', cols: 'title,starts_at,place', msg: (r) => ['새 일정', `${r.title} · ${when(r.starts_at)}${r.place ? ' · ' + r.place : ''}`, '#/events'] },
  contests: { by: 'author_id', cols: 'title,deadline', msg: (r) => ['새 공모전', `${r.title} (마감 ${r.deadline.slice(5).replace('-', '/')})`, `#/c/${r.id}`] },
  recruits: { by: 'author_id', cols: 'title', msg: (r) => ['팀원 모집', r.title, `#/r/${r.id}`] },
  polls:    { by: 'member_id', cols: 'title', msg: (r) => ['투표가 열렸어요', r.title, `#/talk/poll/${r.id}`] },
  albums:   { by: 'member_id', cols: 'title', msg: (r) => ['새 사진첩', r.title, `#/photos/${r.id}`] },
};

Deno.serve(async (req) => {
  const { table, id } = await req.json().catch(() => ({}));
  const k = KIND[table];
  if (!k || typeof id !== 'string') return new Response('skip');
  const { data: r } = await sb.from(table).select(`id,created_at,${k.by},${k.cols}`).eq('id', id).maybeSingle();
  if (!r || Date.now() - Date.parse(r.created_at) > 10 * 60e3) return new Response('skip');
  const { error: dup } = await sb.from('push_sent').insert({ tbl: table, id });
  if (dup) return new Response('already sent');

  const { data: ms } = await sb.from('members').select('id,name,user_id').eq('status', 'active').not('user_id', 'is', null);
  const author = (ms || []).find((m) => m.id === r[k.by]);
  const uids = (ms || []).filter((m) => m.id !== r[k.by]).map((m) => m.user_id);
  const [title, body, path] = k.msg(r);
  const msg = JSON.stringify({ title: `風流 · ${title}`, body: author ? `${body} — ${author.name}` : body, url: APP + path });
  const { data: subs } = await sb.from('push_subs').select('endpoint,sub').in('uid', uids);
  let sent = 0;
  await Promise.all((subs || []).map(async (s) => {
    try { await webpush.sendNotification(s.sub, msg); sent++; } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await sb.from('push_subs').delete().eq('endpoint', s.endpoint); // 알림 끈·지운 휴대폰
    }
  }));
  return new Response(`sent ${sent}/${subs?.length || 0}`);
});
