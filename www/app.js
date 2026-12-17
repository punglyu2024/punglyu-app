// 風流 PUNGLYU 동아리 앱 (1차: 가입·명부 · 공지 · 일정 · 공모전 · 팀원 모집). 빌드 없는 단일 페이지, 주소는 #/...
// 체험 모드: config.js 에 키가 없거나 주소 끝에 ?demo=1 → 서버 없이 가짜 자료 (저장 안 됨)
// 틀은 한국무인항공기술협회 앱(~/한국무인항공기술협회/app/www/app.js)과 같다.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const view = $('#view');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const day = (d) => d ? new Date(d).toLocaleDateString('ko-KR') : '';
const md = (d) => { const x = new Date(d); return `${x.getMonth() + 1}.${String(x.getDate()).padStart(2, '0')}`; };
const when = (d) => { const x = new Date(d); return `${x.getMonth() + 1}월 ${x.getDate()}일(${WD[x.getDay()]}) ${x.getHours() < 12 ? '오전' : '오후'} ${x.getHours() % 12 || 12}시${x.getMinutes() ? ` ${x.getMinutes()}분` : ''}`; };
const ymd = (d) => new Date(d).toLocaleDateString('sv-SE');   // 2026-12-15 (기기 시간대)
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2500); }

// ---------- 선 아이콘(2D). 쓰는 법: ic('bell') ----------
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/>',
  cut: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M8.1 15.9 20 4"/>',
  pen: '<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  drone: '<circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><rect x="9" y="9" width="6" height="6" rx="1.5"/><path d="M7 7l2 2M17 7l-2 2M7 17l2-2M17 17l-2-2"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  cloud: '<path d="M17.5 19H8a6 6 0 1 1 5.7-7.9A4.5 4.5 0 1 1 17.5 19z"/>',
  rain: '<path d="M16 13.5A4 4 0 0 0 15 6a6 6 0 0 0-11 3.5A4 4 0 0 0 5 17"/><path d="M8 15v4M12 17v4M16 15v4"/>',
  wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  dot: '<circle cx="12" cy="12" r="3"/>',
  check: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6"/>',
  next: '<path d="m9 18 6-6-6-6"/>',
};
const ic = (k, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] || ICONS.dot}</svg>`;
const MARK = `<img src="logo.svg" alt="">`;

// ---------- 정해 둔 값 ----------
const ROLES = [['촬영', 'video'], ['편집', 'cut'], ['드론 조종', 'drone'], ['기획', 'pen'], ['음악·음향', 'music'], ['출연', 'mic'], ['디자인', 'star']];
const roleIc = (r) => ic((ROLES.find((x) => x[0] === r) || [])[1] || 'dot', 'sm');
const FIELDS = ['영상', '드론', '사진', '기타'];
const MOODS = [['맑음', 'sun'], ['구름', 'cloud'], ['비', 'rain'], ['바람', 'wind'], ['피곤', 'moon']];
const moodIc = (m) => ic((MOODS.find((x) => x[0] === m) || [])[1] || 'dot', 'sm');
const KINDS = ['촬영', '모임', '공모전', '행사', '기타'];
const SCHOOL = ['재학', '휴학', '졸업'];
const STATUS = { pending: '승인 대기', active: '활동', inactive: '비활동', rejected: '반려' };
const POSITIONS = ['', '지도교수', '회장', '부회장', '총무', '기획부장', '촬영부장', '편집부장', '드론부장', '홍보부장'];
const PRIVACY = `<dl>
  <dt>수집 항목</dt><dd>[필수] 이름, 이메일(개인 메일), 학번, 입부 연도, 재학·휴학·졸업 구분, 휴대전화</dd>
  <dt>이용 목적</dt><dd>동아리 부원 확인과 명부 관리, 공지·단체 메일 안내, 공모전·촬영 팀 구성 연락</dd>
  <dt>누가 보나요</dt><dd>휴대전화·학번·이메일은 본인과 관리자(지도교수·회장)만 봅니다. 다른 부원에게는 이름·입부 연도·재학 구분·직함만 보입니다.</dd>
  <dt>보유 기간</dt><dd>탈퇴할 때까지 (탈퇴 뒤 지체 없이 파기)</dd>
  <dt>거부 권리</dt><dd>동의를 거부할 수 있으나, 거부하면 가입이 되지 않습니다.</dd></dl>`;
const nick = (n) => { n = (n || '?').trim(); return n.length >= 3 ? n[1] : n[0]; };   // 김민준 → 민
const dday = (d) => Math.round((new Date(d + 'T00:00:00') - new Date(ymd(new Date()) + 'T00:00:00')) / 864e5);
const ddayTag = (d) => { const n = dday(d); return n < 0 ? '<span class="dday end">마감</span>' : `<span class="dday ${n <= 7 ? 'hot' : ''}">${n ? 'D-' + n : 'D-day'}</span>`; };
const OWNER_MAIL = 'artforsoul@shingu.ac.kr';   // 최고 관리자(지도교수). 학교 메일이지만 예외
const isSchoolMail = (e) => e !== OWNER_MAIL && /\.(ac\.kr|edu)$/i.test(e.split('@')[1] || '');
const ROLE_NAME = { member: '부원', admin: '관리자', owner: '최고 관리자' };

const thumb = (path) => path.replace(/\.jpg$/, '_t.jpg');   // 목록용 작은 사진
// ---------- 자료 통로: 실제(Supabase) / 체험(메모리) 두 가지가 같은 모양 ----------
const DEMO = new URLSearchParams(location.search).has('demo') || !SUPABASE_KEY;
let api;
if (DEMO) {
  $('#demo').hidden = false;
  $('#demo').textContent = '체험 모드 · 저장되지 않습니다 · 인증번호는 아무 6자리 · artforsoul@shingu.ac.kr 은 최고 관리자';
  const now = Date.now(), d = (n) => new Date(now - n * 864e5).toISOString(), at = (n, h) => { const x = new Date(now + n * 864e5); x.setHours(h, 0, 0, 0); return x.toISOString(); };
  const dl = (n) => ymd(new Date(now + n * 864e5));
  const rows = [
    { id: 'a', email: 'artforsoul@shingu.ac.kr', name: '황하민', student_no: '', entry_year: 2024, school_status: '재학', phone: '010-0000-0000', position: '지도교수', status: 'active', role: 'owner', created_at: d(30), user_id: 'u-a' },
    { id: 'b', email: 'minjun@gmail.com', name: '김민준', student_no: '2023123456', entry_year: 2023, school_status: '재학', phone: '010-1111-2222', position: '회장', status: 'active', role: 'member', created_at: d(20), user_id: 'u-b' },
    { id: 'c', email: 'seoyeon@naver.com', name: '이서연', student_no: '2024123456', entry_year: 2024, school_status: '재학', phone: '010-3333-4444', position: '', status: 'active', role: 'member', created_at: d(12), user_id: 'u-c' },
    { id: 'd', email: 'junho@gmail.com', name: '박준호', student_no: '2022123456', entry_year: 2022, school_status: '졸업', phone: '010-5555-6666', position: '', status: 'active', role: 'member', created_at: d(9), user_id: 'u-d' },
    { id: 'e', email: 'haeun@gmail.com', name: '최하은', student_no: '2025123456', entry_year: 2025, school_status: '재학', phone: '010-7777-8888', position: '', status: 'pending', role: 'member', apply_note: '드론 자격증 준비 중입니다!', created_at: d(1), user_id: 'u-e' },
  ];
  const notices = [
    { id: 'n1', title: '2027 신입 부원 모집 안내', body: '3월 2일부터 2주간 모집합니다.\n앱으로 가입 신청을 받습니다.', pinned: true, created_at: d(1) },
    { id: 'n2', title: '드론 비행 승인 신청 방법', body: '드론원스톱 민원서비스에서 비행 승인을 먼저 받으세요.', pinned: false, created_at: d(5) },
    { id: 'n3', title: '장비 대여 규칙이 바뀌었습니다', body: '대여는 하루 전까지 총무에게 신청합니다.', pinned: false, created_at: d(12) },
  ];
  const events = [
    { id: 'e1', title: '한강 야경 드론 출사', starts_at: at(5, 17), place: '여의도 한강공원', kind: '촬영', note: '' },
    { id: 'e2', title: '송년 상영회', starts_at: at(12, 18), place: '학생회관 소극장', kind: '모임', note: '' },
    { id: 'e3', title: '신입 부원 OT', starts_at: at(80, 14), place: '동아리방', kind: '행사', note: '' },
  ];
  const contests = [
    { id: 'k1', title: '청소년 숏폼 영상 공모전', organizer: '문화체육관광부', field: '영상', deadline: dl(5), prize: '대상 300만원', url: 'https://example.com', note: '60초 이내 세로 영상.', solo: false, author_id: 'b', created_at: d(3) },
    { id: 'k2', title: '대한민국 드론 영상제', organizer: '한국드론협회', field: '드론', deadline: dl(18), prize: '상금 총 1천만원', url: '', note: '', solo: false, author_id: 'd', created_at: d(6) },
    { id: 'k3', title: '우리 동네 풍경 사진전', organizer: '○○시청', field: '사진', deadline: dl(32), prize: '', url: '', note: '', solo: true, author_id: 'c', created_at: d(8) },
  ];
  const joins = [{ contest_id: 'k1', member_id: 'b' }, { contest_id: 'k1', member_id: 'c' }, { contest_id: 'k2', member_id: 'd' }, { contest_id: 'k2', member_id: 'a' }];
  const recruits = [
    { id: 'r1', contest_id: 'k1', title: '60초 다큐 같이 만들 사람 구해요', body: '기획·대본은 제가 합니다. 주말 이틀 촬영, 편집은 같이 나눠요.', roles: ['촬영', '편집', '기획'], closed: false, author_id: 'b', created_at: d(2) },
    { id: 'r2', contest_id: 'k2', title: '드론 조종 가능한 분 찾습니다', body: '국가자격 있으면 좋아요. 강원도 1박 2일 촬영 예정.', roles: ['드론 조종', '음악·음향'], closed: false, author_id: 'd', created_at: d(4) },
  ];
  const apps = [{ recruit_id: 'r1', member_id: 'c', role: '기획', note: '대본 써 봤어요', status: '함께함', created_at: d(1) }];
  const talks = [
    { id: 't1', member_id: 'b', mood: '맑음', body: '어제 찍은 한강 타임랩스 편집 끝! 상영회 때 보여드릴게요', created_at: new Date(now - 5 * 60e3).toISOString() },
    { id: 't2', member_id: 'c', mood: '바람', body: '토요일 바람 세다는데 드론 띄울 수 있을까요?', created_at: new Date(now - 60 * 60e3).toISOString() },
  ];
  const albums = [{ id: 'a1', title: '가을 정기 촬영', taken_on: dl(-20), member_id: 'b', created_at: d(20) }], photos = [], blobs = {};
  const polls = [{ id: 'p1', title: '송년회 날짜 정해요', options: ['12월 20일(토)', '12월 21일(일)', '12월 27일(토)'], multi: true, closes_on: dl(5), closed: false, member_id: 'b', created_at: d(1) }];
  const votes = [{ poll_id: 'p1', member_id: 'c', choice: 0 }, { poll_id: 'p1', member_id: 'd', choice: 2 }];
  let me = null; const nid = () => crypto.randomUUID(), stamp = () => new Date().toISOString();
  const myId = () => rows.find((r) => r.user_id === me?.id)?.id;
  api = {
    session: async () => me, sendCode: async () => {}, verify: async (email) => { me = { email: email.toLowerCase(), id: rows.find((r) => r.email === email.toLowerCase())?.user_id || 'u-' + email }; },
    signOut: async () => { me = null; },
    signInPw: async (email, pw) => { const r = rows.find((x) => x.email === email && x.pw === pw); if (!r) throw new Error('Invalid login credentials'); me = { email, id: r.user_id, user_metadata: { has_password: true } }; },
    setPw: async (pw) => { const r = rows.find((x) => x.user_id === me.id); if (r) r.pw = pw; me.user_metadata = { has_password: true }; },
    myRow: async () => { const r = rows.find((x) => x.user_id === me.id); return r ? { ...r } : null; },
    apply: async (r) => { rows.push({ ...r, id: nid(), email: me.email, user_id: me.id, status: 'pending', role: 'member', position: '', created_at: stamp() }); },
    saveMe: async (id, p) => Object.assign(rows.find((r) => r.id === id), p),
    list: async () => rows.map((r) => ({ ...r })),
    get: async (id) => ({ ...rows.find((r) => r.id === id) }),
    save: async (id, p) => Object.assign(rows.find((x) => x.id === id), p),
    people: async () => rows.filter((r) => r.status === 'active').map(({ id, name, entry_year, school_status, position }) => ({ id, name, entry_year, school_status, position })),
    notices: async () => notices.map((x) => ({ ...x })),
    addNotice: async (p) => { notices.push({ ...p, id: nid(), created_at: stamp() }); },
    delNotice: async (id) => { notices.splice(notices.findIndex((x) => x.id === id), 1); },
    saveNotice: async (id, p) => { Object.assign(notices.find((x) => x.id === id), p); },
    events: async () => events.map((x) => ({ ...x })),
    addEvent: async (p) => { events.push({ ...p, id: nid() }); },
    delEvent: async (id) => { events.splice(events.findIndex((x) => x.id === id), 1); },
    saveEvent: async (id, p) => { Object.assign(events.find((x) => x.id === id), p); },
    contests: async () => contests.map((x) => ({ ...x })),
    addContest: async (p) => { const x = { ...p, id: nid(), author_id: myId(), created_at: stamp() }; contests.push(x); return x; },
    delContest: async (id) => { contests.splice(contests.findIndex((x) => x.id === id), 1); },
    joins: async () => joins.map((x) => ({ ...x })),
    join: async (cid) => { joins.push({ contest_id: cid, member_id: myId() }); },
    unjoin: async (cid) => { joins.splice(joins.findIndex((x) => x.contest_id === cid && x.member_id === myId()), 1); },
    recruits: async () => recruits.map((x) => ({ ...x })),
    addRecruit: async (p) => { const x = { ...p, id: nid(), closed: false, author_id: myId(), created_at: stamp() }; recruits.push(x); return x; },
    saveRecruit: async (id, p) => Object.assign(recruits.find((x) => x.id === id), p),
    delRecruit: async (id) => { recruits.splice(recruits.findIndex((x) => x.id === id), 1); },
    apps: async () => apps.map((x) => ({ ...x })),
    talks: async () => talks.map((x) => ({ ...x })).sort((a, b) => b.created_at.localeCompare(a.created_at)),
    addTalk: async (p) => { talks.push({ ...p, id: nid(), member_id: myId(), created_at: stamp() }); },
    delTalk: async (id) => { talks.splice(talks.findIndex((x) => x.id === id), 1); },
    savePush: async () => {}, removePush: async () => {},
    albums: async () => albums.map((x) => ({ ...x })).sort((a, b) => b.created_at.localeCompare(a.created_at)),
    addAlbum: async (p) => { const x = { ...p, id: nid(), member_id: myId(), created_at: stamp() }; albums.push(x); return x; },
    delAlbum: async (id) => { albums.splice(albums.findIndex((x) => x.id === id), 1); photos.splice(0, photos.length, ...photos.filter((x) => x.album_id !== id)); },
    photos: async () => photos.map((x) => ({ ...x })),
    addPhoto: async (album_id, big, small) => { const path = `${album_id}/${nid()}.jpg`; blobs[path] = URL.createObjectURL(big); blobs[thumb(path)] = URL.createObjectURL(small); photos.push({ id: nid(), album_id, path, member_id: myId(), created_at: stamp() }); },
    delPhoto: async (x) => { photos.splice(photos.findIndex((y) => y.id === x.id), 1); },
    urls: async (paths) => Object.fromEntries(paths.map((p) => [p, blobs[p] || 'icon-512.png'])),
    polls: async () => polls.map((x) => ({ ...x })),
    addPoll: async (p) => { polls.push({ ...p, id: nid(), closed: false, member_id: myId(), created_at: stamp() }); },
    savePoll: async (id, p) => Object.assign(polls.find((x) => x.id === id), p),
    delPoll: async (id) => { polls.splice(polls.findIndex((x) => x.id === id), 1); },
    votes: async () => votes.map((x) => ({ ...x })),
    vote: async (pid, cs) => { votes.splice(0, votes.length, ...votes.filter((v) => !(v.poll_id === pid && v.member_id === myId()))); cs.forEach((choice) => votes.push({ poll_id: pid, member_id: myId(), choice })); },
    applyRecruit: async (rid, role, note) => { apps.push({ recruit_id: rid, member_id: myId(), role, note, status: '지원', created_at: stamp() }); },
    setApp: async (rid, mid, status) => { apps.find((x) => x.recruit_id === rid && x.member_id === mid).status = status; },
    unapply: async (rid) => { apps.splice(apps.findIndex((x) => x.recruit_id === rid && x.member_id === myId()), 1); },
  };
} else {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/+esm');
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  api = {
    session: async () => (await sb.auth.getSession()).data.session?.user || null,
    sendCode: async (email) => ok(await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true } })),
    verify: async (email, token) => ok(await sb.auth.verifyOtp({ email, token, type: 'email' })),
    signOut: () => sb.auth.signOut(),
    signInPw: async (email, password) => ok(await sb.auth.signInWithPassword({ email, password })),
    setPw: async (password) => { const d = ok(await sb.auth.updateUser({ password, data: { has_password: true } })); user = d.user; },
    // 관리자는 명부 전체를 읽으므로 반드시 내 user_id 로 거른다(교훈: maybeSingle 다중 행 오류)
    myRow: async () => { const uid = (await sb.auth.getSession()).data.session?.user.id; return ok(await sb.from('members').select('*').eq('user_id', uid).maybeSingle()); },
    apply: async (r) => ok(await sb.from('members').insert({ ...r, email: (await api.session()).email })),
    saveMe: async (id, p) => ok(await sb.from('members').update(p).eq('id', id)),
    list: async () => ok(await sb.from('members').select('*').order('created_at', { ascending: false }).range(0, 4999)),
    get: async (id) => ok(await sb.from('members').select('*').eq('id', id).single()),
    save: async (id, p) => ok(await sb.from('members').update(p).eq('id', id)),
    people: async () => ok(await sb.from('people').select('*').range(0, 4999)),
    notices: async () => ok(await sb.from('notices').select('*').order('created_at', { ascending: false }).limit(200)),
    addNotice: async (p) => ok(await sb.from('notices').insert(p)),
    delNotice: async (id) => ok(await sb.from('notices').delete().eq('id', id)),
    saveNotice: async (id, p) => ok(await sb.from('notices').update(p).eq('id', id)),
    events: async () => ok(await sb.from('events').select('*').order('starts_at').limit(500)),
    addEvent: async (p) => ok(await sb.from('events').insert(p)),
    delEvent: async (id) => ok(await sb.from('events').delete().eq('id', id)),
    saveEvent: async (id, p) => ok(await sb.from('events').update(p).eq('id', id)),
    contests: async () => ok(await sb.from('contests').select('*').order('deadline').limit(500)),
    addContest: async (p) => ok(await sb.from('contests').insert(p).select().single()),
    delContest: async (id) => ok(await sb.from('contests').delete().eq('id', id)),
    joins: async () => ok(await sb.from('contest_joins').select('contest_id,member_id').range(0, 4999)),
    join: async (cid) => ok(await sb.from('contest_joins').insert({ contest_id: cid })),
    unjoin: async (cid) => ok(await sb.from('contest_joins').delete().eq('contest_id', cid).eq('member_id', me.id)),
    recruits: async () => ok(await sb.from('recruits').select('*').order('created_at', { ascending: false }).limit(500)),
    addRecruit: async (p) => ok(await sb.from('recruits').insert(p).select().single()),
    saveRecruit: async (id, p) => ok(await sb.from('recruits').update(p).eq('id', id)),
    delRecruit: async (id) => ok(await sb.from('recruits').delete().eq('id', id)),
    apps: async () => ok(await sb.from('recruit_apps').select('*').range(0, 4999)),
    talks: async () => ok(await sb.from('talks').select('*').order('created_at', { ascending: false }).limit(100)),
    addTalk: async (p) => ok(await sb.from('talks').insert(p)),
    delTalk: async (id) => ok(await sb.from('talks').delete().eq('id', id)),
    savePush: async (j) => ok(await sb.from('push_subs').upsert({ endpoint: j.endpoint, sub: j })),
    removePush: async (endpoint) => ok(await sb.from('push_subs').delete().eq('endpoint', endpoint)),
    albums: async () => ok(await sb.from('albums').select('*').order('created_at', { ascending: false }).limit(500)),
    addAlbum: async (p) => ok(await sb.from('albums').insert(p).select().single()),
    // 파일 지우기는 부원 누구나 되므로, 표에서 실제로 지워진 줄(권한 통과)의 파일만 지운다
    delAlbum: async (id) => { const ps = ok(await sb.from('photos').select('path').eq('album_id', id)); if (ok(await sb.from('albums').delete().eq('id', id).select('id')).length && ps.length) ok(await sb.storage.from('photos').remove(ps.flatMap((x) => [x.path, thumb(x.path)]))); },
    photos: async () => ok(await sb.from('photos').select('*').order('created_at').range(0, 9999)),
    addPhoto: async (album_id, big, small) => {
      const path = `${album_id}/${crypto.randomUUID()}.jpg`, st = sb.storage.from('photos');
      ok(await st.upload(path, big, { contentType: 'image/jpeg' })); ok(await st.upload(thumb(path), small, { contentType: 'image/jpeg' }));
      ok(await sb.from('photos').insert({ album_id, path }));
    },
    delPhoto: async (x) => { if (ok(await sb.from('photos').delete().eq('id', x.id).select('id')).length) ok(await sb.storage.from('photos').remove([x.path, thumb(x.path)])); },
    urls: async (paths) => paths.length ? Object.fromEntries(ok(await sb.storage.from('photos').createSignedUrls(paths, 3600)).map((u) => [u.path, u.signedUrl])) : {},
    polls: async () => ok(await sb.from('polls').select('*').order('created_at', { ascending: false }).limit(200)),
    addPoll: async (p) => ok(await sb.from('polls').insert(p)),
    savePoll: async (id, p) => ok(await sb.from('polls').update(p).eq('id', id)),
    delPoll: async (id) => ok(await sb.from('polls').delete().eq('id', id)),
    votes: async () => ok(await sb.from('poll_votes').select('poll_id,member_id,choice').range(0, 9999)),
    vote: async (pid, cs) => { ok(await sb.from('poll_votes').delete().eq('poll_id', pid).eq('member_id', me.id)); if (cs.length) ok(await sb.from('poll_votes').insert(cs.map((choice) => ({ poll_id: pid, choice })))); },
    applyRecruit: async (rid, role, note) => ok(await sb.from('recruit_apps').insert({ recruit_id: rid, role, note })),
    setApp: async (rid, mid, status) => ok(await sb.from('recruit_apps').update({ status }).eq('recruit_id', rid).eq('member_id', mid)),
    unapply: async (rid) => ok(await sb.from('recruit_apps').delete().eq('recruit_id', rid).eq('member_id', me.id)),
  };
}

// ---------- 상태와 라우터 ----------
let user = null, me = null;   // user: 로그인 계정, me: 명부의 내 줄
const isAdmin = () => ['admin', 'owner'].includes(me?.role) && me?.status === 'active';
const isOwner = () => me?.role === 'owner' && me?.status === 'active';
const active = () => me?.status === 'active';
const hasPw = () => !!user?.user_metadata?.has_password;
async function load() { user = await api.session(); me = user ? await api.myRow() : null; }
let people = {};   // id → {name, entry_year, …} (부원끼리 보이는 정보만)
async function loadPeople() { people = Object.fromEntries((await api.people()).map((p) => [p.id, p])); }
const pname = (id) => people[id]?.name || '(나간 부원)';

const TABS = [['#/', '홈', 'home'], ['#/c', '공모전', 'trophy'], ['#/photos', '사진', 'image'], ['#/talk', '소통', 'chat'], ['#/me', '내 정보', 'user']];
function tabs() {
  const h = location.hash || '#/', el = $('#tabs');
  el.hidden = !active();
  if (el.hidden) return;
  const cur = TABS.slice(1).find(([href]) => h.startsWith(href) || (href === '#/c' && h.startsWith('#/r')) || (href === '#/me' && h.startsWith('#/admin')))?.[0] || '#/';
  el.innerHTML = TABS.map(([href, t, k]) => `<a href="${href}" class="${href === cur ? 'on' : ''}" ${href === cur ? 'aria-current="page"' : ''}><i>${ic(k)}</i>${t}</a>`).join('');
}
const top = (title, right = '') => `<div class="top"><h1 style="margin:0">${title}</h1>${right}</div>`;
const backTop = (href, title) => `<div class="top"><a class="round" href="${href}" aria-label="뒤로">${ic('back')}</a><b style="flex:1;margin-left:10px;font-size:17px">${title}</b></div>`;

async function route() {
  scrollTo(0, 0); $('#lb')?.remove();
  try { await page(); }   // await 해야 화면 함수의 오류가 아래 catch 로 온다
  catch (e) { console.error(e); view.innerHTML = `<h1>문제가 생겼습니다</h1><p class="err">${esc(e.message)}</p><p><a class="btn ghost" href="#/">처음으로</a></p>`; }
  finally { tabs(); }
}
async function page() {
  const h = location.hash || '#/';
  {
    if (h === '#/privacy') return privacyPage();
    if (h === '#/app') return guidePage();
    if (!user) return h === '#/login' ? pwLoginPage() : loginPage();
    if (h === '#/login') { location.replace('#/'); return; }
    if (h === '#/password') return pwForm(hasPw());
    if (!me) return applyForm(null);
    if (h === '#/edit') return applyForm(me);
    if (!active()) return waitPage();
    if (!hasPw()) return pwForm(false);
    await loadPeople();
    const [, a, b] = h.split('/');
    if (a === 'n') return b === 'new' && isAdmin() ? noticeForm() : h.split('/')[3] === 'edit' && isAdmin() ? noticeForm(b) : noticePage(b);
    if (a === 'events') return b && isAdmin() ? eventForm(b === 'new' ? null : b) : eventsPage();
    if (a === 'c') return b === 'new' ? contestForm() : b === 'r' || b === 'mine' ? contestsPage(b) : b ? contestPage(b) : contestsPage('');
    if (a === 'r') return b?.startsWith('new') ? recruitForm(new URLSearchParams(h.split('?')[1]).get('c')) : recruitPage(b);
    if (a === 'photos') return b === 'new' ? albumForm() : b ? albumPage(b) : photosPage();
    if (a === 'talk') return b === 'poll' ? (h.split('/')[3] === 'new' ? pollForm() : pollsPage(h.split('/')[3])) : talkPage();
    if (a === 'me') return mePage();
    if (a === 'admin' && isAdmin()) return b === 'list' ? roster() : b === 'm' ? memberEdit(h.split('/')[3]) : approvals();
    return home();
  }
}
addEventListener('hashchange', route);
const go = (h) => { if (location.hash === h) route(); else location.hash = h; };

// ---------- 가입: 이메일 → 6자리 인증번호. 승인 뒤에는 이메일 + 비밀번호로 로그인 ----------
const INTRO = `<div class="intro">${MARK}<div class="name han">風流</div><div class="en">PUNGLYU</div>
  <p>영상·드론 촬영 동아리 <b>풍류</b>의 부원 앱입니다.<br>공모전 정보와 팀원 모집, 공지와 일정을 함께 봅니다.</p></div>`;
const OTP_KEY = 'punglyu-otp';
function loginPage() {
  // 아이폰 홈 화면 앱은 메일 앱 다녀오면 처음으로 돌아감 → 30분 안이면 인증번호 화면 유지(교훈)
  try { const p = JSON.parse(localStorage.getItem(OTP_KEY)); if (p && Date.now() - p.t < 30 * 60e3) return codePage(p.email); } catch {}
  view.innerHTML = `${INTRO}
    <form class="form card" id="f"><label>개인 이메일<input type="email" name="email" required autocomplete="email" inputmode="email" placeholder="example@gmail.com"></label>
    <p class="small muted" style="margin-top:-6px">학교 메일(ac.kr)은 졸업하면 사라져서 받지 않습니다. 지메일·네이버 등 <b>개인 메일</b>을 써 주세요.</p>
    <p class="err" id="msg" role="alert"></p><button class="btn full" id="go">인증번호 받기</button></form>
    <p class="muted small" style="text-align:center">가입 승인을 받으셨나요? <a href="#/login"><b>비밀번호로 로그인</b></a></p>
    <p class="muted small" style="text-align:center"><a href="#/app">처음이세요? <b>가입·설치 안내 보기</b></a></p>`;
  const f = $('#f');
  f.onsubmit = async (e) => {
    e.preventDefault();
    const email = f.email.value.trim().toLowerCase();
    if (isSchoolMail(email)) { $('#msg').textContent = '학교 메일 대신 개인 메일(지메일·네이버 등)을 써 주세요.'; return; }
    $('#go').disabled = true; $('#msg').textContent = '';
    try { await api.sendCode(email); localStorage.setItem(OTP_KEY, JSON.stringify({ email, t: Date.now() })); codePage(email); }
    catch (err) { $('#go').disabled = false; $('#msg').textContent = /rate|seconds|limit/i.test(err.message) ? '잠시 후(1분 뒤) 다시 눌러 주세요.' : '보내지 못했습니다. 이메일 주소를 확인해 주세요.'; }
  };
}
function codePage(email) {
  view.innerHTML = `${INTRO}<form class="form card" id="f">
    <p><b>${esc(email)}</b> 로 6자리 번호를 보냈습니다. 안 보이면 스팸함도 확인해 주세요.</p>
    <p class="small muted">메일을 여러 통 받으셨으면 <b>가장 마지막 메일</b>의 번호만 맞습니다.</p>
    <label>인증번호<input name="code" required inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,8}" maxlength="8" class="otp"></label>
    <p class="err" id="msg" role="alert"></p><button class="btn full" id="go">확인</button>
    <p class="small muted" style="margin:12px 0 0"><a href="#/" id="back">이메일 다시 쓰기</a></p></form>`;
  const f = $('#f'); f.code.focus();
  $('#back').onclick = (e) => { e.preventDefault(); localStorage.removeItem(OTP_KEY); loginPage(); };
  f.onsubmit = async (e) => {
    e.preventDefault(); $('#go').disabled = true;
    try { await api.verify(email, f.code.value.trim()); }
    catch { $('#go').disabled = false; $('#msg').textContent = '번호가 맞지 않거나 시간이 지났습니다. 다시 받아 주세요.'; return; }
    localStorage.removeItem(OTP_KEY);
    try { await load(); } catch (err) { $('#msg').textContent = '들어오기는 했으나 정보를 불러오지 못했습니다: ' + err.message; return; }
    go(active() && !hasPw() ? '#/password' : '#/');
  };
}
function pwLoginPage() {
  view.innerHTML = `${INTRO}<form class="form card" id="f">
    <label>이메일<input type="email" name="email" required autocomplete="username" inputmode="email"></label>
    <label>비밀번호<input type="password" name="password" required autocomplete="current-password"></label>
    <p class="err" id="msg" role="alert"></p><button class="btn full" id="go">로그인</button></form>
    <div class="card"><b>처음이거나 비밀번호를 잊으셨나요?</b>
      <p class="small muted" style="margin:6px 0 12px">이메일로 <b>6자리 인증번호</b>를 받아 들어온 뒤 비밀번호를 정하면 됩니다.</p>
      <a class="btn ghost" href="#/">인증번호로 들어가기</a></div>`;
  const f = $('#f');
  f.onsubmit = async (e) => {
    e.preventDefault(); $('#go').disabled = true; $('#msg').textContent = '';
    try { await api.signInPw(f.email.value.trim().toLowerCase(), f.password.value); await load(); go('#/'); }
    catch (err) { $('#go').disabled = false; $('#msg').textContent = /invalid/i.test(err.message) ? '이메일 또는 비밀번호가 맞지 않습니다.' : '로그인하지 못했습니다. 잠시 후 다시 해 주세요.'; }
  };
}
const pwProblem = (pw, pw2) => pw.length < 8 ? '8자 이상으로 정해 주세요.' : !/[A-Za-z가-힣]/.test(pw) || !/\d/.test(pw) ? '글자와 숫자를 함께 넣어 주세요.'
  : /^(.)\1+$/.test(pw) || /^(?:12345678|password1|qwerty12)/i.test(pw) ? '너무 쉬운 비밀번호입니다.' : pw !== pw2 ? '두 번 넣은 비밀번호가 다릅니다.' : '';
function pwForm(change) {
  view.innerHTML = `${change ? backTop('#/me', '비밀번호 바꾸기') : '<h1>비밀번호 만들기</h1>'}
    <p class="muted">가입이 승인되었습니다. 다음부터는 <b>${esc(user.email)}</b>과 이 비밀번호로 로그인합니다.</p>
    <form class="form card" id="f"><input type="email" name="username" value="${esc(user.email)}" autocomplete="username" hidden>
    <label>새 비밀번호 <span class="opt">8자 이상, 글자+숫자</span><input type="password" name="pw" required minlength="8" autocomplete="new-password"></label>
    <label>한 번 더<input type="password" name="pw2" required minlength="8" autocomplete="new-password"></label>
    <p class="err" id="msg" role="alert"></p><button class="btn full" id="go">저장</button></form>`;
  const f = $('#f');
  f.onsubmit = async (e) => {
    e.preventDefault();
    const problem = pwProblem(f.pw.value, f.pw2.value);
    if (problem) { $('#msg').textContent = problem; return; }
    $('#go').disabled = true;
    try { await api.setPw(f.pw.value); if (!user.user_metadata?.has_password) user = await api.session(); toast('비밀번호를 저장했습니다'); go('#/'); }
    catch (err) { $('#go').disabled = false; $('#msg').textContent = /different|same/i.test(err.message) ? '지금 비밀번호와 다른 것으로 정해 주세요.' : '저장하지 못했습니다: ' + err.message; }
  };
}

// ---------- 가입 신청서 / 내 정보 고치기 ----------
const thisYear = new Date().getFullYear();
function applyForm(row) {
  const first = !row, r = row || { entry_year: thisYear, school_status: '재학' };
  view.innerHTML = `${first ? `${INTRO}<h1>가입 신청</h1>` : backTop('#/me', '내 정보 고치기')}
    <form class="form card" id="f">
      ${first ? `<p class="small muted">이메일 <b>${esc(user.email)}</b> · 신청하면 관리자 확인 뒤 승인됩니다.</p>` : ''}
      <div class="row2"><label>이름<input name="name" required maxlength="40" value="${esc(r.name)}" autocomplete="name"></label>
      <label>학번<input name="student_no" required maxlength="20" inputmode="numeric" value="${esc(r.student_no)}"></label></div>
      <div class="row2"><label>입부 연도 <span class="opt">기수</span><select name="entry_year">${Array.from({ length: thisYear - 1999 }, (_, i) => thisYear + 1 - i).map((y) => `<option ${y === +r.entry_year ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
      <label>휴대전화<input name="phone" required maxlength="20" inputmode="tel" value="${esc(r.phone)}" autocomplete="tel" placeholder="010-0000-0000"></label></div>
      <fieldset style="border:0;padding:0;margin:0 0 14px"><legend style="font-size:14px;font-weight:700">재학 구분</legend>
        <div class="choices">${SCHOOL.map((s) => `<label><input type="radio" name="school_status" value="${s}" ${s === r.school_status ? 'checked' : ''}><span>${s}</span></label>`).join('')}</div></fieldset>
      ${first ? `<label>남기실 말 <span class="opt">선택</span><textarea name="apply_note" maxlength="500" style="min-height:70px"></textarea></label>
      <div class="agree"><b>개인정보 수집·이용 동의</b>${PRIVACY}
        <label class="check"><input type="checkbox" name="privacy" required>[필수] 위 내용에 동의합니다.</label></div>` : ''}
      <p class="err" id="msg" role="alert"></p>
      <button class="btn full" id="go">${first ? '가입 신청' : '저장'}</button>
    </form>`;
  const f = $('#f');
  f.onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(f), p = { name: fd.get('name').trim(), student_no: fd.get('student_no').trim(), entry_year: +fd.get('entry_year'), phone: fd.get('phone').trim(), school_status: fd.get('school_status') };
    $('#go').disabled = true;
    try {
      if (first) await api.apply({ ...p, apply_note: (fd.get('apply_note') || '').trim(), privacy_agreed_at: new Date().toISOString() });
      else await api.saveMe(r.id, p);
      me = await api.myRow();
      toast(first ? '가입 신청을 받았습니다' : '저장했습니다'); go(first ? '#/' : '#/me');
    } catch (err) { $('#go').disabled = false; $('#msg').textContent = '저장하지 못했습니다: ' + err.message; }
  };
}
function waitPage() {
  const m = { pending: ['가입 신청을 받았습니다', '관리자(지도교수·회장)가 확인한 뒤 승인합니다. 승인되면 이 화면이 바뀝니다.'], rejected: ['가입이 승인되지 않았습니다', '궁금한 점은 회장에게 문의해 주세요.'], inactive: ['비활동 부원입니다', '다시 활동하려면 회장에게 문의해 주세요.'] }[me.status];
  view.innerHTML = `${INTRO}<div class="card status"><span class="dot"></span><div><b>${m[0]}</b><p class="small muted" style="margin:0">${m[1]}</p></div></div>
    <div class="card"><dl class="kv"><dt>이름</dt><dd>${esc(me.name)}</dd><dt>입부</dt><dd>${esc(me.entry_year)} · ${esc(me.school_status)}</dd><dt>이메일</dt><dd>${esc(me.email)}</dd></dl>
    ${me.status === 'pending' ? '<p style="margin:14px 0 0"><a class="btn ghost sm" href="#/edit">신청 내용 고치기</a></p>' : ''}</div>
    <p style="text-align:center"><button class="btn ghost sm" id="out">로그아웃</button></p>`;
  $('#out').onclick = signOut;
}
async function signOut() { await api.signOut(); user = me = null; go('#/'); }

// ---------- 홈: 다가오는 일정 · 공지 · 이번 달 일정 ----------
async function home() {
  const soft = (pr) => pr.catch((e) => { console.error(e); return []; });   // 소통·투표가 안 돼도 홈은 뜨게
  const [ns, evs, ts, pls, vts] = await Promise.all([api.notices(), api.events(), soft(api.talks()), soft(api.polls()), soft(api.votes())]);
  const openPolls = pls.filter(pollOpen).sort((a, b) => b.created_at.localeCompare(a.created_at));   // 진행 중인 투표는 공지 맨 위에
  const voted = (p) => vts.some((v) => v.poll_id === p.id && v.member_id === me.id);   // 소통이 안 돼도 홈은 뜨게
  const now = new Date(), month = ymd(now).slice(0, 7);
  const next = evs.filter((e) => new Date(e.starts_at) >= now).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const thisMonth = next.filter((e) => ymd(e.starts_at).slice(0, 7) === month);
  ns.sort((a, b) => b.pinned - a.pinned || b.created_at.localeCompare(a.created_at));
  const n = next[0];
  const askPush = 'PushManager' in window && Notification.permission === 'default';   // 아직 알림을 안 켠 부원에게 한 줄
  view.innerHTML = `<div class="top"><a href="#/" class="brand">${MARK}<span class="han">風流</span><small>PUNGLYU</small></a></div>
    ${askPush ? '<a class="card" href="#/me" style="display:block;text-decoration:none;color:inherit;background:var(--yellow)"><b>새 글 알림 켜기 →</b><div class="small">공지·일정·투표가 올라오면 휴대폰으로 알려 드립니다. 내 정보에서 켜 주세요.</div></a>' : ''}
    ${talkBox()}${ts.slice(0, 2).map(postCard).join('')}<p class="small" style="margin:-2px 0 18px;text-align:right"><a href="#/talk">소통 더 보기 →</a></p>
    ${n ? `<a class="hero" href="#/events" style="display:block;text-decoration:none"><img class="bg" src="logo.svg" alt="">
      <div class="k">다가오는 ${esc(n.kind)}</div><div class="t">${esc(n.title)}</div><div class="m">${when(n.starts_at)}${n.place ? ' · ' + esc(n.place) : ''}</div></a>`
    : `<div class="hero none"><div class="k">다가오는 일정</div><div class="m muted" style="margin-top:6px">아직 잡힌 일정이 없습니다.</div></div>`}
    <h2>공지 ${isAdmin() ? `<a href="#/n/new">${ic('plus', 'sm')} 쓰기</a>` : ''}</h2>
    <div class="list">${openPolls.map((p) => `<a class="row" href="#/talk/poll/${p.id}"><span class="pin vote">투표</span><span class="tt">${esc(p.title)}</span>${voted(p) ? '<span class="dt">참여함</span>' : '<span class="dday hot">투표하기</span>'}</a>`).join('')}${ns.slice(0, 5).map((x) => `<a class="row" href="#/n/${x.id}">${x.pinned ? '<span class="pin">고정</span>' : ''}<span class="tt">${esc(x.title)}</span><span class="dt">${md(x.created_at)}</span></a>`).join('') || (openPolls.length ? '' : '<div class="empty">공지가 없습니다.</div>')}</div>
    <h2>이번 달 일정 <a href="#/events">연간 일정 →</a></h2>
    <div class="list">${thisMonth.map((e) => evRow(e)).join('') || '<div class="empty">이번 달 남은 일정이 없습니다.</div>'}</div>`;
  bindTalk(home);
}
const evRow = (e, del) => { const x = new Date(e.starts_at); return `<div class="row"><div class="date"><b>${x.getDate()}</b><small>${WD[x.getDay()]}</small></div><div class="tt">${esc(e.title)}<div class="small muted" style="font-weight:400">${when(e.starts_at).replace(/^\d+월 \d+일\(.\) /, '')}${e.place ? ' · ' + esc(e.place) : ''}</div></div><span class="tag">${esc(e.kind)}</span>${del && isAdmin() ? `<a class="btn ghost sm" href="#/events/${e.id}" aria-label="${esc(e.title)} 고치기">고치기</a><button class="btn ghost sm" data-del-ev="${e.id}" aria-label="${esc(e.title)} 지우기">지우기</button>` : ''}</div>`; };

async function noticePage(id) {
  const x = (await api.notices()).find((n) => n.id === id);
  if (!x) { view.innerHTML = backTop('#/', '공지') + '<div class="card empty">지워졌거나 없는 공지입니다.</div>'; return; }
  view.innerHTML = `${backTop('#/', '공지')}<div class="card">${x.pinned ? '<span class="pin">고정</span>' : ''}<h1 style="margin:8px 0 4px">${esc(x.title)}</h1>
    <p class="small muted">${day(x.created_at)}</p><div class="body-text">${esc(x.body)}</div></div>
    ${isAdmin() ? `<div style="display:flex;gap:8px"><a class="btn ghost sm" href="#/n/${x.id}/edit">공지 고치기</a><button class="btn danger sm" id="del">공지 지우기</button></div>` : ''}`;
  if (isAdmin()) $('#del').onclick = async () => { if (!confirm('이 공지를 지울까요?')) return; await api.delNotice(id); toast('지웠습니다'); go('#/'); };
}
async function noticeForm(id) {
  const x = id ? (await api.notices()).find((n) => n.id === id) : null;
  if (id && !x) return go('#/');
  view.innerHTML = `${backTop(id ? '#/n/' + id : '#/', id ? '공지 고치기' : '공지 쓰기')}<form class="form card" id="f">
    <label>제목<input name="title" required maxlength="120"></label>
    <label>내용<textarea name="body" maxlength="5000" rows="8"></textarea></label>
    <label class="check"><input type="checkbox" name="pinned">맨 위에 고정</label>
    <p class="err" id="msg" role="alert"></p><button class="btn full" id="go">${id ? '고친 내용 저장' : '올리기'}</button></form>`;
  const f = $('#f');
  if (x) { f.title.value = x.title; f.body.value = x.body || ''; f.pinned.checked = !!x.pinned; }
  f.onsubmit = async (e) => {
    e.preventDefault(); $('#go').disabled = true;
    const p = { title: f.title.value.trim(), body: f.body.value.trim(), pinned: f.pinned.checked };
    try { if (id) { await api.saveNotice(id, p); toast('고쳤습니다'); go('#/n/' + id); } else { await api.addNotice(p); toast('공지를 올렸습니다'); go('#/'); } }
    catch (err) { $('#go').disabled = false; $('#msg').textContent = '올리지 못했습니다: ' + err.message; }
  };
}

// ---------- 연간 일정 ----------
async function eventsPage() {
  const evs = (await api.events()).filter((e) => ymd(e.starts_at) >= ymd(new Date())).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const byMonth = {};
  for (const e of evs) (byMonth[ymd(e.starts_at).slice(0, 7)] ||= []).push(e);
  view.innerHTML = `${backTop('#/', '연간 일정')}
    ${Object.entries(byMonth).map(([m, list]) => `<h2>${+m.slice(0, 4)}년 ${+m.slice(5)}월</h2><div class="list">${list.map((e) => evRow(e, true)).join('')}</div>`).join('') || '<div class="card empty">앞으로 잡힌 일정이 없습니다.</div>'}
    ${isAdmin() ? `<a class="fab" href="#/events/new">${ic('plus')} 일정 넣기</a>` : ''}`;
  $$('[data-del-ev]').forEach((b) => b.onclick = async () => { if (!confirm('이 일정을 지울까요?')) return; await api.delEvent(b.dataset.delEv); toast('지웠습니다'); eventsPage(); });
}
async function eventForm(id) {
  const x = id ? (await api.events()).find((e) => e.id === id) : null;
  if (id && !x) return go('#/events');
  view.innerHTML = `${backTop('#/events', id ? '일정 고치기' : '일정 넣기')}<form class="form card" id="f">
    <label>이름<input name="title" required maxlength="120" placeholder="한강 야경 드론 출사"></label>
    <label>날짜·시각<input type="datetime-local" name="starts_at" required></label>
    <label>장소 <span class="opt">선택</span><input name="place" maxlength="120"></label>
    <fieldset style="border:0;padding:0;margin:0 0 14px"><legend style="font-size:14px;font-weight:700">종류</legend>
      <div class="choices">${KINDS.map((k, i) => `<label><input type="radio" name="kind" value="${k}" ${i ? '' : 'checked'}><span>${k}</span></label>`).join('')}</div></fieldset>
    <p class="err" id="msg" role="alert"></p><button class="btn full" id="go">${id ? '고친 내용 저장' : '넣기'}</button></form>`;
  const f = $('#f');
  if (x) { const d = new Date(x.starts_at); f.title.value = x.title; f.starts_at.value = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); f.place.value = x.place || ''; f.kind.value = x.kind; }
  f.onsubmit = async (e) => {
    e.preventDefault(); $('#go').disabled = true;
    const p = { title: f.title.value.trim(), starts_at: new Date(f.starts_at.value).toISOString(), place: f.place.value.trim(), kind: f.kind.value };
    try { if (id) { await api.saveEvent(id, p); toast('고쳤습니다'); } else { await api.addEvent(p); toast('일정을 넣었습니다'); } go('#/events'); }
    catch (err) { $('#go').disabled = false; $('#msg').textContent = '넣지 못했습니다: ' + err.message; }
  };
}

// ---------- 공모전 · 팀원 모집 ----------
const dotsOf = (ids) => `<span class="dots">${ids.slice(0, 4).map((id, i) => `<i class="${i ? '' : 'y'}">${esc(nick(pname(id)))}</i>`).join('')}</span>`;
const teamOf = (r, apps) => [r.author_id, ...apps.filter((a) => a.recruit_id === r.id && a.status === '함께함').map((a) => a.member_id)];
const filled = (r, apps) => new Set(apps.filter((a) => a.recruit_id === r.id && a.status === '함께함').map((a) => a.role));
function contestCard(c, joins) {
  const ids = joins.filter((j) => j.contest_id === c.id).map((j) => j.member_id), mine = ids.includes(me.id);
  return `<a class="cn" href="#/c/${c.id}"><div class="h">${ddayTag(c.deadline)}<span class="tag">${esc(c.field)}</span>${c.solo ? '<span class="tag g">개인전</span>' : ''}</div>
    <b>${esc(c.title)}</b><div class="org">${esc([c.organizer, c.prize].filter(Boolean).join(' · ')) || '&nbsp;'}</div>
    <div class="team">${ids.length ? dotsOf(ids) : ''}<small>${c.solo ? '<span class="muted">정보 공유</span>' : ids.length ? `${ids.length}명 함께` : '<span class="muted">아직 함께하는 사람 없음</span>'}</small>
    ${c.solo ? '' : `<span class="btn sm ${mine ? 'ghost' : ''}">${mine ? '함께하는 중' : '함께하기'}</span>`}</div></a>`;
}
function recruitCard(r, apps, contests) {
  const c = contests.find((x) => x.id === r.contest_id), team = teamOf(r, apps), done = filled(r, apps);
  return `<a class="cn" href="#/r/${r.id}"><div class="org" style="margin:0 0 4px">${c ? esc(c.title) + ' · ' + (dday(c.deadline) < 0 ? '마감' : '마감 D-' + dday(c.deadline)) : '자유 작품'}</div>
    <b>${esc(r.title)}</b>
    <div class="roles">${r.roles.map((x) => `<span class="role ${done.has(x) ? 'full' : ''}">${roleIc(x)}${esc(x)}</span>`).join('')}</div>
    <div class="team"><span class="av ${r.author_id === me.id ? 'y' : ''}">${esc(nick(pname(r.author_id)))}</span><small style="font-weight:500">${esc(pname(r.author_id))} · ${people[r.author_id]?.entry_year || ''} 입부 · ${team.length}/${r.roles.length + 1}명</small>
    ${r.closed ? '<span class="tag g">모집 끝</span>' : '<span class="btn sm">보기</span>'}</div></a>`;
}
async function contestsPage(tab) {
  const [cs, joins, rs, apps] = await Promise.all([api.contests(), api.joins(), api.recruits(), api.apps()]);
  const open = cs.filter((c) => dday(c.deadline) >= 0).sort((a, b) => a.deadline.localeCompare(b.deadline));
  let body;
  if (tab === 'r') body = rs.filter((r) => !r.closed).map((r) => recruitCard(r, apps, cs)).join('') || '<div class="card empty">지금 모집 중인 팀이 없습니다. 오른쪽 아래 버튼으로 먼저 모아 보세요.</div>';
  else if (tab === 'mine') {
    const jc = cs.filter((c) => joins.some((j) => j.contest_id === c.id && j.member_id === me.id));
    const mr = rs.filter((r) => r.author_id === me.id || apps.some((a) => a.recruit_id === r.id && a.member_id === me.id));
    body = `<h2>함께하는 공모전</h2>${jc.map((c) => contestCard(c, joins)).join('') || '<div class="card empty">아직 없습니다.</div>'}
      <h2>내 모집글 · 지원한 팀</h2>${mr.map((r) => recruitCard(r, apps, cs)).join('') || '<div class="card empty">아직 없습니다.</div>'}`;
  } else body = open.map((c) => contestCard(c, joins)).join('') || '<div class="card empty">등록된 공모전이 없습니다. 아는 공모전을 올려 주세요.</div>';
  view.innerHTML = `${top('공모전')}
    <nav class="seg"><a href="#/c" class="${tab ? '' : 'on'}">공모전</a><a href="#/c/r" class="${tab === 'r' ? 'on' : ''}">팀원 모집</a><a href="#/c/mine" class="${tab === 'mine' ? 'on' : ''}">내 참여</a></nav>
    ${body}
    ${tab === 'mine' ? '' : `<a class="fab" href="${tab === 'r' ? '#/r/new' : '#/c/new'}">${ic('plus')} ${tab === 'r' ? '모집글 쓰기' : '공모전 올리기'}</a>`}`;
}
async function contestPage(id) {
  const [cs, joins, rs, apps] = await Promise.all([api.contests(), api.joins(), api.recruits(), api.apps()]);
  const c = cs.find((x) => x.id === id);
  if (!c) { view.innerHTML = backTop('#/c', '공모전') + '<div class="card empty">지워졌거나 없는 공모전입니다.</div>'; return; }
  const ids = joins.filter((j) => j.contest_id === id).map((j) => j.member_id), mine = ids.includes(me.id), canEdit = c.author_id === me.id || isAdmin();
  const teams = rs.filter((r) => r.contest_id === id);
  view.innerHTML = `${backTop('#/c', '공모전')}
    <div class="card"><div class="cn" style="padding:0;margin:0"><div class="h">${ddayTag(c.deadline)}<span class="tag">${esc(c.field)}</span>${c.solo ? '<span class="tag g">개인전</span>' : ''}</div></div>
      <h1 style="margin:6px 0 10px">${esc(c.title)}</h1>
      <dl class="kv"><dt>주최</dt><dd>${esc(c.organizer) || '-'}</dd><dt>마감</dt><dd>${day(c.deadline + 'T00:00:00')}</dd>${c.prize ? `<dt>상</dt><dd>${esc(c.prize)}</dd>` : ''}<dt>올린 사람</dt><dd>${esc(pname(c.author_id))}</dd></dl>
      ${c.note ? `<div class="body-text" style="margin-top:12px">${esc(c.note)}</div>` : ''}
      ${c.url ? `<p style="margin:14px 0 0"><a class="btn ghost sm" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${ic('link', 'sm')} 공모전 안내 보기</a></p>` : ''}</div>
    ${c.solo ? '' : `<h2>함께하는 사람 <span class="more">${ids.length}명</span></h2>
    <div class="card"><div class="team">${ids.length ? dotsOf(ids) : ''}<small style="font-weight:500">${ids.map((x) => esc(pname(x))).join(', ') || '<span class="muted">아직 없습니다</span>'}</small></div>
      <div class="btns" style="margin-top:12px"><button class="btn ${mine ? 'ghost' : 'y'}" id="join">${mine ? '함께하기 그만두기' : '함께하기'}</button><a class="btn ghost" href="#/r/new?c=${c.id}">팀원 모집글 쓰기</a></div></div>
    <h2>이 공모전 팀원 모집</h2>${teams.map((r) => recruitCard(r, apps, cs)).join('') || '<div class="card empty">아직 모집글이 없습니다.</div>'}`}
    ${canEdit ? '<button class="btn danger sm" id="del">공모전 지우기</button>' : ''}`;
  $('#join')?.addEventListener('click', async (e) => {
    e.target.disabled = true;
    try { mine ? await api.unjoin(id) : await api.join(id); toast(mine ? '그만두었습니다' : '함께합니다'); contestPage(id); }
    catch (err) { e.target.disabled = false; toast('하지 못했습니다: ' + err.message); }
  });
  $('#del')?.addEventListener('click', async () => { if (!confirm('이 공모전을 지울까요? 함께하기 표시도 함께 지워집니다.')) return; await api.delContest(id); toast('지웠습니다'); go('#/c'); });
}
function contestForm() {
  view.innerHTML = `${backTop('#/c', '공모전 올리기')}<form class="form card" id="f">
    <label>공모전 이름<input name="title" required maxlength="120"></label>
    <div class="row2"><label>주최<input name="organizer" maxlength="80"></label><label>마감일<input type="date" name="deadline" required min="${ymd(new Date())}"></label></div>
    <fieldset style="border:0;padding:0;margin:0 0 14px"><legend style="font-size:14px;font-weight:700">분야</legend>
      <div class="choices">${FIELDS.map((k, i) => `<label><input type="radio" name="field" value="${k}" ${i ? '' : 'checked'}><span>${k}</span></label>`).join('')}</div></fieldset>
    <label>상금·상 <span class="opt">선택</span><input name="prize" maxlength="80" placeholder="대상 300만원"></label>
    <label>안내 주소 <span class="opt">선택</span><input type="url" name="url" maxlength="500" placeholder="https://"></label>
    <label>메모 <span class="opt">선택 · 주제, 분량, 제출 방법 등</span><textarea name="note" maxlength="2000"></textarea></label>
    <label class="check"><input type="checkbox" name="solo">개인전이라 팀은 필요 없음 (정보만 공유)</label>
    <p class="err" id="msg" role="alert"></p><button class="btn full" id="go">올리기</button></form>`;
  const f = $('#f');
  f.onsubmit = async (e) => {
    e.preventDefault(); $('#go').disabled = true;
    try {
      const c = await api.addContest({ title: f.title.value.trim(), organizer: f.organizer.value.trim(), deadline: f.deadline.value, field: f.field.value, prize: f.prize.value.trim(), url: f.url.value.trim(), note: f.note.value.trim(), solo: f.solo.checked });
      toast('공모전을 올렸습니다'); go('#/c/' + c.id);
    } catch (err) { $('#go').disabled = false; $('#msg').textContent = '올리지 못했습니다: ' + err.message; }
  };
}
async function recruitForm(cid) {
  const cs = (await api.contests()).filter((c) => dday(c.deadline) >= 0 && !c.solo);
  view.innerHTML = `${backTop(cid ? '#/c/' + cid : '#/c/r', '팀원 모집글 쓰기')}<form class="form card" id="f">
    <label>어떤 공모전? <select name="contest_id"><option value="">공모전 아님 (자유 작품)</option>${cs.map((c) => `<option value="${c.id}" ${c.id === cid ? 'selected' : ''}>${esc(c.title)} · D-${dday(c.deadline)}</option>`).join('')}</select></label>
    <label>제목<input name="title" required maxlength="120" placeholder="60초 다큐 같이 만들 사람 구해요"></label>
    <label>내용 <span class="opt">무엇을 만들지, 일정, 나는 무엇을 맡는지</span><textarea name="body" maxlength="2000"></textarea></label>
    <fieldset style="border:0;padding:0;margin:0 0 14px"><legend style="font-size:14px;font-weight:700">구하는 역할 <span class="opt">여러 개 고르기 · 같은 역할 2명이면 두 번 넣지 말고 내용에 적어 주세요</span></legend>
      <div class="choices">${ROLES.map(([k, i]) => `<label><input type="checkbox" name="roles" value="${k}"><span>${ic(i, 'sm')}${k}</span></label>`).join('')}</div></fieldset>
    <p class="err" id="msg" role="alert"></p><button class="btn full" id="go">올리기</button></form>`;
  const f = $('#f');
  f.onsubmit = async (e) => {
    e.preventDefault();
    const roles = new FormData(f).getAll('roles');
    if (!roles.length) { $('#msg').textContent = '구하는 역할을 하나 이상 골라 주세요.'; return; }
    $('#go').disabled = true;
    try { const r = await api.addRecruit({ contest_id: f.contest_id.value || null, title: f.title.value.trim(), body: f.body.value.trim(), roles }); toast('모집글을 올렸습니다'); go('#/r/' + r.id); }
    catch (err) { $('#go').disabled = false; $('#msg').textContent = '올리지 못했습니다: ' + err.message; }
  };
}
async function recruitPage(id) {
  const [cs, rs, apps] = await Promise.all([api.contests(), api.recruits(), api.apps()]);
  const r = rs.find((x) => x.id === id);
  if (!r) { view.innerHTML = backTop('#/c/r', '팀원 모집') + '<div class="card empty">지워졌거나 없는 모집글입니다.</div>'; return; }
  const c = cs.find((x) => x.id === r.contest_id), mineR = r.author_id === me.id, boss = mineR || isAdmin();
  const list = apps.filter((a) => a.recruit_id === id), myApp = list.find((a) => a.member_id === me.id), done = filled(r, apps), team = teamOf(r, apps);
  const left = r.roles.filter((x) => !done.has(x));
  view.innerHTML = `${backTop('#/c/r', '팀원 모집')}
    <div class="card"><div class="org small muted">${c ? `<a href="#/c/${c.id}">${esc(c.title)}</a> · ${dday(c.deadline) < 0 ? '마감' : '마감 D-' + dday(c.deadline)}` : '자유 작품'}</div>
      <h1 style="margin:6px 0 8px">${esc(r.title)}</h1>
      <div class="who"><span class="av y">${esc(nick(pname(r.author_id)))}</span><span class="small"><b>${esc(pname(r.author_id))}</b> · ${people[r.author_id]?.entry_year || ''} 입부 · ${day(r.created_at)}</span></div>
      ${r.body ? `<div class="body-text" style="margin-top:12px">${esc(r.body)}</div>` : ''}
      <div class="roles">${r.roles.map((x) => `<span class="role ${done.has(x) ? 'full' : ''}">${roleIc(x)}${esc(x)}</span>`).join('')}</div>
      <p class="small muted" style="margin:0">지금 팀 ${team.length}/${r.roles.length + 1}명: ${team.map((x) => esc(pname(x))).join(', ')}${r.closed ? ' · <b>모집 끝</b>' : ''}</p></div>
    ${boss ? `<h2>지원한 사람 <span class="more">${list.length}명</span></h2><div class="list">${list.map((a) => `<div class="app"><span class="av">${esc(nick(pname(a.member_id)))}</span><div style="flex:1">
        <b>${esc(pname(a.member_id))}</b> <span class="small muted">${people[a.member_id]?.entry_year || ''} 입부 · ${esc(a.role)}</span>${a.note ? `<div class="small">“${esc(a.note)}”</div>` : ''}
        <div class="btns" style="margin-top:8px">${a.status === '지원' ? `<button class="btn sm y" data-ok="${a.member_id}">함께하기</button><button class="btn sm ghost" data-no="${a.member_id}">다음에</button>` : `<span class="tag ${a.status === '함께함' ? 'y' : 'g'}">${a.status}</span>`}</div></div></div>`).join('') || '<div class="empty">아직 지원한 사람이 없습니다.</div>'}</div>
      <div class="btns"><button class="btn ghost sm" id="close">${r.closed ? '다시 모집하기' : '모집 끝내기'}</button><button class="btn danger sm" id="del">모집글 지우기</button></div>`
    : myApp ? `<div class="card"><b>${esc(myApp.role)}</b> 역할로 지원했습니다 · <span class="tag ${myApp.status === '함께함' ? 'y' : 'g'}">${myApp.status === '지원' ? '답을 기다리는 중' : myApp.status}</span>
        ${myApp.status === '지원' ? '<p style="margin:12px 0 0"><button class="btn ghost sm" id="cancel">지원 취소</button></p>' : ''}</div>`
    : r.closed || !left.length ? '<div class="card empty">모집이 끝났습니다.</div>'
    : `<form class="form card" id="f"><b style="display:block;margin-bottom:10px">지원하기</b>
        <fieldset style="border:0;padding:0;margin:0 0 14px"><legend style="font-size:14px;font-weight:700">맡고 싶은 역할</legend>
          <div class="choices">${left.map((x, i) => `<label><input type="radio" name="role" value="${esc(x)}" ${i ? '' : 'checked'}><span>${roleIc(x)}${esc(x)}</span></label>`).join('')}</div></fieldset>
        <label>한마디 <span class="opt">선택 · 해 본 것, 가진 장비 등</span><textarea name="note" maxlength="500" style="min-height:70px"></textarea></label>
        <p class="err" id="msg" role="alert"></p><button class="btn full" id="go">지원하기</button></form>`}`;
  const again = () => recruitPage(id);
  $$('[data-ok],[data-no]').forEach((b) => b.onclick = async () => { b.disabled = true; await api.setApp(id, b.dataset.ok || b.dataset.no, b.dataset.ok ? '함께함' : '다음에'); toast(b.dataset.ok ? '팀에 넣었습니다' : '다음에로 표시했습니다'); again(); });
  $('#close')?.addEventListener('click', async () => { await api.saveRecruit(id, { closed: !r.closed }); again(); });
  $('#del')?.addEventListener('click', async () => { if (!confirm('이 모집글을 지울까요? 지원 기록도 함께 지워집니다.')) return; await api.delRecruit(id); toast('지웠습니다'); go('#/c/r'); });
  $('#cancel')?.addEventListener('click', async () => { if (!confirm('지원을 취소할까요?')) return; await api.unapply(id); again(); });
  const f = $('#f');
  if (f) f.onsubmit = async (e) => {
    e.preventDefault(); $('#go').disabled = true;
    try { await api.applyRecruit(id, f.role.value, f.note.value.trim()); toast('지원했습니다. 글쓴이가 답하면 여기서 보입니다'); again(); }
    catch (err) { $('#go').disabled = false; $('#msg').textContent = '지원하지 못했습니다: ' + err.message; }
  };
}

// ---------- 소통: 오늘의 기분(날씨) + 한마디 ----------
const ago = (d) => { const m = Math.round((Date.now() - new Date(d)) / 60e3); return m < 1 ? '방금' : m < 60 ? `${m}분 전` : m < 1440 ? `${Math.round(m / 60)}시간 전` : md(d); };
const talkBox = () => `<form class="mood" id="tf"><p class="q">오늘 기분은 어때요?</p>
  <div class="moods" role="radiogroup" aria-label="오늘의 기분">${MOODS.map(([k, i]) => `<label><input type="radio" name="mood" value="${k}"><i>${ic(i)}</i><span>${k}</span></label>`).join('')}</div>
  <div class="talk-in"><input name="body" maxlength="300" placeholder="한마디 남기기…" aria-label="한마디"><button class="btn sm" id="tgo">올리기</button></div></form>`;
const postCard = (t) => `<div class="post"><div class="who"><span class="av ${t.member_id === me.id ? 'y' : ''}">${esc(nick(pname(t.member_id)))}</span><b>${esc(pname(t.member_id))}</b>
  <small>${people[t.member_id]?.entry_year || ''} 입부 · ${ago(t.created_at)}</small>${t.mood ? `<span class="md" title="${esc(t.mood)}">${moodIc(t.mood)}</span>` : ''}</div>
  ${t.body ? `<p>${esc(t.body)}</p>` : `<p class="muted">오늘 기분: ${esc(t.mood)}</p>`}
  ${t.member_id === me.id || isAdmin() ? `<p style="margin-top:6px"><button class="btn ghost sm" data-del-talk="${t.id}">지우기</button></p>` : ''}</div>`;
function bindTalk(again) {
  const f = $('#tf');
  f.onsubmit = async (e) => {
    e.preventDefault();
    const mood = f.mood.value || null, body = f.body.value.trim();
    if (!mood && !body) { toast('기분을 고르거나 한마디를 적어 주세요'); return; }
    $('#tgo').disabled = true;
    try { await api.addTalk({ mood, body }); toast('올렸습니다'); again(); }
    catch (err) { $('#tgo').disabled = false; toast('올리지 못했습니다: ' + err.message); }
  };
  $$('[data-del-talk]').forEach((b) => b.onclick = async () => { if (!confirm('이 글을 지울까요?')) return; await api.delTalk(b.dataset.delTalk); toast('지웠습니다'); again(); });
}
async function talkPage() {
  const ts = await api.talks();
  view.innerHTML = `${top('소통')}${talkSeg('')}${talkBox()}<h2>이야기 <span class="more">${ts.length}개</span></h2>${ts.map(postCard).join('') || '<div class="card empty">아직 올라온 한마디가 없습니다.</div>'}`;
  bindTalk(talkPage);
}

// ---------- 사진첩: 사진첩(행사·모임)마다 사진을 모은다. 올릴 때 줄여서(큰 2048px, 작은 480px) 저장 공간을 아낀다 ----------
async function shrink(file, max) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => b ? res(b) : rej(new Error('사진을 줄이지 못했습니다')), 'image/jpeg', 0.85));
}
async function photosPage() {
  const [as, ps] = await Promise.all([api.albums(), api.photos()]);
  const cover = {}, cnt = {};
  ps.forEach((p) => { cnt[p.album_id] = (cnt[p.album_id] || 0) + 1; cover[p.album_id] ??= thumb(p.path); });
  const u = await api.urls(Object.values(cover));
  view.innerHTML = `${top('사진', `<a class="btn sm" href="#/photos/new">${ic('plus', 'sm')} 사진첩</a>`)}
    ${as.length ? `<div class="albums">${as.map((a) => `<a class="album" href="#/photos/${a.id}"><div class="cv">${cover[a.id] ? `<img src="${esc(u[cover[a.id]] || '')}" alt="" loading="lazy">` : ic('image')}</div>
      <b>${esc(a.title)}</b><small>${a.taken_on ? md(a.taken_on) + ' · ' : ''}${cnt[a.id] || 0}장</small></a>`).join('')}</div>`
    : `<div class="card soon">${ic('image')}<p><b>아직 사진첩이 없습니다</b></p><p class="small muted">행사·촬영이 끝나면 사진첩을 만들고 사진을 함께 모아 주세요.</p></div>`}`;
}
function albumForm() {
  view.innerHTML = `${backTop('#/photos', '새 사진첩')}<form class="form card" id="f">
    <label>사진첩 이름<input name="title" required maxlength="60" placeholder="예: 가을 정기 촬영"></label>
    <label>찍은 날<input type="date" name="taken_on" value="${ymd(new Date())}"></label>
    <p class="err" id="msg" role="alert"></p><button class="btn full" id="go">만들기</button></form>`;
  const f = $('#f');
  f.onsubmit = async (e) => {
    e.preventDefault(); $('#go').disabled = true;
    try { const a = await api.addAlbum({ title: f.title.value.trim(), taken_on: f.taken_on.value || null }); toast('사진첩을 만들었습니다. 사진을 올려 주세요'); go('#/photos/' + a.id); }
    catch (err) { $('#go').disabled = false; $('#msg').textContent = '만들지 못했습니다: ' + err.message; }
  };
}
async function albumPage(id) {
  const a = (await api.albums()).find((x) => x.id === id);
  if (!a) { view.innerHTML = backTop('#/photos', '사진첩') + '<div class="card empty">지워졌거나 없는 사진첩입니다.</div>'; return; }
  const ps = (await api.photos()).filter((p) => p.album_id === id), u = await api.urls(ps.map((p) => thumb(p.path)));
  view.innerHTML = `${backTop('#/photos', esc(a.title))}
    <p class="small muted" style="margin:0 2px 12px">${a.taken_on ? day(a.taken_on) + ' · ' : ''}${esc(pname(a.member_id))} 만듦 · ${ps.length}장</p>
    <label class="btn y full" style="margin-bottom:6px">${ic('plus', 'sm')} 사진 올리기<input type="file" id="up" accept="image/*" multiple hidden></label>
    <p class="small muted" id="prog" role="status" style="text-align:center;min-height:18px"></p>
    ${ps.length ? `<div class="grid">${ps.map((p, i) => `<button class="ph" data-i="${i}" aria-label="사진 ${i + 1} 크게 보기"><img src="${esc(u[thumb(p.path)] || '')}" alt="" loading="lazy"></button>`).join('')}</div>` : '<div class="card empty">첫 사진을 올려 주세요. 여러 장을 한 번에 고를 수 있습니다.</div>'}
    ${a.member_id === me.id || isAdmin() ? '<p style="margin-top:20px"><button class="btn danger sm" id="del">사진첩 지우기</button></p>' : ''}`;
  $('#up').onchange = async (e) => {
    const fs = [...e.target.files]; let n = 0, bad = 0;
    for (const f of fs) {
      $('#prog').textContent = `올리는 중… ${n + bad + 1} / ${fs.length}`;
      try { await api.addPhoto(id, await shrink(f, 2048), await shrink(f, 480)); n++; } catch (err) { console.error(err); bad++; }
    }
    toast(bad ? `${n}장 올림 · ${bad}장은 올리지 못했습니다` : `${n}장 올렸습니다`); albumPage(id);
  };
  $$('.ph').forEach((b) => b.onclick = () => viewer(ps, +b.dataset.i, a));
  $('#del')?.addEventListener('click', async () => { if (!confirm(`'${a.title}' 사진첩과 사진 ${ps.length}장을 모두 지울까요? 되돌릴 수 없습니다.`)) return; await api.delAlbum(id); toast('지웠습니다'); go('#/photos'); });
}
async function viewer(ps, i, a) {
  const p = ps[i], u = (await api.urls([p.path]))[p.path] || '';
  let el = $('#lb');
  if (!el) { el = document.createElement('div'); el.id = 'lb'; el.className = 'lb'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '사진 크게 보기'); document.body.append(el); }
  const canDel = p.member_id === me.id || a.member_id === me.id || isAdmin();
  el.innerHTML = `<div class="lb-top"><span>${i + 1} / ${ps.length} · ${esc(pname(p.member_id))}</span>
      <a class="btn ghost sm" href="${esc(u)}" target="_blank" rel="noopener">원본</a>${canDel ? '<button class="btn danger sm" id="lbdel">지우기</button>' : ''}<button class="btn sm y" id="lbx">닫기</button></div>
    <img src="${esc(u)}" alt="">
    ${i > 0 ? `<button class="lb-nav l" id="lbp" aria-label="이전 사진">${ic('back')}</button>` : ''}${i < ps.length - 1 ? `<button class="lb-nav r" id="lbn" aria-label="다음 사진">${ic('next')}</button>` : ''}`;
  const close = () => el.remove(), move = (d) => { if (ps[i + d]) viewer(ps, i + d, a); };
  $('#lbx').onclick = close; $('#lbp')?.addEventListener('click', () => move(-1)); $('#lbn')?.addEventListener('click', () => move(1));
  let x0 = null; el.ontouchstart = (e) => { x0 = e.touches[0].clientX; };
  el.ontouchend = (e) => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1); };
  document.onkeydown = (e) => { if (!$('#lb')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); };
  $('#lbdel')?.addEventListener('click', async () => { if (!confirm('이 사진을 지울까요?')) return; await api.delPhoto(p); close(); toast('지웠습니다'); albumPage(a.id); });
  $('#lbx').focus();
}

// ---------- 투표: 부원 누구나 만든다. 고르면 결과와 누가 골랐는지 보인다 ----------
const talkSeg = (t) => `<nav class="seg"><a href="#/talk" class="${t ? '' : 'on'}">이야기</a><a href="#/talk/poll" class="${t ? 'on' : ''}">투표</a></nav>`;
const pollOpen = (p) => !p.closed && (!p.closes_on || p.closes_on >= ymd(new Date()));
const redo = new Set();   // '다시 고르기'를 누른 투표
async function pollsPage(focus) {
  const [ps, vs] = await Promise.all([api.polls(), api.votes()]);
  ps.sort((a, b) => pollOpen(b) - pollOpen(a) || b.created_at.localeCompare(a.created_at));
  view.innerHTML = `${top('소통', `<a class="btn sm" href="#/talk/poll/new">${ic('plus', 'sm')} 투표 만들기</a>`)}${talkSeg('poll')}
    ${ps.map((p) => pollCard(p, vs.filter((v) => v.poll_id === p.id))).join('') || '<div class="card empty">아직 투표가 없습니다. 모임 날짜나 장소를 투표로 정해 보세요.</div>'}`;
  $$('form.poll').forEach((f) => f.onsubmit = async (e) => {
    e.preventDefault();
    const cs = $$('input:checked', f).map((x) => +x.value);
    if (!cs.length) { toast('하나 이상 골라 주세요'); return; }
    f.querySelector('button').disabled = true;
    try { await api.vote(f.dataset.id, cs); redo.delete(f.dataset.id); toast('투표했습니다'); pollsPage(f.dataset.id); }
    catch (err) { f.querySelector('button').disabled = false; toast('투표하지 못했습니다: ' + err.message); }
  });
  if (focus) document.getElementById('poll-' + focus)?.scrollIntoView({ block: 'center' });
  $$('[data-redo]').forEach((b) => b.onclick = () => { redo.add(b.dataset.redo); pollsPage(b.dataset.redo); });
  $$('[data-close]').forEach((b) => b.onclick = async () => { if (!confirm('이 투표를 마감할까요? 더는 고를 수 없습니다.')) return; await api.savePoll(b.dataset.close, { closed: true }); toast('마감했습니다'); pollsPage(); });
  $$('[data-del-poll]').forEach((b) => b.onclick = async () => { if (!confirm('이 투표를 지울까요? 결과도 함께 지워집니다.')) return; await api.delPoll(b.dataset.delPoll); toast('지웠습니다'); pollsPage(); });
}
function pollCard(p, vs) {
  const open = pollOpen(p), mine = vs.filter((v) => v.member_id === me.id).map((v) => v.choice);
  const voters = new Set(vs.map((v) => v.member_id)).size, own = p.member_id === me.id || isAdmin();
  const left = p.closes_on ? dday(p.closes_on) : null;
  const head = `<div class="poll-h"><b>${esc(p.title)}</b><div class="small muted">${esc(pname(p.member_id))} · ${voters}명 참여${p.multi ? ' · 여러 개 선택' : ''}</div>
    ${open ? (left !== null ? `<span class="dday ${left <= 2 ? 'hot' : ''}">${left ? 'D-' + left : '오늘 마감'}</span>` : '') : '<span class="dday end">마감</span>'}</div>`;
  const tail = `${open && own ? `<button class="btn ghost sm" data-close="${p.id}">마감하기</button>` : ''}${own ? `<button class="btn ghost sm" data-del-poll="${p.id}">지우기</button>` : ''}`;
  if (open && (!mine.length || redo.has(p.id))) return `<form class="card poll" id="poll-${p.id}" data-id="${p.id}">${head}
    ${p.options.map((o, i) => `<label class="pv-pick"><input type="${p.multi ? 'checkbox' : 'radio'}" name="c" value="${i}" ${mine.includes(i) ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}
    <div class="btns" style="margin-top:10px"><button class="btn y">투표하기</button>${tail}</div></form>`;
  const n = p.options.map((_, i) => vs.filter((v) => v.choice === i)), max = Math.max(1, ...n.map((x) => x.length));
  return `<div class="card poll" id="poll-${p.id}">${head}
    ${p.options.map((o, i) => `<div class="pv ${mine.includes(i) ? 'me' : ''}"><div class="pv-bar"><i style="width:${Math.round(n[i].length / max * 100)}%"></i><span>${mine.includes(i) ? ic('check', 'sm') : ''}${esc(o)}</span><b>${n[i].length}</b></div>
      ${n[i].length ? `<div class="pv-who">${n[i].map((v) => esc(pname(v.member_id))).join(', ')}</div>` : ''}</div>`).join('')}
    <div class="btns" style="margin-top:10px">${open ? `<button class="btn ghost sm" data-redo="${p.id}">다시 고르기</button>` : ''}${tail}</div></div>`;
}
function pollForm() {
  const optIn = (i) => `<input name="o" maxlength="60" placeholder="항목 ${i + 1}" aria-label="항목 ${i + 1}">`;
  view.innerHTML = `${backTop('#/talk/poll', '투표 만들기')}<form class="form card" id="f">
    <label>무엇을 정할까요?<input name="title" required maxlength="120" placeholder="예: 송년회 날짜 정해요"></label>
    <div class="small" style="font-weight:700;margin-bottom:-4px">항목 (2~10개)</div><div id="opts" class="pv-opts">${[0, 1, 2].map(optIn).join('')}</div>
    <button type="button" class="btn ghost sm" id="addo">${ic('plus', 'sm')} 항목 더하기</button>
    <label class="check"><input type="checkbox" name="multi">여러 개 고를 수 있게</label>
    <label>마감일 (비우면 직접 마감할 때까지)<input type="date" name="closes_on" min="${ymd(new Date())}"></label>
    <p class="err" id="msg" role="alert"></p><button class="btn full" id="go">투표 올리기</button></form>`;
  const f = $('#f');
  $('#addo').onclick = () => { const k = $$('#opts input').length; if (k >= 10) { toast('항목은 10개까지입니다'); return; } $('#opts').insertAdjacentHTML('beforeend', optIn(k)); $$('#opts input')[k].focus(); };
  f.onsubmit = async (e) => {
    e.preventDefault();
    const options = $$('#opts input').map((x) => x.value.trim()).filter(Boolean);
    if (options.length < 2) { $('#msg').textContent = '항목을 두 개 이상 적어 주세요.'; return; }
    if (new Set(options).size !== options.length) { $('#msg').textContent = '같은 항목이 두 번 있습니다.'; return; }
    $('#go').disabled = true;
    try { await api.addPoll({ title: f.title.value.trim(), options, multi: f.multi.checked, closes_on: f.closes_on.value || null }); toast('투표를 올렸습니다'); go('#/talk/poll'); }
    catch (err) { $('#go').disabled = false; $('#msg').textContent = '올리지 못했습니다: ' + err.message; }
  };
}

function soonPage(title, icon, text) {
  view.innerHTML = `${top(title)}<div class="card soon">${ic(icon)}<p><b>준비 중입니다</b></p><p class="small muted">${text}</p></div>`;
}

// ---------- 내 정보 · 관리자 ----------
function mePage() {
  view.innerHTML = `${top('내 정보')}
    <div class="card"><div class="who" style="margin-bottom:12px"><span class="av y" style="width:44px;height:44px;font-size:17px">${esc(nick(me.name))}</span><div><b style="font-size:17px">${esc(me.name)}</b> ${me.position ? `<span class="tag y">${esc(me.position)}</span>` : ''}${me.role === 'member' ? '' : `<span class="tag">${ROLE_NAME[me.role]}</span>`}<div class="small muted">${esc(me.entry_year)} 입부 · ${esc(me.school_status)}</div></div></div>
      <dl class="kv"><dt>학번</dt><dd>${esc(me.student_no) || '-'}</dd><dt>휴대전화</dt><dd>${esc(me.phone)}</dd><dt>이메일</dt><dd>${esc(me.email)}</dd></dl>
      <div class="btns" style="margin-top:14px"><a class="btn ghost sm" href="#/edit">고치기</a><a class="btn ghost sm" href="#/password">비밀번호 바꾸기</a><button class="btn ghost sm" id="out">로그아웃</button></div></div>
    <p class="small muted">휴대전화·학번·이메일은 나와 관리자만 봅니다. <a href="#/privacy">개인정보 안내</a></p>
    ${isAdmin() ? `<h2>관리자</h2><div class="list"><a class="row" href="#/admin"><span class="tt">가입 승인</span><span class="dt">→</span></a><a class="row" href="#/admin/list"><span class="tt">부원 명부 · 직함 · 관리자 지정</span><span class="dt">→</span></a></div>
      <p class="small muted">단체 메일은 다음 단계에서 엽니다.</p>` : ''}<div id="push"></div>`;
  $('#out').onclick = signOut;
  pushCard($('#push'));
}

// ---------- 관리자 휴대폰 알림: 새 가입 신청이 오면 알려 줌(보내는 쪽 supabase/functions/notify-new-member). 협회 앱에서 옮김 ----------
const VAPID = 'BEjej658-hruP_HIsvSvKNrh3zdnqfymoKYSEWig20t6BFwgngI38HTJBWArX1LmFFAMwHSvaV0Q3ya2OpvS1jQ';
const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function pushCard(box) {
  // ready 가 안 오면(서비스워커 실패) 칸이 비지 않게 5초만 기다림
  const reg = 'serviceWorker' in navigator && 'PushManager' in window
    ? await Promise.race([navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready), new Promise((r) => setTimeout(() => r(null), 5000))]).catch(() => null) : null;
  const sub = reg && Notification.permission === 'granted' ? await reg.pushManager.getSubscription() : null;
  const iosBrowser = isIOS && !standalone();
  box.innerHTML = `<div class="card"><b>휴대폰 알림</b>${sub
    ? `<p class="small" style="margin:6px 0 0">이 휴대폰에 알림이 켜져 있습니다. 새 공지·일정·공모전·팀원 모집·투표·사진첩이 올라오면${isAdmin() ? ', 새 가입 신청이 들어오면' : ''} 알려 드립니다. <button class="btn sm ghost" id="pushOff">끄기</button></p>`
    : `<p class="small" style="margin:6px 0 10px">새 공지·일정·공모전·팀원 모집·투표·사진첩이 올라오면${isAdmin() ? ', 새 가입 신청이 들어오면' : ''} 이 휴대폰으로 알려 드립니다.${iosBrowser ? ' 아이폰은 먼저 사파리에서 <b>공유 → 홈 화면에 추가</b>로 설치한 뒤, 설치한 앱에서 켜 주세요.' : !reg ? ' 이 화면에서는 알림을 켤 수 없습니다. 휴대폰 홈 화면의 <b>風流 아이콘</b>으로 열어 주세요.' : ''}</p><button class="btn" id="pushOn" ${reg && !iosBrowser ? '' : 'disabled'}>알림 켜기</button> <span class="small" id="pushMsg" role="status"></span>`}</div>`;
  const say = (t) => { const m = box.querySelector('#pushMsg'); if (m) m.textContent = t; };
  box.querySelector('#pushOff')?.addEventListener('click', async () => { await api.removePush(sub.endpoint); await sub.unsubscribe(); pushCard(box); });
  box.querySelector('#pushOn')?.addEventListener('click', async () => {
    if (await Notification.requestPermission() !== 'granted') return say('알림이 허용되지 않았습니다. 휴대폰 설정에서 이 앱의 알림을 켜 주세요.');
    try { await api.savePush((await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID) })).toJSON()); pushCard(box); }
    catch (e) { say('켜지 못했습니다: ' + (e.message || e)); }
  });
}
async function approvals() {
  const rows = await api.list();
  const wait = rows.filter((r) => r.status === 'pending').sort((a, b) => a.created_at.localeCompare(b.created_at));
  const n = (s) => rows.filter((r) => r.status === s).length;
  view.innerHTML = `${backTop('#/me', '가입 승인')}
    <div class="stats"><a href="#/admin/list"><b>${n('active')}</b>활동 부원</a><a href="#/admin"><b>${wait.length}</b>승인 대기</a><a href="#/admin/list"><b>${rows.length}</b>명부 전체</a></div>
    ${wait.map((r) => `<div class="card" data-id="${r.id}"><div class="who"><span class="av">${esc(nick(r.name))}</span><div><b>${esc(r.name)}</b> <span class="small muted">${day(r.created_at)} 신청</span>
      <div class="small">${esc(r.entry_year)} 입부 · ${esc(r.school_status)} · 학번 ${esc(r.student_no)}</div><div class="small muted">${esc(r.email)} · ${esc(r.phone)}</div>
      ${r.apply_note ? `<div class="small">“${esc(r.apply_note)}”</div>` : ''}</div></div>
      <div class="btns" style="margin-top:12px"><button class="btn sm y" data-act="ok">승인</button><button class="btn sm danger" data-act="no">반려</button></div></div>`).join('')
    || '<div class="card empty">승인을 기다리는 신청이 없습니다.</div>'}`;
  $$('[data-act]').forEach((b) => b.onclick = async () => {
    const card = b.closest('[data-id]'), okAct = b.dataset.act === 'ok', name = $('b', card).textContent;
    if (!okAct && !confirm(`${name} 님의 신청을 반려할까요?`)) return;
    b.disabled = true;
    await api.save(card.dataset.id, { status: okAct ? 'active' : 'rejected' });
    toast(okAct ? `${name} 님을 승인했습니다` : `${name} 님을 반려했습니다`); approvals();
  });
}
const COLS = [['name', '이름'], ['position', '직함'], ['entry_year', '입부 연도'], ['school_status', '재학 구분'], ['student_no', '학번'], ['phone', '휴대전화'], ['email', '이메일'], ['status', '상태'], ['role', '관리자'], ['created_at', '신청일']];
const cell = (r, k) => k === 'status' ? STATUS[r[k]] : k === 'role' ? (r[k] === 'member' ? '' : ROLE_NAME[r[k]]) : k === 'created_at' ? day(r[k]) : r[k] ?? '';
async function roster() {
  const rows = await api.list();
  view.innerHTML = `${backTop('#/me', `부원 명부 · ${rows.length}명`)}
    <div class="toolbar"><input id="q" type="search" placeholder="이름·학번·전화 검색" aria-label="검색">
      <select id="yr" aria-label="입부 연도"><option value="">모든 입부 연도</option>${[...new Set(rows.map((r) => r.entry_year))].sort((a, b) => b - a).map((y) => `<option>${y}</option>`).join('')}</select>
      <select id="ss" aria-label="재학 구분"><option value="">재학·휴학·졸업</option>${SCHOOL.map((s) => `<option>${s}</option>`).join('')}</select>
      <button class="btn ghost sm" id="csv">엑셀(CSV) 내려받기</button></div>
    <p class="small muted" id="cnt"></p><div class="list" id="tb"></div>`;
  let list = rows;
  const draw = () => {
    const q = $('#q').value.trim().toLowerCase(), yr = $('#yr').value, ss = $('#ss').value;
    list = rows.filter((r) => (!yr || String(r.entry_year) === yr) && (!ss || r.school_status === ss) && (!q || [r.name, r.student_no, r.phone, r.email].some((x) => x?.toLowerCase().includes(q))))
      .sort((a, b) => (a.status !== 'active') - (b.status !== 'active') || a.entry_year - b.entry_year || a.name.localeCompare(b.name, 'ko'));
    $('#cnt').textContent = `${list.length}명`;
    $('#tb').innerHTML = list.map((r) => `<a class="row" href="#/admin/m/${r.id}"><span class="av ${r.role === 'member' ? '' : 'y'}">${esc(nick(r.name))}</span><span class="tt">${esc(r.name)} ${r.position ? `<span class="tag y">${esc(r.position)}</span>` : ''}
      <div class="small muted" style="font-weight:400">${esc(r.entry_year)} 입부 · ${esc(r.school_status)} · ${esc(r.phone)}</div></span>${r.status === 'active' ? '' : `<span class="tag g">${STATUS[r.status]}</span>`}</a>`).join('') || '<div class="empty">해당하는 부원이 없습니다.</div>';
  };
  ['q', 'yr', 'ss'].forEach((id) => $('#' + id).oninput = draw);
  $('#csv').onclick = () => {
    const data = [COLS.map((c) => c[1]), ...list.map((r) => COLS.map(([k]) => cell(r, k)))];
    const csv = '\uFEFF' + data.map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `풍류_부원명부_${ymd(new Date())}.csv`; a.click();
  };
  draw();
}
async function memberEdit(id) {
  const r = await api.get(id);
  view.innerHTML = `${backTop('#/admin/list', esc(r.name))}<form class="form card" id="f">
    <dl class="kv" style="margin-bottom:16px"><dt>이메일</dt><dd>${esc(r.email)}</dd><dt>신청일</dt><dd>${day(r.created_at)}</dd></dl>
    <div class="row2"><label>이름<input name="name" required maxlength="40" value="${esc(r.name)}"></label><label>학번<input name="student_no" maxlength="20" value="${esc(r.student_no)}"></label></div>
    <div class="row2"><label>입부 연도<input type="number" name="entry_year" min="1990" max="2100" required value="${esc(r.entry_year)}"></label><label>휴대전화<input name="phone" maxlength="20" value="${esc(r.phone)}"></label></div>
    <div class="row2"><label>재학 구분<select name="school_status">${SCHOOL.map((s) => `<option ${s === r.school_status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
    <label>상태<select name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${k === r.status ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
    <div class="row2"><label>직함<select name="position">${POSITIONS.map((p) => `<option value="${p}" ${p === r.position ? 'selected' : ''}>${p || '없음'}</option>`).join('')}</select></label>
    <label>권한<select name="role" ${isOwner() ? '' : 'disabled'}>${Object.entries(ROLE_NAME).filter(([k]) => k !== 'owner' || r.role === 'owner').map(([k, v]) => `<option value="${k}" ${k === r.role ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
    <p class="small muted">관리자는 가입 승인·명부·공지·일정을 맡습니다. 관리자 지정·해제는 최고 관리자만 할 수 있습니다. 회장을 정하면 직함 '회장'과 권한 '관리자'를 함께 주세요.</p>
    <p class="err" id="msg" role="alert">${r.role === 'owner' && !isOwner() ? '최고 관리자 정보는 본인만 고칠 수 있습니다.' : ''}</p><button class="btn full" id="go" ${r.role === 'owner' && !isOwner() ? 'disabled' : ''}>저장</button></form>`;
  const f = $('#f');
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (r.id === me.id && f.role.value === 'member' && !confirm('내 관리자 권한을 빼면 이 화면에 다시 못 들어옵니다. 계속할까요?')) return;
    $('#go').disabled = true;
    try {
      await api.save(id, { name: f.name.value.trim(), student_no: f.student_no.value.trim(), entry_year: +f.entry_year.value, phone: f.phone.value.trim(), school_status: f.school_status.value, status: f.status.value, position: f.position.value, role: f.role.value });
      if (r.id === me.id) me = await api.myRow();
      toast('저장했습니다'); go('#/admin/list');
    } catch (err) { $('#go').disabled = false; $('#msg').textContent = '저장하지 못했습니다: ' + err.message; }
  };
}
function privacyPage() {
  view.innerHTML = `${backTop(user ? '#/me' : '#/', '개인정보 수집·이용 안내')}<div class="card agree">${PRIVACY}</div>
    <p class="small muted">언제든 내 정보를 보고 고칠 수 있고, 회장에게 탈퇴(삭제)를 요청할 수 있습니다.</p>`;
  tabs();
}

// ---------- 카톡으로 보내는 가입·설치 안내(#/app): 큰 글씨, 휴대폰별 한 가지 길. 협회 앱 안내를 옮겨 옴 ----------
let installEvt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; document.querySelectorAll('[data-install]').forEach((b) => (b.hidden = false)); });
addEventListener('appinstalled', () => { const el = $('#inst-msg'); if (el) el.innerHTML = '<b>설치됐습니다.</b> 휴대폰 홈 화면의 <b>風流 아이콘</b>을 눌러 여세요.'; });
const UA = navigator.userAgent;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = /iPhone|iPad|iPod/.test(UA), isIOSChrome = isIOS && /CriOS/i.test(UA);
const isAndroid = /Android/i.test(UA), isSamsung = /SamsungBrowser/i.test(UA);
const inKakao = /KAKAOTALK/i.test(UA), inOtherApp = /NAVER\(inapp|BAND\/|Instagram|FBAN|FBAV|Line\//i.test(UA);
const svg = (d) => `<svg class="ibtn" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC = {
  share: svg('<path d="M12 3v12M8 7l4-4 4 4"/><path d="M8 11H6v10h12V11h-2"/>'),
  add: svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>'),
  dots: svg('<circle cx="12" cy="5" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="19" r="1.4" fill="currentColor"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
};
const step = (n, t, pic = '') => `<li><span class="istep-n">${n}</span><span>${t}${pic ? `<span class="istep-pic">${pic}</span>` : ''}</span></li>`;
const GUIDE = {
  iphone: { name: '아이폰 (사파리)', steps: [
    ['화면 맨 아래 <b>주소창 왼쪽</b>에 있는 <b>가로줄 세 개 버튼</b>을 누르세요. 주소(punglyu…) 바로 앞에 있습니다.', IC.menu + '<em>주소창 왼쪽</em>'],
    ['열린 메뉴에서 <b>공유</b>를 누르세요. 네모에서 화살표가 위로 나온 모양입니다.', IC.share + '<em>공유</em>'],
    ['아래에서 올라온 목록을 <b>손가락으로 위로 올려</b> <b>홈 화면에 추가</b>를 찾아 누르세요.', IC.add + '<em>홈 화면에 추가</em>'],
    ['화면 <b>오른쪽 위</b>의 <b>추가</b>를 누르면 끝입니다.', '<em>추가</em>'],
  ], help: [
    ['아래쪽에 가로줄 세 개 버튼이 안 보여요', '화면을 손가락으로 <b>살짝 아래로 내리면</b> 아래쪽 막대가 다시 나타납니다.'],
    ['가로줄 버튼 대신 아래 가운데에 공유 버튼이 바로 보여요', '예전 아이폰 화면입니다. 1번은 건너뛰고 그 <b>공유 버튼</b>을 바로 누른 뒤 3번부터 하세요.'],
    ['목록에 ‘홈 화면에 추가’가 없어요', '목록 맨 아래 <b>작업 편집…</b>을 눌러 ‘홈 화면에 추가’ 옆의 <b>＋</b>를 누르세요.'],
  ] },
  iphoneChrome: { name: '아이폰 (크롬)', steps: [
    ['주소창 <b>오른쪽</b>의 <b>공유 버튼</b>을 누르세요.', IC.share + '<em>공유</em>'],
    ['목록을 위로 올려 <b>홈 화면에 추가</b>를 누르세요.', IC.add + '<em>홈 화면에 추가</em>'],
    ['오른쪽 위 <b>추가</b>를 누르면 끝입니다.', '<em>추가</em>'],
  ], help: [['안 될 때', '아이폰 기본 <b>사파리</b>로 이 주소를 열어서 하시면 가장 확실합니다.']] },
  galaxy: { name: '갤럭시 (삼성 인터넷)', steps: [
    ['화면 <b>맨 아래 오른쪽</b>의 <b>줄 세 개 버튼</b>을 누르세요.', IC.menu + '<em>메뉴</em>'],
    ['<b>현재 페이지 추가</b>(또는 ‘페이지 추가’)를 누르세요.', IC.add + '<em>현재 페이지 추가</em>'],
    ['<b>홈 화면</b>을 고르고 <b>추가</b>를 누르면 끝입니다.', '<em>홈 화면</em><em>추가</em>'],
  ], help: [['버튼이 안 보여요', '화면을 <b>살짝 아래로 내리면</b> 아래쪽 막대가 다시 나타납니다.']] },
  android: { name: '안드로이드 (크롬)', steps: [
    ['화면 <b>오른쪽 위</b>의 <b>점 세 개 버튼</b>을 누르세요.', IC.dots + '<em>더보기</em>'],
    ['<b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 누르세요.', IC.add + '<em>홈 화면에 추가</em>'],
    ['<b>설치</b>(또는 추가)를 누르면 끝입니다.', '<em>설치</em>'],
  ], help: [['목록에 안 보여요', '목록을 <b>위로 올려</b> 보세요. 그래도 없으면 이 주소를 <b>크롬</b>으로 여세요.']] },
};
const guideHtml = (g) => `<ol class="istep">${g.steps.map(([t, pic], i) => step(i + 1, t, pic)).join('')}</ol>`
  + `<div class="istep-help"><b>잘 안 될 때</b>${g.help.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
function guidePage() {
    // 카톡 안 브라우저는 앱 설치가 안 되고 로그인도 자주 풀림 → 카톡의 '외부 브라우저로 열기'로 한 번 자동으로 넘김
  const kakaoOut = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href);
  if (inKakao && !sessionStorage.getItem('kakao-out')) { sessionStorage.setItem('kakao-out', '1'); location.href = kakaoOut; }
  const mine = isIOSChrome ? 'iphoneChrome' : isIOS ? 'iphone' : isSamsung ? 'galaxy' : isAndroid ? 'android' : '';
  let inst;
  if (standalone()) inst = '<p class="istep-big"><b>이미 앱으로 쓰고 계십니다.</b></p>';
  else if (inKakao) inst = `<p class="istep-big">카카오톡 안에서는 설치가 안 됩니다.<br>아래 버튼을 눌러 <b>인터넷</b>으로 열어 주세요.</p><a class="btn istep-btn" href="${kakaoOut}">인터넷으로 열기</a>
      <p class="small muted">버튼이 안 되면: 오른쪽 아래(또는 위)의 <b>⋮</b> → <b>다른 브라우저로 열기</b>.</p>`;
  else if (inOtherApp) inst = `<ol class="istep">${step(1, '화면 오른쪽 위(또는 아래)의 <b>⋮</b> 나 <b>…</b> 를 누르세요.', IC.dots)}${step(2, '<b>다른 브라우저로 열기</b>(또는 기본 브라우저로 열기)를 누르세요.')}${step(3, '열린 화면에서 이 안내를 다시 따라 하세요.')}</ol>`;
  else if (mine) inst = `<p class="istep-who">지금 쓰시는 휴대폰: <b>${GUIDE[mine].name}</b></p>`
      + (isAndroid && !isSamsung ? `<button class="btn istep-btn" data-install ${installEvt ? '' : 'hidden'}>이 버튼 하나로 설치하기</button>` : '')
      + guideHtml(GUIDE[mine]);
  else inst = `<p class="istep-big">지금은 <b>컴퓨터</b>로 보고 계십니다.<br>휴대폰에서 아래 주소를 열면 휴대폰에 맞는 설치 방법이 나옵니다.</p><p class="istep-url">${location.host}/app</p>`;
  const others = Object.keys(GUIDE).filter((k) => k !== mine);
  view.innerHTML = `${INTRO}<div class="istep-head"><h1>부원 가입 안내</h1><p class="muted">순서대로 따라 하시면 3분이면 됩니다.</p></div>
    <div class="card"><h2 class="istep-h">가입하는 방법</h2><ol class="istep">
      ${step(1, '아래 <b>가입 시작하기</b>를 누르고 <b>개인 이메일</b>(지메일·네이버 등)을 넣은 뒤 <b>인증번호 받기</b>를 누르세요. 학교 메일(ac.kr)은 졸업하면 없어져서 받지 않아요.', '<em>인증번호 받기</em>')}
      ${step(2, '메일함에 온 <b>6자리 인증번호</b>를 넣으세요. 보낸 사람은 <b>風流 PUNGLYU</b>, 안 보이면 <b>스팸함</b>도 봐 주세요.')}
      ${step(3, '<b>이름, 학번, 입부 연도(기수), 휴대전화, 재학·휴학·졸업</b>을 적으세요.')}
      ${step(4, '개인정보 동의에 체크하고 <b>가입 신청</b>을 누르면 끝입니다.', '<em>가입 신청</em>')}
      ${step(5, '지도교수님이나 회장이 확인해 승인하면 쓸 수 있어요. 그다음 인증번호로 한 번 들어와 <b>비밀번호</b>를 정하면, 이후로는 <b>이메일과 비밀번호</b>로 로그인합니다.')}</ol>
      <a class="btn istep-btn go" href="#/">가입 시작하기</a></div>
    <div class="card istep-card"><h2 class="istep-h">휴대폰에 앱처럼 깔기 <span class="opt">선택</span></h2>
      <p class="small muted" style="margin-top:0">깔아 두면 홈 화면의 <b>風流 아이콘</b> 하나로 바로 열립니다. 깔지 않아도 가입·확인은 모두 됩니다.</p>
      ${inst}<p id="inst-msg" class="istep-big" role="status"></p></div>
    ${standalone() ? '' : `<details class="card istep-other"${mine ? '' : ' open'}><summary>다른 휴대폰 설치 방법 보기</summary>${(mine ? others : Object.keys(GUIDE)).map((k) => `<h3 class="istep-h">${GUIDE[k].name}</h3>${guideHtml(GUIDE[k])}`).join('')}</details>`}
    <p class="small muted" style="text-align:center">문의: punglyu2024@gmail.com</p>`;
  document.querySelectorAll('[data-install]').forEach((b) => (b.onclick = async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; b.hidden = true; }));
}
// 휴대폰 홈 화면 앱은 며칠씩 안 닫혀 옛 화면이 남음: 다시 볼 때 새 버전이 올라왔으면 새로 불러옴
const MY_V = new URL(import.meta.url).searchParams.get('v');
addEventListener('visibilitychange', async () => {
  if (document.hidden || DEMO) return;
  try { const v = (await (await fetch('/', { cache: 'no-store' })).text()).match(/app\.js\?v=(\d+)/)?.[1]; if (v && MY_V && v !== MY_V && sessionStorage.getItem('pl-reload') !== v) { sessionStorage.setItem('pl-reload', v); location.reload(); } } catch {}
});
// 'load' 를 기다리지 않음(교훈: await import 동안 load 가 지나가 등록 안 되던 문제)
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

// 로그인 정보 읽기가 실패하거나 멈추면 '불러오는 중…'에서 멈추지 않게 8초 뒤 로그아웃 화면으로
try { await Promise.race([load(), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 8000))]); }
catch (e) { console.error(e); user = me = null; }
route();
