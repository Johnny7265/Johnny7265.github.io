'use strict';
/* Tend — a gentle, private self-care app. All data lives in this browser (localStorage). */

const KEY = 'selfcare.v1';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const pad = n => String(n).padStart(2, '0');
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
const today = () => keyOf(new Date());
const fmtDate = (k, o = { weekday: 'short', month: 'short', day: 'numeric' }) => parseKey(k).toLocaleDateString(undefined, o);
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const r1 = n => n == null ? '–' : (Math.round(n * 10) / 10).toString();
const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];
const seedOf = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);

/* ---------- content ---------- */
const MOODS = [['😞', 'Rough'], ['🙁', 'Low'], ['😐', 'Okay'], ['🙂', 'Good'], ['😄', 'Great']];
const ENERGY = [['🪫', 'Empty'], ['🥱', 'Low'], ['🙂', 'Some'], ['⚡', 'Good'], ['🔋', 'Full']];
const SLEEPQ = ['Awful', 'Poor', 'Okay', 'Good', 'Great'];

const DEFAULT_HABITS = [
  { id: 'water', emoji: '💧', name: 'Drink water', type: 'count', target: 8, unit: 'glasses' },
  { id: 'meds', emoji: '💊', name: 'Meds / vitamins', type: 'check' },
  { id: 'move', emoji: '🚶', name: 'Move my body', type: 'check' },
  { id: 'stretch', emoji: '🧘', name: 'Stretch 5 minutes', type: 'check' },
  { id: 'read', emoji: '📖', name: 'Read a little', type: 'check' },
  { id: 'nophone', emoji: '🌙', name: 'No phone in bed', type: 'check' },
  { id: 'reach', emoji: '💬', name: 'Reach out to someone', type: 'check' },
  { id: 'meditate', emoji: '🌿', name: 'Meditate or breathe', type: 'check', archived: true },
  { id: 'outside', emoji: '🌤️', name: 'Time outdoors', type: 'check', archived: true },
];

const PROMPTS = [
  "What's one thing that went okay today?",
  'What drained your energy today — and what gave some back?',
  'What would make tomorrow 1% easier?',
  'What are you quietly proud of, even if it is small?',
  'What do you need more of this week?',
  "What's something you're looking forward to?",
  'How did you take care of yourself today?',
  "What's on your mind? Write it down to set it down.",
  'Who or what made you smile recently?',
  'What did you learn about yourself today?',
];
const LOW_PROMPTS = [
  "What's the heaviest thing right now? Just name it — no need to fix it.",
  'If a friend felt this way, what would you tell them?',
  "What's one small thing that might help, even 5%?",
  'What is still okay, even today?',
  'What does your body need right now — rest, food, water, movement?',
  'What would "good enough" look like for the rest of today?',
];
const KIND = [
  'Low days are part of the pattern, not a failure.',
  "You checked in. That's already self-care.",
  "You don't have to earn rest.",
  'Small steps still move you forward.',
  'Missing a day changes nothing. Just pick up from here.',
  "Feelings are weather — they pass, even when it doesn't feel like it.",
  'Doing less today is allowed.',
  'Progress, not perfection.',
  "You've gotten through every hard day so far.",
];
const RESCUE = [
  ['💧', 'Drink a glass of water'],
  ['🪟', 'Open a window, take 3 slow breaths'],
  ['🙆', 'Stretch for 60 seconds'],
  ['🚿', 'Splash water on your face'],
  ['🚪', 'Step outside for 2 minutes'],
  ['🍎', 'Eat something small'],
  ['🎵', 'Play one song you love'],
  ['💬', 'Send a text to someone'],
  ['🛏️', 'Lie down for 10 minutes, guilt-free'],
  ['🧹', 'Tidy one tiny spot'],
];
const BREATHS = {
  easy: { name: 'Easy 4–6', desc: 'Longer out-breath calms the body.', steps: [['Breathe in', 4, 1], ['Breathe out', 6, 0]] },
  box: { name: 'Box 4-4-4-4', desc: 'Steady and focusing.', steps: [['Breathe in', 4, 1], ['Hold', 4, 1], ['Breathe out', 4, 0], ['Hold', 4, 0]] },
  sigh: { name: 'Calming sigh', desc: 'Two sips in, one long sigh out.', steps: [['Breathe in', 2, .85], ['Sip in more', 1, 1], ['Long breath out', 6, 0]] },
  r478: { name: '4-7-8 relax', desc: 'Good for winding down to sleep.', steps: [['Breathe in', 4, 1], ['Hold', 7, 1], ['Breathe out', 8, 0]] },
};
const GROUND = [
  [5, 'things you can see', 'Look around slowly. Name them, out loud or in your head.'],
  [4, 'things you can feel', 'Your feet on the floor, fabric on your skin, the air…'],
  [3, 'things you can hear', 'Near sounds, far sounds, your own breath.'],
  [2, 'things you can smell', 'Or two smells you like, if nothing is around.'],
  [1, 'thing you can taste', 'Or one kind thing you can say to yourself.'],
];
const EMOJIS = ['💧', '💊', '🚶', '🧘', '📖', '🌙', '💬', '🌿', '🌤️', '🏃', '🥗', '🍎', '🛏️', '✍️', '🎵', '🧹', '🪴', '🦷', '☀️', '📵', '🙏', '🎨', '🧠', '❤️'];

/* ---------- state ---------- */
function defaultState() {
  return { v: 1, settings: { name: 'Johnny', theme: 'auto', oneThing: false, remTip: false, reminders: { meds: { on: true, time: '09:00' }, checkin: { on: true, time: '21:00' } } }, habits: DEFAULT_HABITS.map(h => ({ ...h })), days: {}, created: today() };
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.v === 1 && s.days && s.habits) {
      const def = defaultState(), st = s.settings || {};
      return { ...def, ...s, settings: { ...def.settings, ...st, reminders: { ...def.settings.reminders, ...(st.reminders || {}) } } };
    }
  } catch (e) { /* fall through */ }
  return defaultState();
}
let S = load();
const save = () => { localStorage.setItem(KEY, JSON.stringify(S)); if (NATIVE) { clearTimeout(save._t); save._t = setTimeout(planNative, 800); } };
const day = k => S.days[k] || (S.days[k] = {});
const peek = k => S.days[k] || {};
const activeHabits = () => S.habits.filter(h => !h.archived);
const hval = (h, d) => (d.habits || {})[h.id];
const isDone = (h, d) => h.type === 'count' ? (hval(h, d) || 0) >= (h.target || 1) : !!hval(h, d);
function sleepHours(sl) {
  if (!sl || !sl.bed || !sl.wake) return null;
  const [bh, bm] = sl.bed.split(':').map(Number), [wh, wm] = sl.wake.split(':').map(Number);
  let m = (wh * 60 + wm) - (bh * 60 + bm);
  if (m <= 0) m += 1440;
  return m / 60;
}
const moved = d => (d.moveMin || 0) > 0 || !!(d.habits || {}).move;
const ui = { oneSkip: 0, jDate: null, range: 14, breath: 'easy', groundStep: -1, cleanup: null };

/* ---------- Android app (Capacitor) ---------- */
const CAP = window.Capacitor;
const NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
const PLUG = NATIVE ? CAP.Plugins : {};
const REPO = 'Johnny7265/Johnny7265.github.io';
const APK_URL = `https://github.com/${REPO}/releases/latest/download/tend.apk`;
const upd = { build: null, latest: null };
// Schedule the next 30 days of reminders as real Android notifications, skipping today's if already done.
async function planNative() {
  const LN = PLUG.LocalNotifications; if (!LN) return;
  try {
    let perm = await LN.checkPermissions();
    if (perm.display !== 'granted' && (R().meds.on || R().checkin.on)) perm = await LN.requestPermissions();
    const pending = await LN.getPending();
    if (pending.notifications.length) await LN.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) });
    if (perm.display !== 'granted') return;
    const list = [], now = Date.now();
    [['meds', 1000], ['checkin', 2000]].forEach(([id, base]) => {
      const r = R()[id]; if (!r.on) return;
      const [h, m] = r.time.split(':').map(Number);
      for (let i = 0; i < 30; i++) {
        const k = addDays(today(), i), at = parseKey(k); at.setHours(h, m, 0, 0);
        if (i === 0) {
          const d = peek(k), snz = (d.snz || {})[id];
          if (id === 'meds' ? (d.habits || {}).meds : d.eve) continue;
          if (snz && snz > now) at.setTime(snz);
        }
        if (at.getTime() <= now + 5000) continue;
        list.push({ id: base + i, title: REM_TEXT[id][0], body: REM_TEXT[id][1], schedule: { at, allowWhileIdle: true }, smallIcon: 'ic_stat_tend', iconColor: '#5f8f80', extra: { tab: 'today' } });
      }
    });
    if (list.length) await LN.schedule({ notifications: list });
  } catch (e) { console.warn('notifications', e); }
}
async function checkUpdate(force) {
  if (!NATIVE) return;
  try {
    if (upd.build == null) upd.build = (await (await fetch('build.json')).json()).build;
    const last = +localStorage.getItem('tend.updChecked') || 0;
    if (!force && Date.now() - last < 6 * 3600e3 && upd.latest != null) return;
    const rel = await (await fetch(`https://api.github.com/repos/${REPO}/releases/latest`)).json();
    upd.latest = parseInt(String(rel.tag_name || '').replace(/\D/g, ''), 10) || null;
    localStorage.setItem('tend.updChecked', Date.now());
    if (current === 'today' || current === 'settings') render();
  } catch (e) { /* offline */ }
}
const hasUpdate = () => upd.build != null && upd.latest != null && upd.latest > upd.build;

/* ---------- reminders ---------- */
const R = () => S.settings.reminders;
const nowHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fmtTime = t => { const [h, m] = t.split(':').map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
const snoozed = (d, id) => ((d.snz || {})[id] || 0) > Date.now();
const medsDue = (k = today()) => { const r = R().meds, d = peek(k); return r.on && nowHM() >= r.time && !(d.habits || {}).meds && !snoozed(d, 'meds'); };
const eveDue = (k = today()) => { const r = R().checkin, d = peek(k); return r.on && nowHM() >= r.time && !d.eve && !snoozed(d, 'checkin'); };
const REM_TEXT = {
  meds: ['💊 Meds time', "Tap when you've taken them."],
  checkin: ['🌙 Evening check-in', 'Two minutes to close the day kindly.'],
};
let remTimers = [];
function scheduleReminders() {
  remTimers.forEach(clearTimeout); remTimers = [];
  Object.keys(REM_TEXT).forEach(id => {
    const r = R()[id]; if (!r.on) return;
    const [h, m] = r.time.split(':').map(Number), at = new Date(); at.setHours(h, m, 0, 0);
    const snz = (peek(today()).snz || {})[id];
    const t = snz && snz > Date.now() ? snz : at.getTime(), ms = t - Date.now();
    if (ms <= 0 || ms > 864e5) return;
    remTimers.push(setTimeout(() => {
      if (!(id === 'meds' ? medsDue() : eveDue())) return;
      if (current === 'today') render();
      notify(...REM_TEXT[id], id);
    }, ms + 500));
  });
}
async function notify(title, body, tag) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const opt = { body, tag, icon: 'icon-192.png', badge: 'icon-192.png', data: { url: './#today' } };
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg) reg.showNotification(title, opt); else new Notification(title, opt);
  } catch (e) { /* notifications unavailable */ }
}
const appUrl = () => location.origin + location.pathname + '#today';
function icsText() {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const list = [['meds', '💊 Take your meds', 'Tick it off in Tend'], ['checkin', '🌙 Evening check-in', 'Two minutes to close the day kindly']];
  const ev = list.filter(([id]) => R()[id].on).map(([id, sum, desc]) => [
    'BEGIN:VEVENT', `UID:tend-${id}-${Date.now()}@tend`, `DTSTAMP:${stamp}`,
    `DTSTART:${today().replace(/-/g, '')}T${R()[id].time.replace(':', '')}00`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY',
    `SUMMARY:${sum}`, `DESCRIPTION:${desc} — ${appUrl()}`, `URL:${appUrl()}`, 'TRANSP:TRANSPARENT',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${sum}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n'));
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tend//Self-care//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...ev, 'END:VCALENDAR'].join('\r\n') + '\r\n';
}
function gcalLink(id, title, details) {
  const r = R()[id], d = today().replace(/-/g, ''), [h, m] = r.time.split(':').map(Number);
  const endMin = Math.min(h * 60 + m + 5, 1439);
  const p = new URLSearchParams({
    action: 'TEMPLATE', text: title, details: `${details} — ${appUrl()}`,
    dates: `${d}T${pad(h)}${pad(m)}00/${d}T${pad(endMin / 60 | 0)}${pad(endMin % 60)}00`,
    recur: 'RRULE:FREQ=DAILY', ctz: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
  });
  return 'https://calendar.google.com/calendar/render?' + p;
}
function reminderCards(k) {
  let h = '';
  if (hasUpdate()) h += `<div class="card soft"><h2>✨ A new version of Tend is ready</h2><p class="small muted">Your data stays put when you update.</p><div class="row end"><button class="btn small" data-a="getapk">Download update</button></div></div>`;
  if (!S.settings.remTip && (R().meds.on || R().checkin.on)) h += `<div class="card soft"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><p class="grow" style="margin:0">🔔 <b>New:</b> reminders for meds (${fmtTime(R().meds.time)}) and an evening check-in (${fmtTime(R().checkin.time)}). <a href="#settings">Change times &amp; get phone alerts</a></p><button class="x" data-a="remtip" aria-label="Dismiss">×</button></div></div>`;
  if (medsDue(k)) h += `<div class="card peach"><h2>💊 Meds time</h2><p class="small muted">Your ${fmtTime(R().meds.time)} reminder.</p><div class="row end"><button class="btn ghost small" data-a="snooze" data-v="meds">In 1 hour</button><button class="btn small" data-a="medsdone">Took them</button></div></div>`;
  if (eveDue(k)) h += `<div class="card lav"><h2>🌙 Evening check-in</h2><p class="small muted">Two minutes to close the day kindly.</p><div class="row end"><button class="btn ghost small" data-a="snooze" data-v="checkin">Later</button><button class="btn small" data-a="eve">Start</button></div></div>`;
  return h;
}
function eveDialog() {
  const k = today(), d = peek(k);
  $('#dlg').innerHTML = `<form method="dialog" data-form="eve" data-k="${k}"><h2>🌙 Evening check-in</h2>
    <div class="label" style="margin-top:0">How was today, overall?</div>${choiceRow(MOODS, d.mood, 'pick', k).replace(/data-a="pick"/g, 'data-a="pick" data-f2="mood"')}
    <div class="label">Energy right now</div>${choiceRow(ENERGY, d.energy, 'pick', k).replace(/data-a="pick"/g, 'data-a="pick" data-f2="energy"')}
    <label class="field" style="margin-top:12px"><span>One good thing from today</span><input type="text" name="good" maxlength="200" placeholder="Even a tiny one counts"></label>
    <label class="field"><span>Anything to set down before sleep? (optional)</span><textarea name="note" style="min-height:90px" placeholder="Worries, thoughts, tomorrow's first step…"></textarea></label>
    <div class="row end"><button type="button" class="btn ghost small" data-a="dlgclose">Not now</button><button class="btn small" value="save">Done for today</button></div></form>`;
  $('#dlg').showModal();
}

/* ---------- helpers ---------- */
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2000);
}
const CHEERS = ['Nice. That counts. 🌱', 'Done — be proud of that.', 'One more kind thing for you.', 'Lovely. 💚', 'Look at you, showing up.'];
function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 22 ? 'Good evening' : 'Winding down';
}
function applyTheme() {
  const t = S.settings.theme === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : S.settings.theme;
  document.documentElement.dataset.theme = t;
  $('meta[name=theme-color]').content = t === 'dark' ? '#15171b' : '#f5f2ec';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

/* ---------- shared pieces ---------- */
function choiceRow(list, val, action, k) {
  return `<div class="choices">${list.map(([e, l], i) =>
    `<button class="choice ${val === i + 1 ? 'on' : ''}" data-a="${action}" data-v="${i + 1}" data-k="${k}" aria-pressed="${val === i + 1}" aria-label="${l}">${e}<small>${l}</small></button>`).join('')}</div>`;
}
function habitRow(h, k) {
  const d = peek(k), v = hval(h, d), done = isDone(h, d);
  const right = h.type === 'count'
    ? `<div class="counter ${done ? 'on' : ''}"><button data-a="hinc" data-id="${h.id}" data-k="${k}" data-d="-1" aria-label="Less">−</button><span class="n">${v || 0}/${h.target}</span><button data-a="hinc" data-id="${h.id}" data-k="${k}" data-d="1" aria-label="More">+</button></div>`
    : `<button class="check ${done ? 'on' : ''}" data-a="htog" data-id="${h.id}" data-k="${k}" aria-pressed="${done}" aria-label="Mark ${esc(h.name)} done">${done ? '✓' : ''}</button>`;
  const prog = h.type === 'count' ? `<div class="progress"><i style="width:${Math.min(100, (v || 0) / h.target * 100)}%"></i></div>` : '';
  return `<div class="habit ${done ? 'done' : ''}"><div class="em">${h.emoji}</div><div class="name">${esc(h.name)}${h.unit ? `<small>${esc(h.unit)}</small>` : ''}${prog}</div>${right}</div>`;
}
function winsBlock(k) {
  const w = peek(k).wins || [];
  return `<form class="row" data-form="win" data-k="${k}"><input type="text" name="w" placeholder="e.g. Answered that email" maxlength="140" aria-label="Small win" class="grow" style="flex:1;width:auto"><button class="btn small">Add</button></form>
  <ul class="wins">${w.map((x, i) => `<li><span>✨ ${esc(x)}</span><button class="x" data-a="windel" data-k="${k}" data-i="${i}" aria-label="Remove">×</button></li>`).join('')}</ul>`;
}

/* ---------- TODAY ---------- */
function oneThingCard(k) {
  const d = peek(k);
  const low = d.mood && d.mood <= 2 || d.energy && d.energy <= 2;
  const todo = activeHabits().filter(h => !isDone(h, d)).map(h => ({ em: h.emoji, t: h.type === 'count' ? `${h.name} (one more)` : h.name, h }));
  const rescue = RESCUE.map(([em, t]) => ({ em, t }));
  const pool = low ? [...rescue.slice(0, 4), ...todo] : todo;
  if (!pool.length) return `<div class="card soft"><h2>🌿 Just one thing</h2><p>Everything's done for today. Resting is productive too.</p></div>`;
  const it = pool[ui.oneSkip % pool.length];
  return `<div class="card soft"><h2>🌿 Just one thing <span class="spacer"></span><span class="muted small">${low ? 'gentle mode' : ''}</span></h2>
    <div class="one"><div class="em">${it.em}</div><div class="what">${esc(it.t)}</div></div>
    <div class="row end" style="margin-top:12px"><button class="btn ghost small" data-a="oneskip">Something else</button><button class="btn small" data-a="onedone" data-id="${it.h ? it.h.id : ''}" data-t="${esc(it.t)}">Done</button></div></div>`;
}
function viewToday() {
  const k = today(), d = peek(k), name = S.settings.name;
  const kind = (d.mood && d.mood <= 2) ? `<div class="card lav"><p style="margin:0">💜 ${pick(KIND, seedOf(k))} <a href="#calm">Try a calm tool</a> or pick something from the rescue list.</p></div>` : '';
  const checkin = `<div class="card"><h2>How are you, really?</h2>
    <div class="label">Mood</div>${choiceRow(MOODS, d.mood, 'mood', k)}
    <div class="label">Energy</div>${choiceRow(ENERGY, d.energy, 'energy', k)}</div>`;
  const head = `<div class="top"><div><p class="muted" style="margin:0">${fmtDate(k, { weekday: 'long', month: 'long', day: 'numeric' })}</p><h1>${greeting()}${name ? ', ' + esc(name) : ''}</h1></div><a class="icon-btn" href="#settings" aria-label="Settings">⚙️</a></div>
    <p class="sub">${pick(KIND, seedOf(k) + 3)}</p>`;
  const fab = `<a class="fab" href="#calm">🫧 I need a moment</a>`;

  if (S.settings.oneThing) {
    return head + reminderCards(k) + checkin + kind + oneThingCard(k) +
      `<p class="center small muted">“Just one thing” mode is on. <a href="#settings">Show everything</a></p>` + fab;
  }
  const hs = activeHabits(), doneN = hs.filter(h => isDone(h, d)).length;
  const sh = sleepHours(d.sleep), sl = d.sleep || {}, meals = d.meals || {};
  return head + reminderCards(k) + checkin + kind + oneThingCard(k) +
    `<div class="card"><h2>🌱 Today's habits <span class="spacer"></span><span class="muted small">${doneN} of ${hs.length}</span></h2>
      ${hs.map(h => habitRow(h, k)).join('') || '<p class="muted">No habits yet. <a href="#habits">Add one</a>.</p>'}
      <p class="small muted" style="margin:8px 0 0">Any amount counts. No streaks to break here.</p></div>
    <div class="card"><h2>🛌 Body</h2>
      <div class="label" style="margin-top:0">Last night's sleep ${sh != null ? `<span style="text-transform:none;color:var(--text)">· ${r1(sh)} h</span>` : ''}</div>
      <div class="grid2"><label class="field"><span>Went to bed</span><input type="time" data-f="sleep.bed" data-k="${k}" value="${esc(sl.bed || '')}"></label>
      <label class="field"><span>Woke up</span><input type="time" data-f="sleep.wake" data-k="${k}" value="${esc(sl.wake || '')}"></label></div>
      <div class="choices">${SLEEPQ.map((l, i) => `<button class="choice txt ${sl.q === i + 1 ? 'on' : ''}" data-a="sleepq" data-v="${i + 1}" data-k="${k}" style="font-size:.78rem">${l}</button>`).join('')}</div>
      <div class="label">Movement · ${d.moveMin || 0} min</div>
      <div class="chips">${[5, 10, 20, 30].map(m => `<button class="chip" data-a="move" data-v="${m}" data-k="${k}">+${m} min</button>`).join('')}${d.moveMin ? `<button class="chip" data-a="move" data-v="0" data-k="${k}">Reset</button>` : ''}</div>
      <div class="label">Meals</div>
      <div class="chips">${[['b', '🍳 Breakfast'], ['l', '🥗 Lunch'], ['d', '🍲 Dinner'], ['s', '🍎 Snack']].map(([m, l]) => `<button class="chip ${meals[m] ? 'on' : ''}" data-a="meal" data-v="${m}" data-k="${k}" aria-pressed="${!!meals[m]}">${l}</button>`).join('')}</div>
    </div>
    <div class="card"><h2>✨ Small wins</h2><p class="small muted">Got out of bed? Replied to a message? It counts.</p>${winsBlock(k)}</div>` + fab;
}

/* ---------- HABITS ---------- */
function viewHabits() {
  const k = today(), days = [...Array(14)].map((_, i) => addDays(k, i - 13));
  const row = h => {
    const n = days.filter(x => isDone(h, peek(x))).length;
    return `<div class="habit"><div class="em">${h.emoji}</div><div class="name">${esc(h.name)}
      <small>${h.archived ? 'Paused' : `Showed up ${n} of the last 14 days`}</small>
      ${h.archived ? '' : `<div class="dots" aria-hidden="true">${days.map(x => `<i class="${isDone(h, peek(x)) ? 'on' : ''} ${x === k ? 'today' : ''}"></i>`).join('')}</div>`}</div>
      <button class="btn ghost small" data-a="hedit" data-id="${h.id}">Edit</button></div>`;
  };
  const act = activeHabits(), paused = S.habits.filter(h => h.archived);
  const week = [...Array(7)].map((_, i) => addDays(k, -i)).reduce((s, x) => s + act.filter(h => isDone(h, peek(x))).length + (peek(x).wins || []).length, 0);
  return `<h1>Habits</h1><p class="sub">Consistency, not perfection. This week you did <b>${week}</b> kind things for yourself.</p>
    <div class="card">${act.map(row).join('') || '<p class="muted">No active habits.</p>'}
      <div class="row end" style="margin-top:10px"><button class="btn small" data-a="hnew">+ New habit</button></div></div>
    ${paused.length ? `<div class="card"><h2>Paused</h2><p class="small muted">Turn these on whenever you have room for them.</p>${paused.map(row).join('')}</div>` : ''}
    <p class="small muted center">Tip: fewer habits = easier to keep. 3–5 is a great number.</p>`;
}
function habitDialog(id) {
  const h = S.habits.find(x => x.id === id) || { id: '', emoji: '🌱', name: '', type: 'check', target: 3, unit: '' };
  const dlg = $('#dlg');
  dlg.innerHTML = `<form method="dialog" data-form="habit" data-id="${h.id}">
    <h2>${h.id ? 'Edit habit' : 'New habit'}</h2>
    <label class="field"><span>Name</span><input type="text" name="name" value="${esc(h.name)}" required maxlength="40" placeholder="e.g. Walk after lunch"></label>
    <div class="field"><span>Icon</span><div class="emoji-pick">${EMOJIS.map(e => `<button type="button" class="${e === h.emoji ? 'on' : ''}" data-a="emo" data-v="${e}">${e}</button>`).join('')}</div><input type="hidden" name="emoji" value="${h.emoji}"></div>
    <div class="field"><span>Type</span><select name="type"><option value="check" ${h.type === 'check' ? 'selected' : ''}>Done / not done</option><option value="count" ${h.type === 'count' ? 'selected' : ''}>Count toward a goal</option></select></div>
    <div class="grid2"><label class="field"><span>Daily goal (count)</span><input type="number" name="target" min="1" max="99" value="${h.target || 3}"></label>
    <label class="field"><span>Unit (optional)</span><input type="text" name="unit" value="${esc(h.unit || '')}" maxlength="20" placeholder="glasses"></label></div>
    <div class="row" style="margin-top:8px">
      ${h.id ? `<button type="button" class="btn ghost small" data-a="harch" data-id="${h.id}">${h.archived ? 'Resume' : 'Pause'}</button><button type="button" class="btn danger small" data-a="hdel" data-id="${h.id}">Delete</button>` : ''}
      <span class="grow"></span><button type="button" class="btn ghost small" data-a="dlgclose">Cancel</button><button class="btn small" value="save">Save</button></div></form>`;
  dlg.showModal();
}

/* ---------- JOURNAL ---------- */
function viewJournal() {
  const k = ui.jDate || today(), d = peek(k), isToday = k === today();
  const low = d.mood && d.mood <= 2;
  const prompt = pick(low ? LOW_PROMPTS : PROMPTS, seedOf(k) + (ui.pSkip || 0));
  const g = d.grat || [];
  const recent = Object.keys(S.days).filter(x => { const e = S.days[x]; return e.note || (e.grat || []).some(Boolean) || e.mood; }).sort().reverse().slice(0, 30);
  return `<h1>Journal</h1><p class="sub">A quiet place to put things down.</p>
    <div class="daynav"><button class="icon-btn" data-a="jday" data-d="-1" aria-label="Previous day">‹</button><div class="d">${isToday ? 'Today' : fmtDate(k, { weekday: 'long', month: 'short', day: 'numeric' })}</div><button class="icon-btn" data-a="jday" data-d="1" aria-label="Next day" ${isToday ? 'disabled style="opacity:.3"' : ''}>›</button></div>
    <div class="card"><div class="label" style="margin-top:0">Mood</div>${choiceRow(MOODS, d.mood, 'mood', k)}<div class="label">Energy</div>${choiceRow(ENERGY, d.energy, 'energy', k)}</div>
    <div class="card peach"><h2>🙏 Three good things</h2>
      ${[0, 1, 2].map(i => `<div class="field"><input type="text" data-f="grat.${i}" data-k="${k}" value="${esc(g[i] || '')}" placeholder="${['Something small that went well', 'Someone or something you appreciate', 'Something about you'][i]}" maxlength="200"></div>`).join('')}</div>
    <div class="card"><div class="prompt">${esc(prompt)}</div>
      <textarea data-f="note" data-k="${k}" placeholder="Write freely. Nobody else will see this.">${esc(d.note || '')}</textarea>
      <div class="row" style="margin-top:6px"><button class="btn ghost small" data-a="pskip">Different prompt</button><span class="grow"></span><span class="small muted" id="saved"></span></div></div>
    <div class="card"><h2>✨ Small wins</h2>${winsBlock(k)}</div>
    <div class="card"><h2>Past entries</h2>${recent.length ? recent.map(x => {
      const e = S.days[x];
      const snip = e.note || (e.grat || []).filter(Boolean).join(' · ') || '';
      return `<button class="entry" data-a="jgo" data-k="${x}"><div class="when">${fmtDate(x)} ${e.mood ? MOODS[e.mood - 1][0] : ''}</div><div class="snip">${esc(snip) || '<span class="muted">Mood only</span>'}</div></button>`;
    }).join('') : '<p class="muted">Your entries will show up here.</p>'}</div>`;
}

/* ---------- CALM ---------- */
function viewCalm() {
  const b = BREATHS[ui.breath];
  return `<h1>Calm</h1><p class="sub">Pause here as long as you need.</p>
    <div class="card"><h2>🫧 Breathe</h2>
      <div class="chips">${Object.entries(BREATHS).map(([id, x]) => `<button class="chip ${id === ui.breath ? 'on' : ''}" data-a="bpat" data-v="${id}">${x.name}</button>`).join('')}</div>
      <p class="small muted" style="margin-top:8px">${b.desc}</p>
      <div class="breath-wrap"><div class="breath-ring"></div><div class="breath" id="ball"></div><div class="breath-text" id="btext"><b>Ready when you are</b></div></div>
      <div class="row" style="justify-content:center"><button class="btn" id="bbtn" data-a="btoggle">Start</button><span class="small muted" id="bround"></span></div></div>
    <div class="card lav"><h2>🖐️ 5-4-3-2-1 grounding</h2><div id="ground">${groundHTML()}</div></div>
    <div class="card"><h2>⏳ Quiet timer</h2><div class="timer-big" id="tdisp">05:00</div>
      <div class="chips" style="justify-content:center" id="tchips">${[1, 3, 5, 10, 15, 20].map(m => `<button class="chip" data-a="tstart" data-v="${m}">${m} min</button>`).join('')}</div>
      <p class="small muted center" style="margin-top:8px">A soft bell plays at the end.</p></div>
    <div class="card peach"><h2>🪫 Low-energy rescue</h2><p class="small muted">Pick one. Tap it when done — it goes into today's wins.</p>
      <div class="chips">${RESCUE.map(([e, t], i) => `<button class="chip" data-a="rescue" data-i="${i}">${e} ${t}</button>`).join('')}</div></div>
    <div class="card soft"><h2>💚 A kind thought</h2><p id="kind" style="font-size:1.1rem">${pick(KIND, Date.now() / 1000 | 0)}</p><button class="btn ghost small" data-a="kind">Another</button></div>`;
}
function groundHTML() {
  const s = ui.groundStep;
  if (s < 0) return `<p>Brings you back to the present when your mind is racing or foggy.</p><button class="btn small" data-a="gnext">Begin</button>`;
  if (s >= GROUND.length) return `<div class="ground-step"><div class="t">Well done 🌿</div><p class="muted">Notice how you feel now — even a little different counts.</p><button class="btn ghost small" data-a="greset">Start again</button></div>`;
  const [n, t, h] = GROUND[s];
  return `<div class="ground-step"><div class="n">${n}</div><div class="t">${t}</div><p class="muted small">${h}</p><button class="btn small" data-a="gnext">Next</button></div>`;
}
let breathTimer = null, timerInt = null, actx = null;
function stopBreath() {
  clearTimeout(breathTimer); breathTimer = null;
  const ball = $('#ball'); if (ball) { ball.style.transitionDuration = '1.2s'; ball.style.transform = 'scale(.5)'; }
  const t = $('#btext'); if (t) t.innerHTML = '<b>Ready when you are</b>';
  const bb = $('#bbtn'); if (bb) bb.textContent = 'Start';
}
function startBreath() {
  const steps = BREATHS[ui.breath].steps; let i = 0, round = 0;
  $('#bbtn').textContent = 'Stop';
  const tick = () => {
    const ball = $('#ball'); if (!ball) return stopBreath();
    const [label, secs, scale] = steps[i];
    ball.style.transitionDuration = secs + 's';
    ball.style.transform = `scale(${.5 + .5 * scale})`;
    let left = secs;
    const txt = $('#btext');
    const upd = () => { txt.innerHTML = `<b>${label}</b><span>${left}</span>`; };
    upd();
    if (navigator.vibrate) navigator.vibrate(15);
    const count = () => { left--; if (left > 0) { upd(); breathTimer = setTimeout(count, 1000); } else { i = (i + 1) % steps.length; if (!i) { round++; $('#bround').textContent = `${round} round${round > 1 ? 's' : ''}`; } tick(); } };
    breathTimer = setTimeout(count, 1000);
  };
  tick();
}
function bell() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const now = actx.currentTime;
    [[528, .25], [792, .12], [1056, .06]].forEach(([f, g]) => {
      const o = actx.createOscillator(), v = actx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      v.gain.setValueAtTime(0, now); v.gain.linearRampToValueAtTime(g, now + .02); v.gain.exponentialRampToValueAtTime(.0001, now + 4);
      o.connect(v).connect(actx.destination); o.start(now); o.stop(now + 4.1);
    });
  } catch (e) { /* audio unavailable */ }
}
function stopTimer() { clearInterval(timerInt); timerInt = null; }
function startTimer(min) {
  stopTimer();
  actx = actx || new (window.AudioContext || window.webkitAudioContext)(); // unlock audio on tap
  const end = Date.now() + min * 60000;
  const disp = () => {
    const el = $('#tdisp'); if (!el) return stopTimer();
    const left = Math.max(0, Math.round((end - Date.now()) / 1000));
    el.textContent = `${pad(left / 60 | 0)}:${pad(left % 60)}`;
    if (!left) { stopTimer(); bell(); toast('Time is up. Welcome back. 🌿'); $('#tchips').innerHTML = [1, 3, 5, 10, 15, 20].map(m => `<button class="chip" data-a="tstart" data-v="${m}">${m} min</button>`).join(''); }
  };
  disp(); timerInt = setInterval(disp, 500);
  $('#tchips').innerHTML = `<button class="chip" data-a="tstop">Stop</button>`;
}

/* ---------- TRENDS ---------- */
function lineChart(pts, { min, max, yl }) {
  const W = 320, H = 150, L = 30, R = 8, T = 8, B = 22, pw = W - L - R, ph = H - T - B, n = pts.length;
  const x = i => L + (n === 1 ? pw / 2 : i * pw / (n - 1)), y = v => T + ph - (v - min) / (max - min) * ph;
  let grid = '', path = '', seg = false;
  for (let v = min; v <= max; v++) grid += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-width="1"/><text x="${L - 6}" y="${y(v) + 5}" text-anchor="end" font-size="13">${yl[v - min]}</text>`;
  pts.forEach((p, i) => { if (p.v == null) { seg = false; return; } path += `${seg ? 'L' : 'M'}${x(i)},${y(p.v)}`; seg = true; });
  const dots = pts.map((p, i) => p.v == null ? '' : `<circle cx="${x(i)}" cy="${y(p.v)}" r="4" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/>`).join('');
  const hits = pts.map((p, i) => `<rect x="${x(i) - pw / n / 2}" y="${T}" width="${pw / n}" height="${ph}" fill="transparent" data-tip="${fmtDate(p.k)} · ${p.v == null ? 'no check-in' : MOODS[p.v - 1][1] + ' ' + MOODS[p.v - 1][0]}"/>`).join('');
  const xl = `<text x="${x(0)}" y="${H - 4}" font-size="11" fill="var(--muted)">${fmtDate(pts[0].k, { month: 'short', day: 'numeric' })}</text><text x="${x(n - 1)}" y="${H - 4}" font-size="11" text-anchor="end" fill="var(--muted)">Today</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mood over time">${grid}<path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${dots}${xl}${hits}</svg>`;
}
function barChart(pts, { max, goal, unit }) {
  const W = 320, H = 150, L = 30, R = 8, T = 8, B = 22, pw = W - L - R, ph = H - T - B, n = pts.length;
  const slot = pw / n, bw = Math.max(3, Math.min(18, slot - 2)), y = v => T + ph - v / max * ph;
  let grid = '';
  for (let v = 0; v <= max; v += max / 4) grid += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-width="1"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${v}${unit}</text>`;
  if (goal) grid += `<line x1="${L}" x2="${W - R}" y1="${y(goal)}" y2="${y(goal)}" stroke="var(--muted)" stroke-dasharray="4 4" stroke-width="1"/>`;
  const bars = pts.map((p, i) => {
    if (p.v == null) return '';
    const v = Math.min(p.v, max), x0 = L + i * slot + (slot - bw) / 2, top = y(v), base = y(0), r = Math.min(4, bw / 2, base - top);
    return `<path d="M${x0},${base}V${top + r}Q${x0},${top} ${x0 + r},${top}H${x0 + bw - r}Q${x0 + bw},${top} ${x0 + bw},${top + r}V${base}Z" fill="var(--accent)"/>`;
  }).join('');
  const hits = pts.map((p, i) => `<rect x="${L + i * slot}" y="${T}" width="${slot}" height="${ph}" fill="transparent" data-tip="${fmtDate(p.k)} · ${p.v == null ? 'not logged' : r1(p.v) + ' ' + (unit === 'h' ? 'hours' : unit)}"/>`).join('');
  const xl = `<text x="${L}" y="${H - 4}" font-size="11" fill="var(--muted)">${fmtDate(pts[0].k, { month: 'short', day: 'numeric' })}</text><text x="${W - R}" y="${H - 4}" font-size="11" text-anchor="end" fill="var(--muted)">Today</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Sleep hours over time">${grid}${bars}${xl}${hits}</svg>`;
}
function table(rows, head) {
  return `<details><summary>Show as table</summary><table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></details>`;
}
function viewTrends() {
  const N = ui.range, k = today(), keys = [...Array(N)].map((_, i) => addDays(k, i - N + 1));
  const ds = keys.map(x => peek(x));
  const moods = keys.map((x, i) => ({ k: x, v: ds[i].mood || null }));
  const sleeps = keys.map((x, i) => ({ k: x, v: sleepHours(ds[i].sleep) }));
  const mv = moods.filter(p => p.v).map(p => p.v), sv = sleeps.filter(p => p.v != null).map(p => p.v);
  const first = [S.created, ...Object.keys(S.days)].sort()[0];
  const span = keys.filter(x => x >= first);
  const act = activeHabits();
  const habitStats = act.map(h => ({ h, n: span.filter(x => isDone(h, peek(x))).length }));
  const totalPct = act.length && span.length ? habitStats.reduce((s, x) => s + x.n, 0) / (act.length * span.length) * 100 : null;
  const wins = ds.reduce((s, d) => s + (d.wins || []).length, 0);

  // insights: compare mood on days with/without a factor
  const insights = [];
  const cmp = (test, yes, no) => {
    const a = [], b = [];
    Object.keys(S.days).forEach(x => { const d = S.days[x]; if (!d.mood) return; const t = test(d, x); if (t === true) a.push(d.mood); else if (t === false) b.push(d.mood); });
    if (a.length >= 3 && b.length >= 3) { const da = avg(a), db = avg(b); if (Math.abs(da - db) >= .3) insights.push(da > db ? `${yes}: mood averaged <b>${r1(da)}</b> vs <b>${r1(db)}</b> otherwise.` : `${no}: mood averaged <b>${r1(db)}</b> vs <b>${r1(da)}</b>.`); }
  };
  cmp(d => { const h = sleepHours(d.sleep); return h == null ? null : h >= 7; }, '😴 After 7+ hours of sleep', '😴 Interesting — on shorter-sleep days');
  cmp(d => moved(d), '🚶 On days you moved', '🚶 On days you rested');
  cmp(d => (d.grat || []).some(Boolean) || null, '🙏 On days you wrote gratitude', '🙏 Without gratitude');
  cmp(d => !!(d.habits || {}).reach, '💬 On days you reached out to someone', '💬 On days alone');
  const bestH = habitStats.slice().sort((a, b) => b.n - a.n)[0];
  if (bestH && bestH.n >= 3) insights.push(`${bestH.h.emoji} Your most steady habit: <b>${esc(bestH.h.name)}</b> (${bestH.n} days).`);

  return `<h1>Trends</h1><p class="sub">Patterns, not grades.</p>
    <div class="chips" style="margin-bottom:14px">${[7, 14, 30].map(n => `<button class="chip ${n === N ? 'on' : ''}" data-a="range" data-v="${n}">${n} days</button>`).join('')}</div>
    <div class="tiles">
      <div class="tile"><b>${mv.length ? r1(avg(mv)) + ' ' + MOODS[Math.round(avg(mv)) - 1][0] : '–'}</b><span>Average mood</span></div>
      <div class="tile"><b>${sv.length ? r1(avg(sv)) + ' h' : '–'}</b><span>Average sleep</span></div>
      <div class="tile"><b>${totalPct == null ? '–' : Math.round(totalPct) + '%'}</b><span>Habits done</span></div>
      <div class="tile"><b>${wins}</b><span>Small wins</span></div>
    </div>
    <div class="card chart"><h2>Mood</h2>${mv.length ? lineChart(moods, { min: 1, max: 5, yl: MOODS.map(m => m[0]) }) + '<div class="tip">Tap the chart for details</div>' + table(moods.filter(p => p.v).map(p => [fmtDate(p.k), MOODS[p.v - 1][1]]), ['Day', 'Mood']) : '<p class="muted">Check in on the Today tab to see your mood here.</p>'}</div>
    <div class="card chart"><h2>Sleep <span class="spacer"></span><span class="small muted">dashed line = 7 h</span></h2>${sv.length ? barChart(sleeps, { max: 12, goal: 7, unit: 'h' }) + '<div class="tip">Tap a bar for details</div>' + table(sleeps.filter(p => p.v != null).map(p => [fmtDate(p.k), r1(p.v) + ' h']), ['Day', 'Sleep']) : '<p class="muted">Log bed and wake times on the Today tab.</p>'}</div>
    <div class="card"><h2>Habit consistency</h2>${habitStats.map(({ h, n }) => `<div class="hbar"><div class="top"><span>${h.emoji} ${esc(h.name)}</span><span class="muted">${n}/${span.length} days</span></div><div class="track"><i style="width:${span.length ? n / span.length * 100 : 0}%"></i></div></div>`).join('') || '<p class="muted">No active habits.</p>'}</div>
    <div class="card soft"><h2>💡 What helps you</h2>${insights.length ? insights.map(t => `<div class="insight">${t}</div>`).join('') : '<p class="muted">After a week or two of check-ins, patterns about what lifts your mood will appear here.</p>'}</div>`;
}

/* ---------- SETTINGS ---------- */
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
function viewSettings() {
  const st = S.settings, ios = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const daysLogged = Object.keys(S.days).length;
  return `<div class="top"><div><h1>Settings</h1></div><a class="icon-btn" href="#today" aria-label="Back">✕</a></div><p class="sub">Make it yours.</p>
    <div class="card"><label class="field"><span>Your name</span><input type="text" data-set="name" value="${esc(st.name)}" maxlength="30"></label>
      <div class="label">Theme</div><div class="chips">${[['auto', 'Match device'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<button class="chip ${st.theme === v ? 'on' : ''}" data-a="theme" data-v="${v}">${l}</button>`).join('')}</div>
      <label class="switch" style="margin-top:12px"><span><b>“Just one thing” mode</b><br><span class="small muted">On heavy days, Today shows only a check-in and one tiny step.</span></span><input type="checkbox" data-set="oneThing" ${st.oneThing ? 'checked' : ''}></label></div>
    ${remSettings()}
    ${NATIVE ? `<div class="card"><h2>📱 App version</h2><p class="small muted">Build ${upd.build ?? '…'}${upd.latest != null ? (hasUpdate() ? ` · build ${upd.latest} is available` : ' · up to date') : ''}</p><div class="row"><button class="btn ghost small" data-a="chkupd">Check for updates</button>${hasUpdate() ? '<button class="btn small" data-a="getapk">Download update</button>' : ''}</div></div>`
      : `<div class="card soft"><h2>🤖 Android app</h2><p class="small muted">Real notifications even when closed. Before switching, tap <b>Export backup</b> below, then <b>Import backup</b> inside the app.</p><a class="btn small" style="text-decoration:none;display:inline-flex;align-items:center" href="${APK_URL}">Download Tend for Android</a></div>`}
    ${standalone || NATIVE ? '' : `<div class="card soft"><h2>📲 Put it on your home screen</h2>${installEvt ? '<button class="btn small" data-a="install">Install app</button>' : ios ? '<p>In Safari, tap <b>Share</b> → <b>Add to Home Screen</b>.</p>' : '<p>Open your browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>'}<p class="small muted" style="margin:6px 0 0">It works offline once installed.</p></div>`}
    <div class="card"><h2>🔒 Your data</h2><p class="small muted">Everything stays on this device — no accounts, no servers. ${daysLogged} day${daysLogged === 1 ? '' : 's'} logged. Back up now and then, especially before switching phones.</p>
      <div class="row"><button class="btn small" data-a="export">Export backup</button><label class="btn ghost small" style="display:inline-flex;align-items:center">Import backup<input type="file" accept="application/json,.json" data-a="import" hidden></label></div>
      <div class="row" style="margin-top:14px"><button class="btn danger small" data-a="reset">Erase everything</button></div></div>
    <p class="small muted center">Tend v1.2${NATIVE && upd.build != null ? ' (build ' + upd.build + ')' : ''} · made for ${esc(st.name || 'you')} 💚</p>`;
}

function remSettings() {
  const row = (id, label) => { const r = R()[id]; return `<div class="switch"><label style="display:flex;gap:10px;align-items:center;flex:1;cursor:pointer"><input type="checkbox" data-rem="${id}" ${r.on ? 'checked' : ''}><b>${label}</b></label><input type="time" data-remt="${id}" value="${r.time}" style="width:128px;flex:none" aria-label="${label} time"></div>`; };
  const anyOn = R().meds.on || R().checkin.on;
  let notif = '';
  if ('Notification' in window) {
    notif = Notification.permission === 'granted' ? '<p class="small muted" style="margin:10px 0 0">✓ Pop-up notifications are on while Tend is open or in the background.</p>'
      : Notification.permission === 'denied' ? '<p class="small muted" style="margin:10px 0 0">Pop-up notifications are blocked in your browser settings.</p>'
      : '<button class="btn ghost small" data-a="notifperm" style="margin-top:10px">Also pop up while Tend is open</button>';
  }
  return `<div class="card"><h2>🔔 Reminders</h2>
    ${row('meds', '💊 Meds')}${row('checkin', '🌙 Evening check-in')}
    <p class="small muted" style="margin-top:6px">At these times a gentle card shows on Today until you tick it off.</p>
    ${NATIVE ? `<p class="small muted">✓ Tend sends phone notifications at these times, even when it's closed. Already done for the day? That reminder is skipped.</p><button class="btn ghost small" data-a="testnotif">Send a test notification</button>` : `<div class="label">Alerts on your phone</div>
    <p class="small muted">Web apps can't reliably buzz your phone while closed, so the dependable way is a daily repeating alert in your calendar. Tapping it can open Tend.</p>
    ${anyOn ? `<div class="row"><button class="btn small" data-a="ics">📅 Add to Apple / phone calendar</button></div>
    <div class="row" style="margin-top:8px">${R().meds.on ? `<a class="btn ghost small" style="text-decoration:none;display:inline-flex;align-items:center" target="_blank" rel="noopener" href="${esc(gcalLink('meds', '💊 Take your meds', 'Tick it off in Tend'))}">Google Calendar: meds</a>` : ''}${R().checkin.on ? `<a class="btn ghost small" style="text-decoration:none;display:inline-flex;align-items:center" target="_blank" rel="noopener" href="${esc(gcalLink('checkin', '🌙 Evening check-in', 'Two minutes to close the day kindly'))}">Google Calendar: check-in</a>` : ''}</div>
    <p class="small muted" style="margin:8px 0 0">Changed a time later? Delete the old calendar event and add it again.</p>` : '<p class="small muted">Turn on a reminder to add it to your calendar.</p>'}
    ${notif}`}</div>`;
}

/* ---------- router ---------- */
const VIEWS = { today: viewToday, habits: viewHabits, journal: viewJournal, calm: viewCalm, trends: viewTrends, settings: viewSettings };
let current = null;
function render(scrollTop) {
  const tab = (location.hash.slice(1) || 'today');
  const v = VIEWS[tab] ? tab : 'today';
  if (v === 'settings' && !S.settings.remTip) { S.settings.remTip = true; save(); }
  if (v !== current) { stopBreath(); stopTimer(); ui.groundStep = -1; if (v !== 'journal') ui.jDate = null; }
  const y = scrollY;
  $('#view').innerHTML = VIEWS[v]();
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === v));
  if (v !== current || scrollTop) scrollTo(0, 0); else scrollTo(0, y);
  current = v;
}
addEventListener('hashchange', () => render(true));

/* ---------- actions ---------- */
const A = {
  mood(e) { day(e.k).mood = +e.v; save(); render(); if (+e.v <= 2) toast('Thanks for being honest. 💜'); },
  energy(e) { day(e.k).energy = +e.v; save(); render(); },
  htog(e) { const d = day(e.k); d.habits = d.habits || {}; d.habits[e.id] = !d.habits[e.id]; save(); render(); if (d.habits[e.id]) toast(pick(CHEERS, Date.now())); },
  hinc(e) {
    const d = day(e.k), h = S.habits.find(x => x.id === e.id); d.habits = d.habits || {};
    const before = isDone(h, d);
    d.habits[e.id] = Math.max(0, (d.habits[e.id] || 0) + +e.d); save(); render();
    if (!before && isDone(h, d)) toast(`${h.emoji} Goal reached!`);
  },
  sleepq(e) { const d = day(e.k); d.sleep = d.sleep || {}; d.sleep.q = d.sleep.q === +e.v ? null : +e.v; save(); render(); },
  move(e) { const d = day(e.k); d.moveMin = +e.v ? (d.moveMin || 0) + +e.v : 0; save(); render(); if (+e.v) toast('Movement logged 🚶'); },
  meal(e) { const d = day(e.k); d.meals = d.meals || {}; d.meals[e.v] = !d.meals[e.v]; save(); render(); },
  windel(e) { day(e.k).wins.splice(+e.i, 1); save(); render(); },
  oneskip() { ui.oneSkip++; render(); },
  onedone(e) {
    const k = today(), d = day(k);
    if (e.id) { const h = S.habits.find(x => x.id === e.id); d.habits = d.habits || {}; d.habits[h.id] = h.type === 'count' ? (d.habits[h.id] || 0) + 1 : true; }
    else { (d.wins = d.wins || []).push(e.t); }
    save(); render(); toast(pick(CHEERS, Date.now()));
  },
  remtip() { S.settings.remTip = true; save(); render(); },
  snooze(e) { const d = day(today()); d.snz = d.snz || {}; d.snz[e.v] = Date.now() + 3600e3; save(); scheduleReminders(); render(); toast("I'll remind you in an hour"); },
  medsdone() { const d = day(today()); d.habits = d.habits || {}; d.habits.meds = true; save(); render(); toast('💊 Done — nice.'); },
  eve() { eveDialog(); },
  pick(e, el) { day(e.k)[e.f2] = +e.v; save(); el.parentNode.querySelectorAll('.choice').forEach(b => { b.classList.toggle('on', b === el); b.setAttribute('aria-pressed', b === el); }); },
  ics() {
    const u = URL.createObjectURL(new Blob([icsText()], { type: 'text/calendar' }));
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) location.href = u;
    else { const a = document.createElement('a'); a.href = u; a.download = 'tend-reminders.ics'; a.click(); }
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  },
  async notifperm() { try { await Notification.requestPermission(); } catch (e) { /* ignore */ } render(); if (Notification.permission === 'granted') { notify('🌿 Tend', 'Notifications are on.', 'test'); scheduleReminders(); } },
  hedit(e) { habitDialog(e.id); },
  hnew() { habitDialog(null); },
  emo(e, el) { el.parentNode.querySelectorAll('button').forEach(b => b.classList.remove('on')); el.classList.add('on'); el.closest('form').elements.emoji.value = e.v; },
  dlgclose() { $('#dlg').close(); },
  harch(e) { const h = S.habits.find(x => x.id === e.id); h.archived = !h.archived; save(); $('#dlg').close(); render(); },
  hdel(e) { if (!confirm('Delete this habit? Its past check-ins will be hidden.')) return; S.habits = S.habits.filter(x => x.id !== e.id); save(); $('#dlg').close(); render(); },
  jday(e) { const k = addDays(ui.jDate || today(), +e.d); if (k > today()) return; ui.jDate = k; ui.pSkip = 0; render(true); },
  jgo(e) { ui.jDate = e.k; ui.pSkip = 0; render(true); },
  pskip() { ui.pSkip = (ui.pSkip || 0) + 1; render(); },
  bpat(e) { stopBreath(); ui.breath = e.v; render(); },
  btoggle() { breathTimer ? stopBreath() : startBreath(); },
  gnext() { ui.groundStep++; $('#ground').innerHTML = groundHTML(); },
  greset() { ui.groundStep = -1; $('#ground').innerHTML = groundHTML(); },
  tstart(e) { startTimer(+e.v); },
  tstop() { stopTimer(); $('#tdisp').textContent = '05:00'; $('#tchips').innerHTML = [1, 3, 5, 10, 15, 20].map(m => `<button class="chip" data-a="tstart" data-v="${m}">${m} min</button>`).join(''); },
  rescue(e) { const [em, t] = RESCUE[+e.i]; const d = day(today()); (d.wins = d.wins || []).push(`${em} ${t}`); save(); toast('Added to today\'s wins ✨'); },
  kind() { const el = $('#kind'), cur = el.textContent; let n; do { n = KIND[Math.random() * KIND.length | 0]; } while (n === cur); el.textContent = n; },
  range(e) { ui.range = +e.v; render(); },
  theme(e) { S.settings.theme = e.v; save(); applyTheme(); render(); },
  async install() { if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; render(); } },
  async export() {
    if (NATIVE && PLUG.Filesystem && PLUG.Share) {
      try {
        const f = await PLUG.Filesystem.writeFile({ path: `tend-backup-${today()}.json`, data: JSON.stringify(S, null, 2), directory: 'CACHE', encoding: 'utf8' });
        await PLUG.Share.share({ title: 'Tend backup', text: 'Tend backup', url: f.uri, dialogTitle: 'Save your Tend backup' });
      } catch (e) { if (!/cancel/i.test(String(e && e.message))) alert('Could not export: ' + (e && e.message)); }
      return;
    }
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `tend-backup-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('Backup saved');
  },
  getapk() { location.href = APK_URL; },
  chkupd() { toast('Checking…'); checkUpdate(true).then(() => toast(hasUpdate() ? 'Update available ✨' : "You're up to date")); },
  async testnotif() {
    const LN = PLUG.LocalNotifications; if (!LN) return;
    let p = await LN.checkPermissions(); if (p.display !== 'granted') p = await LN.requestPermissions();
    if (p.display !== 'granted') return alert('Notifications are turned off for Tend in Android settings.');
    await LN.schedule({ notifications: [{ id: 99, title: '🌿 Tend', body: 'Notifications work. See you at reminder time.', schedule: { at: new Date(Date.now() + 3000) }, smallIcon: 'ic_stat_tend', iconColor: '#5f8f80' }] });
    toast('Arriving in 3 seconds');
  },
  reset() { if (confirm('Erase all your data on this device? This cannot be undone.') && confirm('Really erase everything?')) { S = defaultState(); save(); applyTheme(); location.hash = '#today'; render(true); toast('Fresh start 🌱'); } },
};

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]');
  if (!el || el.tagName === 'INPUT') return;
  const fn = A[el.dataset.a]; if (fn) { ev.preventDefault(); fn(el.dataset, el); }
});
document.addEventListener('submit', ev => {
  const f = ev.target;
  if (f.dataset.form === 'win') {
    ev.preventDefault(); const v = f.w.value.trim(); if (!v) return;
    const d = day(f.dataset.k); (d.wins = d.wins || []).push(v); save(); render(); toast(pick(CHEERS, v.length));
  } else if (f.dataset.form === 'eve') {
    const d = day(f.dataset.k), E = f.elements, good = E.good.value.trim(), note = E.note.value.trim();
    if (good) { d.grat = d.grat || []; const i = [0, 1, 2].find(j => !d.grat[j]); if (i == null) (d.wins = d.wins || []).push(good); else d.grat[i] = good; }
    if (note) d.note = (d.note ? d.note + '\n\n' : '') + '🌙 ' + note;
    d.eve = true; save(); render();
    toast(`Day closed. Rest well${S.settings.name ? ', ' + S.settings.name : ''} 🌙`);
  } else if (f.dataset.form === 'habit') {
    const E = f.elements, name = E.name.value.trim(); if (!name) return;
    const data = { name, emoji: E.emoji.value, type: E.type.value, target: Math.max(1, +E.target.value || 1), unit: E.unit.value.trim() };
    if (f.dataset.id) Object.assign(S.habits.find(x => x.id === f.dataset.id), data);
    else S.habits.push({ id: uid(), ...data });
    save(); render();
  }
});
function setField(el) {
  const d = day(el.dataset.k), [a, b] = el.dataset.f.split('.');
  if (a === 'note') d.note = el.value;
  else if (a === 'grat') { d.grat = d.grat || []; d.grat[+b] = el.value; }
  else if (a === 'sleep') { d.sleep = d.sleep || {}; d.sleep[b] = el.value; }
  save();
}
document.addEventListener('input', ev => {
  const el = ev.target;
  if (el.dataset.f) { setField(el); const s = $('#saved'); if (s) { s.textContent = 'Saved ✓'; clearTimeout(s._t); s._t = setTimeout(() => s.textContent = '', 1200); } }
  if (el.dataset.set === 'name') { S.settings.name = el.value.trim(); save(); }
});
document.addEventListener('change', ev => {
  const el = ev.target;
  if (el.dataset.f && el.dataset.f.startsWith('sleep')) render();
  if (el.dataset.rem) { R()[el.dataset.rem].on = el.checked; save(); scheduleReminders(); render(); }
  if (el.dataset.remt && el.value) { R()[el.dataset.remt].time = el.value; save(); scheduleReminders(); render(); toast(`Reminder set for ${fmtTime(el.value)}`); }
  if (el.dataset.set === 'oneThing') { S.settings.oneThing = el.checked; save(); toast(el.checked ? 'Keeping it simple 🌿' : 'Showing everything'); }
  if (el.dataset.a === 'import' && el.files[0]) {
    el.files[0].text().then(t => {
      const s = JSON.parse(t);
      if (!(s && s.v === 1 && s.days && s.habits)) throw new Error('bad');
      if (!confirm('Replace your current data with this backup?')) return;
      S = s; save(); applyTheme(); render(); toast('Backup restored 💚');
    }).catch(() => alert("That file doesn't look like a Tend backup."));
  }
});
// chart tooltips (hover on desktop, tap on phone)
const showTip = ev => {
  const el = ev.target.closest && ev.target.closest('[data-tip]'); if (!el) return;
  const tip = el.closest('.chart').querySelector('.tip'); if (tip) tip.textContent = el.dataset.tip;
};
document.addEventListener('pointerover', showTip);
document.addEventListener('pointerdown', showTip);

/* ---------- boot ---------- */
applyTheme();
render(true);
scheduleReminders();
if (NATIVE) { planNative(); checkUpdate(); PLUG.LocalNotifications && PLUG.LocalNotifications.addListener('localNotificationActionPerformed', () => { location.hash = '#today'; }); }
// re-render Today when a new day starts while the app is open
let lastDay = today();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (today() !== lastDay) { lastDay = today(); ui.oneSkip = 0; render(true); } else if (current === 'today') render();
  scheduleReminders();
  if (NATIVE) { planNative(); checkUpdate(); }
});
if (!NATIVE && 'serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
