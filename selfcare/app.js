'use strict';
/* Tend v2 — routines, calm and growth. All data stays on this device (localStorage). */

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
const pick = (arr, seed) => arr[Math.abs(Math.floor(seed)) % arr.length];
const seedOf = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
const lc = s => (s.charAt(0).toLowerCase() + s.slice(1)).replace(/\bmy\b/g, 'your');
const weekStart = k => { const d = parseKey(k), dow = (d.getDay() + 6) % 7; return addDays(k, -dow); };

/* ---------- icons ---------- */
const ICONS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  wave: '<path d="M3 9c3-2 6 2 9 0s6 2 9 0M3 15c3-2 6 2 9 0s6 2 9 0"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  moon: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
  leaf: '<path d="M12 21V11M12 13c-4 0-7-3-7-7 4 0 7 3 7 7zM12 11c0-4 3-7 7-7 0 4-3 7-7 7z"/>',
  spark: '<path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  pill: '<rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-30 12 12.5)"/><path d="M10 7.5l4 7"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
};
const ic = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

/* ---------- content ---------- */
const ROUTINES = [
  { id: 'morning', name: 'Morning routine', short: 'Morning' },
  { id: 'afternoon', name: 'Afternoon reset', short: 'Afternoon' },
  { id: 'evening', name: 'Evening wind-down', short: 'Evening' },
];
const RIDX = { morning: 0, afternoon: 1, evening: 2 };
const routineNow = () => { const h = new Date().getHours(); return h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 17 ? 'afternoon' : 'evening'; };
const DEFAULT_ROUTINE = { water: 'afternoon', meds: 'morning', move: 'morning', stretch: 'evening', read: 'evening', nophone: 'evening', reach: 'afternoon', meditate: 'evening', outside: 'afternoon' };
const DEFAULT_STEPS = [
  { id: 'meds', name: 'Take my meds', type: 'check', routine: 'morning' },
  { id: 'move', name: 'Walk or move', type: 'check', routine: 'morning' },
  { id: 'water', name: 'Drink water', type: 'count', target: 8, unit: 'glasses', routine: 'afternoon' },
  { id: 'reach', name: 'Reach out to someone', type: 'check', routine: 'afternoon' },
  { id: 'stretch', name: 'Stretch for 5 minutes', type: 'check', routine: 'evening' },
  { id: 'read', name: 'Read 10 pages', type: 'check', routine: 'evening' },
  { id: 'nophone', name: 'Put my phone away by 10:30', type: 'check', routine: 'evening' },
];
const DEFAULT_GOALS = [
  { id: 'g-walk', name: 'Walk 4× a week', period: 'week', target: 4, step: 'move' },
  { id: 'g-phone', name: 'Phone-free nights', period: 'week', target: 5, step: 'nophone' },
  { id: 'g-books', name: 'Read 12 books this year', period: 'total', target: 12, count: 0 },
];
const MOODS = ['Heavy', 'Low', 'Okay', 'Good', 'Bright'];
const KIND = [
  'Low days are part of the pattern, not a failure.',
  "You don't have to earn rest.",
  'Small steps still move you forward.',
  'Missing a day changes nothing. Just pick up from here.',
  "Feelings are weather. They pass, even when it doesn't feel like it.",
  'Doing less today is allowed.',
  "You've gotten through every hard day so far.",
  'Be as kind to yourself as you would be to a friend.',
];
const RESCUE = ['Drink a glass of water', 'Open a window, take 3 slow breaths', 'Stretch for 60 seconds', 'Splash water on your face', 'Step outside for 2 minutes', 'Eat something small', 'Play one song you love', 'Send a text to someone', 'Lie down for 10 minutes, guilt-free', 'Tidy one tiny spot'];
const BREATHS = {
  easy: { name: 'Easy 4–6', desc: 'A longer out-breath tells your body it is safe.', steps: [['Breathe in', 4, 1], ['Breathe out', 6, 0]] },
  box: { name: 'Box breathing', desc: 'Steady and focusing when your mind races.', steps: [['Breathe in', 4, 1], ['Hold', 4, 1], ['Breathe out', 4, 0], ['Hold', 4, 0]] },
  sigh: { name: 'Calming sigh', desc: 'Two sips in, one long sigh out. Fastest way to settle.', steps: [['Breathe in', 2, .85], ['Sip in more', 1, 1], ['Long breath out', 6, 0]] },
  r478: { name: '4-7-8 sleep', desc: 'Slows everything down before bed.', steps: [['Breathe in', 4, 1], ['Hold', 7, 1], ['Breathe out', 8, 0]] },
};
const GROUND = [
  [5, 'things you can see', 'Look around slowly. Name them, out loud or in your head.'],
  [4, 'things you can feel', 'Your feet on the floor, fabric on your skin, the air.'],
  [3, 'things you can hear', 'Near sounds, far sounds, your own breath.'],
  [2, 'things you can smell', 'Or two smells you like, if nothing is around.'],
  [1, 'thing you can taste', 'Or one kind thing you can say to yourself.'],
];
const MILESTONES = [7, 30, 90, 180, 365, 730, 1095];

/* ---------- state ---------- */
function defaultState() {
  return {
    v: 1, v2: true, created: today(), days: {}, intentions: {},
    settings: { name: 'Johnny', theme: 'auto', reminders: { meds: { on: true, time: '09:00' }, checkin: { on: true, time: '21:00' } } },
    habits: DEFAULT_STEPS.map(h => ({ ...h })), goals: DEFAULT_GOALS.map(g => ({ ...g })),
  };
}
function migrate(s) {
  const def = defaultState(), st = s.settings || {};
  s.settings = { ...def.settings, ...st, reminders: { ...def.settings.reminders, ...(st.reminders || {}) } };
  if (!s.v2) {
    const RENAME = { 'Meds / vitamins': 'Take my meds', 'No phone in bed': 'Put my phone away before bed' };
    s.habits.forEach(h => { if (RENAME[h.name]) h.name = RENAME[h.name]; delete h.emoji; });
    s.v2 = true;
  }
  s.habits.forEach(h => { if (!h.routine) h.routine = DEFAULT_ROUTINE[h.id] || 'afternoon'; });
  if (!s.goals) s.goals = def.goals.filter(g => !g.step || s.habits.some(h => h.id === g.step && !h.archived));
  if (!s.intentions) s.intentions = {};
  if (!s.created) s.created = Object.keys(s.days).sort()[0] || today();
  return s;
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1 && s.days && s.habits) return migrate(s); } catch (e) { /* fresh */ }
  return defaultState();
}
let S = load();
const save = () => { localStorage.setItem(KEY, JSON.stringify(S)); if (NATIVE) { clearTimeout(save._t); save._t = setTimeout(planNative, 800); } };
const day = k => S.days[k] || (S.days[k] = {});
const peek = k => S.days[k] || {};
const activeHabits = () => S.habits.filter(h => !h.archived);
const stepsOf = r => activeHabits().filter(h => h.routine === r);
const hval = (h, d) => (d.habits || {})[h.id];
const isDone = (h, d) => h.type === 'count' ? (hval(h, d) || 0) >= (h.target || 1) : !!hval(h, d);
const showedUp = d => activeHabits().some(h => hval(h, d)) || !!d.eve;
const ui = { open: null, breath: 'easy', groundStep: -1 };

/* ---------- Android app (Capacitor) ---------- */
const CAP = window.Capacitor;
const NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
const PLUG = NATIVE ? CAP.Plugins : {};
const REPO = 'Johnny7265/Johnny7265.github.io';
const APK_URL = `https://github.com/${REPO}/releases/latest/download/tend.apk`;
const upd = { build: null, latest: null };

/* ---------- reminders ---------- */
const R = () => S.settings.reminders;
const nowHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fmtTime = t => { const [h, m] = t.split(':').map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
const snoozed = (d, id) => ((d.snz || {})[id] || 0) > Date.now();
const medsDue = (k = today()) => { const r = R().meds, d = peek(k); return r.on && nowHM() >= r.time && !(d.habits || {}).meds && !snoozed(d, 'meds'); };
const eveDue = (k = today()) => { const r = R().checkin, d = peek(k); return r.on && nowHM() >= r.time && !d.eve && !snoozed(d, 'checkin'); };
const REM_TEXT = { meds: ['Meds time', "Tap when you've taken them."], checkin: ['Close the day', 'Two minutes to wind down kindly.'] };
let remTimers = [];
function scheduleReminders() {
  remTimers.forEach(clearTimeout); remTimers = [];
  Object.keys(REM_TEXT).forEach(id => {
    const r = R()[id]; if (!r.on) return;
    const [h, m] = r.time.split(':').map(Number), at = new Date(); at.setHours(h, m, 0, 0);
    const snz = (peek(today()).snz || {})[id], t = snz && snz > Date.now() ? snz : at.getTime(), ms = t - Date.now();
    if (ms <= 0 || ms > 864e5) return;
    remTimers.push(setTimeout(() => { if (!(id === 'meds' ? medsDue() : eveDue())) return; if (current === 'today') render(); notify(...REM_TEXT[id], id); }, ms + 500));
  });
}
async function notify(title, body, tag) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const opt = { body, tag, icon: 'icon-192.png', badge: 'icon-192.png', data: { url: './#today' } };
  try { const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (reg) reg.showNotification(title, opt); else new Notification(title, opt); } catch (e) { /* unavailable */ }
}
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
        if (i === 0) { const d = peek(k), snz = (d.snz || {})[id]; if (id === 'meds' ? (d.habits || {}).meds : d.eve) continue; if (snz && snz > now) at.setTime(snz); }
        if (at.getTime() <= now + 5000) continue;
        list.push({ id: base + i, title: REM_TEXT[id][0], body: REM_TEXT[id][1], schedule: { at, allowWhileIdle: true }, smallIcon: 'ic_stat_tend', iconColor: '#A9502C' });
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
const appUrl = () => location.origin + location.pathname + '#today';
function icsText() {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const list = [['meds', 'Take your meds', 'Tick it off in Tend'], ['checkin', 'Close the day in Tend', 'Two minutes to wind down kindly']];
  const ev = list.filter(([id]) => R()[id].on).map(([id, sum, desc]) => [
    'BEGIN:VEVENT', `UID:tend-${id}-${Date.now()}@tend`, `DTSTAMP:${stamp}`,
    `DTSTART:${today().replace(/-/g, '')}T${R()[id].time.replace(':', '')}00`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY',
    `SUMMARY:${sum}`, `DESCRIPTION:${desc} — ${appUrl()}`, `URL:${appUrl()}`, 'TRANSP:TRANSPARENT',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${sum}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n'));
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tend//Self-care//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...ev, 'END:VCALENDAR'].join('\r\n') + '\r\n';
}

/* ---------- progress & insights ---------- */
function goalProgress(g) {
  const k = today();
  if (g.step) {
    const h = S.habits.find(x => x.id === g.step); if (!h) return 0;
    if (g.period === 'week') { let n = 0; for (let x = weekStart(k); x <= k; x = addDays(x, 1)) if (isDone(h, peek(x))) n++; return n; }
    return Object.keys(S.days).filter(x => isDone(h, S.days[x])).length;
  }
  return g.period === 'week' ? ((g.log || {})[weekStart(k)] || 0) : (g.count || 0);
}
function stats() {
  const k = today(), keys = Object.keys(S.days);
  const daysShowing = keys.filter(x => showedUp(S.days[x])).length;
  const steps = activeHabits(), monthStart = k.slice(0, 8) + '01', from = S.created > monthStart ? S.created : monthStart;
  let done = 0, possible = 0;
  for (let x = from; x <= k; x = addDays(x, 1)) { const d = peek(x); possible += steps.length; done += steps.filter(h => isDone(h, d)).length; }
  return { daysShowing, monthPct: possible ? Math.round(done / possible * 100) : 0 };
}
function computeInsights() {
  const out = [], past = Object.keys(S.days).filter(k => k < today()).sort(), steps = activeHabits();
  const eve = stepsOf('evening'), eveDone = d => eve.length > 0 && eve.every(h => isDone(h, d));
  if (eve.length) steps.filter(h => h.routine !== 'evening').forEach(h => {
    const a = [], b = []; past.forEach(k => { const d = S.days[k]; (isDone(h, d) ? a : b).push(eveDone(d) ? 1 : 0); });
    if (a.length >= 4 && b.length >= 4) { const pa = avg(a), pb = avg(b); if (pa - pb >= .2) out.push({ h: h.id, s: pa - pb, t: `On days you ${lc(h.name)}, you finish your evening wind-down ${Math.round(pa * 100)}% of the time, versus ${Math.round(pb * 100)}% otherwise.` }); }
  });
  steps.forEach(h => {
    const a = [], b = []; past.forEach(k => { const d = S.days[k]; if (!d.mood) return; (isDone(h, d) ? a : b).push(d.mood); });
    if (a.length >= 4 && b.length >= 4 && avg(a) - avg(b) >= .4) out.push({ h: h.id, s: (avg(a) - avg(b)) / 2, t: `Your days feel better when you ${lc(h.name)}: ${r1(avg(a))} versus ${r1(avg(b))} out of 5.` });
  });
  const last30 = [...Array(30)].map((_, i) => addDays(today(), -i - 1));
  const best = steps.map(h => ({ h, n: last30.filter(k => isDone(h, peek(k))).length })).sort((a, b) => b.n - a.n)[0];
  if (best && best.n >= 5) out.push({ s: .05, t: `Your steadiest step is “${best.h.name}”: ${best.n} of the last 30 days.` });
  const wk = o => [...Array(7)].map((_, i) => addDays(today(), -i - o)).reduce((s, k) => s + steps.filter(h => isDone(h, peek(k))).length, 0);
  const tw = wk(0), lw = wk(7);
  if (lw >= 5 && tw > lw * 1.15) out.push({ s: .15, t: `You did ${tw - lw} more kind things this week than last week. That's momentum.` });
  if (past.length >= 21) {
    const by = [0, 0, 0, 0, 0, 0, 0].map(() => []);
    past.forEach(k => { const d = S.days[k]; by[parseKey(k).getDay()].push(steps.length ? steps.filter(h => isDone(h, d)).length / steps.length : 0); });
    const top = by.map((a, i) => ({ i, v: avg(a) })).filter(x => x.v != null).sort((a, b) => b.v - a.v)[0];
    if (top && top.v > .3) out.push({ s: .03, t: `${new Date(2024, 0, 7 + top.i).toLocaleDateString(undefined, { weekday: 'long' })}s are your strongest day of the week.` });
  }
  const seen = new Set();
  return out.sort((a, b) => b.s - a.s).filter(x => !x.h || !seen.has(x.h) && seen.add(x.h)).map(x => x.t);
}

/* ---------- helpers ---------- */
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200); }
const CHEERS = ['Nice. That counts.', 'Done. Be proud of that.', 'One more kind thing for you.', 'Lovely.', 'Look at you, showing up.'];
function greeting() { const h = new Date().getHours(); return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }
function applyTheme() {
  const t = S.settings.theme === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : S.settings.theme;
  document.documentElement.dataset.theme = t;
  $('meta[name=theme-color]').content = t === 'dark' ? '#1D1915' : '#F5EFE6';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
const dlg = () => $('#dlg');
function openDialog(html) { const d = dlg(); d.innerHTML = html; if (!d.open) d.showModal(); }

/* ---------- TODAY ---------- */
function sunArc(n, total) {
  const now = new Date(), hr = now.getHours() + now.getMinutes() / 60, night = hr < 6 || hr >= 22;
  const f = Math.max(0, Math.min(1, (hr - 6) / 16)), th = Math.PI * (1 - f);
  const x = (175 + 161 * Math.cos(th)).toFixed(1), y = (116 - 100 * Math.sin(th)).toFixed(1);
  const body = night ? `<path transform="translate(${(x - 14).toFixed(1)} ${(y - 14).toFixed(1)}) scale(1.2)" d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" class="moon"/>`
    : `<circle cx="${x}" cy="${y}" r="24" class="sun-glow"/><circle cx="${x}" cy="${y}" r="14" class="sun"/>`;
  return `<div class="arc"><svg viewBox="0 0 350 128" aria-hidden="true">
    <path d="M14 116 A161 100 0 0 1 336 116" class="arc-track"/>
    ${f > 0 && !night ? `<path d="M14 116 A161 100 0 0 1 ${x} ${y}" class="arc-done"/>` : ''}${body}
    <path d="M0 116 H350" class="ground"/><path d="M30 116 c20 -26 50 -26 70 0z" class="hill1"/><path d="M230 116 c24 -34 70 -34 96 0z" class="hill2"/>
  </svg><div class="arc-label"><b class="serif">${n} of ${total}</b><span>kind things done today</span></div></div>`;
}
function stepRow(h, k) {
  const d = peek(k), v = hval(h, d), done = isDone(h, d);
  if (h.type === 'count') {
    return `<div class="step ${done ? 'done' : ''}"><button class="box" data-a="hinc" data-id="${h.id}" data-k="${k}" data-d="1" aria-label="Add one">${done ? ic('check', 14) : ''}</button>
      <span class="nm">${esc(h.name)}<small>${v || 0} of ${h.target}${h.unit ? ' ' + esc(h.unit) : ''}</small></span>
      <span class="counter"><button data-a="hinc" data-id="${h.id}" data-k="${k}" data-d="-1" aria-label="One less">${ic('minus', 16)}</button><button data-a="hinc" data-id="${h.id}" data-k="${k}" data-d="1" aria-label="One more">${ic('plus', 16)}</button></span></div>`;
  }
  return `<button class="step ${done ? 'done' : ''}" data-a="htog" data-id="${h.id}" data-k="${k}" aria-pressed="${done}"><span class="box">${done ? ic('check', 14) : ''}</span><span class="nm">${esc(h.name)}</span></button>`;
}
function routineItem(r, k, now, last) {
  const list = stepsOf(r.id); if (!list.length) return '';
  const d = peek(k), n = list.filter(h => isDone(h, d)).length, all = n === list.length;
  const isNow = r.id === now, before = RIDX[r.id] < RIDX[now];
  const open = ui.open ? ui.open === r.id : isNow;
  const node = all ? `<span class="node done">${ic('check', 13)}</span>` : `<span class="node ${isNow ? 'now' : n ? 'part' : ''}"></span>`;
  let body;
  if (open) {
    const close = r.id === 'evening' ? (d.eve ? `<p class="small muted" style="margin:8px 0 6px">Day closed. Rest well.</p>` : `<button class="btn sm olive close-day" data-a="eve">${ic('moon', 16)}Close the day</button>`) : '';
    body = `<div class="card tl-card"><button class="tl-head" data-a="open" data-v="${r.id}" aria-expanded="true"><b>${r.name}</b>${isNow ? '<span class="now-tag">NOW</span>' : ic('down', 18)}</button>
      ${list.map(h => stepRow(h, k)).join('')}${close}</div>`;
  } else {
    const sum = all ? list.map(h => h.name).join(' · ') + ' — all done' : before ? `${n} of ${list.length} done · tap to finish` : `${list.length} step${list.length > 1 ? 's' : ''}${isNow ? '' : ' · later'}`;
    body = `<button class="tl-sum" data-a="open" data-v="${r.id}" aria-expanded="false"><b>${r.name}</b><small>${esc(sum)}</small></button>`;
  }
  return `<div class="tl"><div class="tl-rail">${node}${last ? '' : '<span class="bar"></span>'}</div><div class="tl-body">${body}</div></div>`;
}
function noticeCards(k) {
  let h = '';
  if (hasUpdate()) h += `<div class="notice olive"><span class="badge">${ic('download', 18)}</span><div class="stack"><p>A new version of Tend is ready. Your data stays put.</p><div class="row"><button class="btn sm olive" data-a="getapk">Update</button></div></div></div>`;
  if (medsDue(k)) h += `<div class="notice clay"><span class="badge">${ic('pill', 18)}</span><div class="stack"><p><b>Meds time.</b> Your ${fmtTime(R().meds.time)} reminder.</p><div class="row"><button class="btn sm" data-a="medsdone">Took them</button><button class="btn sm ghost" data-a="snooze" data-v="meds">In 1 hour</button></div></div></div>`;
  if (eveDue(k)) h += `<div class="notice olive"><span class="badge">${ic('moon', 18)}</span><div class="stack"><p><b>Time to close the day.</b> Two minutes to wind down kindly.</p><div class="row"><button class="btn sm olive" data-a="eve">Start</button><button class="btn sm ghost" data-a="snooze" data-v="checkin">Later</button></div></div></div>`;
  return h;
}
function viewToday() {
  const k = today(), d = peek(k), now = routineNow(), steps = activeHabits(), done = steps.filter(h => isDone(h, d)).length;
  const routines = ROUTINES.filter(r => stepsOf(r.id).length), ins = computeInsights();
  const insight = ins.length ? pick(ins, seedOf(k)) : 'Tick things off for a week or so and Tend will start noticing what helps you most.';
  return `<header class="top"><div><p class="eyebrow">${fmtDate(k, { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>${greeting()}${S.settings.name ? ',<br>' + esc(S.settings.name) : ''}</h1></div>
    <div class="top-actions"><a class="pill" href="#calm" aria-label="SOS: calm tools">${ic('wave', 16)}SOS</a><a class="icon-btn" href="#settings" aria-label="Settings">${ic('gear')}</a></div></header>
    ${sunArc(done, steps.length)}
    ${noticeCards(k)}
    <div class="timeline">${routines.map((r, i) => routineItem(r, k, now, i === routines.length - 1)).join('') || `<p class="muted">No routines yet.</p>`}</div>
    <div class="row" style="margin:-4px 0 14px 38px"><a class="btn sm ghost" href="#settings?routines">${ic('edit', 16)}Edit routines</a></div>
    <div class="notice olive" style="margin-top:4px"><span class="badge">${ic('leaf', 18)}</span><p>${esc(insight)}</p></div>`;
}

/* ---------- GROWTH ---------- */
function viewGrowth() {
  const st = stats(), wk = weekStart(today()), intent = S.intentions[wk];
  const ins = computeInsights();
  const refl = Object.keys(S.days).filter(k => S.days[k].note || (S.days[k].grat || []).some(Boolean)).sort().reverse().slice(0, 3);
  const goals = S.goals.map(g => {
    const p = goalProgress(g), t = g.target || 1;
    const prog = t <= 7 ? `<span class="pips" aria-hidden="true">${[...Array(t)].map((_, i) => `<i class="${i < p ? 'on' : ''}"></i>`).join('')}</span>`
      : `<span class="gbar" aria-hidden="true"><span class="t"><i style="width:${Math.min(100, p / t * 100)}%"></i></span></span>`;
    return `<button class="goal" data-a="goal" data-id="${g.id}"><span class="nm">${esc(g.name)}<small>${p >= t ? `Done${g.period === 'week' ? ' this week' : ''} · ${p} of ${t}` : `${p} of ${t}${g.period === 'week' ? ' this week' : ''}`}</small></span>${prog}</button>`;
  }).join('');
  return `<header><p class="eyebrow">Your path · ${new Date().toLocaleDateString(undefined, { month: 'long' })}</p><h1>${st.daysShowing >= 3 ? 'Look how far<br>you’ve come' : 'Every path<br>starts here'}</h1></header>
    <div class="card path-card"><svg viewBox="0 0 334 230" role="img" aria-label="Your path: ${st.daysShowing} days showing up">
      <path d="M28 120 c8 -14 22 -14 30 0z" class="hill1"/><path d="M262 150 c10 -18 30 -18 40 0z" class="hill2"/><path d="M40 40 c6 -10 16 -10 22 0z" class="hill1"/>
      <path id="trail" d="M8 200 c40 -20 70 -30 102 -12 c40 18 80 10 96 -20 c18 -34 -40 -50 -20 -84 c16 -28 60 -30 96 -48" class="trail-bg"/>
      <path id="trailDone" d="M8 200 c40 -20 70 -30 102 -12 c40 18 80 10 96 -20 c18 -34 -40 -50 -20 -84 c16 -28 60 -30 96 -48" class="trail-done"/>
      <path d="M282 36 V8" class="flag-pole"/><path d="M282 8 l18 6 -18 7z" class="flag"/>
      <g id="marks"></g></svg>
      <div class="stats"><span class="stat"><b>${st.daysShowing}</b><span>day${st.daysShowing === 1 ? '' : 's'} showing up</span></span><span class="stat"><b>${st.monthPct}%</b><span>routines this month</span></span></div></div>
    <button class="intention" data-a="intent"><small>This week’s intention</small><span>${intent ? esc(intent) : 'Tap to set one gentle intention for the week.'}</span></button>
    <div class="section"><div class="sec-head"><h2>Goals</h2><button class="link" data-a="goalnew">${ic('plus', 16)}Add</button></div>
      <div class="card" style="padding:4px 16px">${goals || '<p class="muted" style="padding:12px 0">No goals yet. Add one small, kind goal.</p>'}</div></div>
    <div class="section"><div class="sec-head"><h2>What helps you</h2></div>
      <div class="card" style="padding:4px 16px">${ins.length ? ins.slice(0, 4).map(t => `<div class="insight">${ic('spark', 18)}<span>${esc(t)}</span></div>`).join('') : `<div class="insight">${ic('spark', 18)}<span>After a week or two, Tend will show patterns here, like which mornings lead to your best evenings.</span></div>`}</div></div>
    ${refl.length ? `<div class="section"><div class="sec-head"><h2>Reflections</h2></div><div class="card" style="padding:4px 16px">${refl.map(k => { const e = S.days[k]; return `<div class="refl"><small>${fmtDate(k)}${e.mood ? ' · ' + MOODS[e.mood - 1] : ''}</small><p>${esc(e.note || (e.grat || []).filter(Boolean).join(' · '))}</p></div>`; }).join('')}</div></div>` : ''}`;
}
function drawPath() {
  const trail = $('#trail'), marks = $('#marks'); if (!trail || !marks || !trail.getTotalLength) return;
  const L = trail.getTotalLength(), n = stats().daysShowing;
  const next = MILESTONES.find(m => m > n) || n + 365, prev = [...MILESTONES].reverse().find(m => m <= n) || 0;
  const a = prev ? .38 : .08, b = .84, you = a + (b - a) * Math.min(1, (n - prev) / (next - prev));
  $('#trailDone').setAttribute('stroke-dasharray', `${(L * you).toFixed(1)} ${L.toFixed(1)}`);
  const mark = (f, cls, label, lcls = '') => {
    const p = trail.getPointAtLength(L * f), right = p.x < 190;
    return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="10" class="${cls}"/><text x="${(right ? p.x + 16 : p.x - 16).toFixed(1)}" y="${(p.y + 4).toFixed(1)}" text-anchor="${right ? 'start' : 'end'}" class="pm-label ${lcls}">${label}</text>`;
  };
  marks.innerHTML = (n ? mark(.08, 'pm-done', 'Started') : '') + (prev ? mark(.38, 'pm-done', `${prev} days`) : '') + mark(b, 'pm-next', `${next} days`) + mark(you, 'pm-you', 'You are here', 'you');
}

/* ---------- CALM ---------- */
function viewCalm() {
  const b = BREATHS[ui.breath];
  return `<header><p class="eyebrow">Calm</p><h1>Pause here as long<br>as you need</h1></header>
    <div class="feel">
      <button data-a="feel" data-v="anxious"><b>Anxious</b><small>Box breathing</small></button>
      <button data-a="feel" data-v="overwhelmed"><b>Overwhelmed</b><small>5-4-3-2-1 grounding</small></button>
      <button data-a="feel" data-v="drained"><b>Drained</b><small>One tiny thing</small></button>
      <button data-a="feel" data-v="sleep"><b>Can’t sleep</b><small>4-7-8 breathing</small></button>
    </div>
    <div class="section card" id="breathe"><h2>Breathe</h2>
      <div class="chips" style="margin-top:10px">${Object.entries(BREATHS).map(([id, x]) => `<button class="chip ${id === ui.breath ? 'on' : ''}" data-a="bpat" data-v="${id}">${x.name}</button>`).join('')}</div>
      <p class="small muted" style="margin-top:10px">${b.desc}</p>
      <div class="breath-wrap"><div class="breath-ring"></div><div class="breath" id="ball"></div><div class="breath-text" id="btext"><b>Ready when you are</b></div></div>
      <div class="row" style="justify-content:center"><button class="btn" id="bbtn" data-a="btoggle">Start</button><span class="small muted" id="bround"></span></div></div>
    <div class="section card" id="ground"><h2>Ground yourself</h2><div id="groundBody" style="margin-top:8px">${groundHTML()}</div></div>
    <div class="section card"><h2>Quiet timer</h2><div class="big-time" id="tdisp">05:00</div>
      <div class="chips" style="justify-content:center" id="tchips">${timerChips()}</div>
      <p class="small muted" style="text-align:center;margin-top:10px">A soft bell plays at the end.</p></div>
    <div class="section card" id="rescue"><h2>One tiny thing</h2><p class="small muted" style="margin:4px 0 12px">When everything feels like too much, pick just one.</p>
      <div class="chips">${RESCUE.map((t, i) => `<button class="chip" data-a="rescue" data-i="${i}">${t}</button>`).join('')}</div></div>
    <div class="section card"><h2>A kind thought</h2><p class="kind" id="kind">${pick(KIND, Date.now() / 1000)}</p><button class="btn sm ghost" data-a="kind">Another</button></div>`;
}
const timerChips = () => [1, 3, 5, 10, 15, 20].map(m => `<button class="chip" data-a="tstart" data-v="${m}">${m} min</button>`).join('');
function groundHTML() {
  const s = ui.groundStep;
  if (s < 0) return `<p class="small muted" style="margin-bottom:12px">Brings you back to the present when your mind is racing or foggy.</p><button class="btn sm" data-a="gnext">Begin</button>`;
  if (s >= GROUND.length) return `<div class="ground-step"><div class="t">Well done</div><p>Notice how you feel now. Even a little different counts.</p><button class="btn sm ghost" data-a="greset">Start again</button></div>`;
  const [n, t, h] = GROUND[s];
  return `<div class="ground-step"><div class="n">${n}</div><div class="t">${t}</div><p>${h}</p><button class="btn sm" data-a="gnext">Next</button></div>`;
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
    const [label, secs, scale] = steps[i]; let left = secs;
    ball.style.transitionDuration = secs + 's'; ball.style.transform = `scale(${.5 + .5 * scale})`;
    const txt = $('#btext'), show = () => { txt.innerHTML = `<b>${label}</b><span>${left}</span>`; }; show();
    if (navigator.vibrate) navigator.vibrate(15);
    const count = () => { left--; if (left > 0) { show(); breathTimer = setTimeout(count, 1000); } else { i = (i + 1) % steps.length; if (!i) { round++; $('#bround').textContent = `${round} round${round > 1 ? 's' : ''}`; } tick(); } };
    breathTimer = setTimeout(count, 1000);
  };
  tick();
}
function bell() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const now = actx.currentTime;
    [[528, .25], [792, .12], [1056, .06]].forEach(([f, g]) => {
      const o = actx.createOscillator(), v = actx.createGain(); o.type = 'sine'; o.frequency.value = f;
      v.gain.setValueAtTime(0, now); v.gain.linearRampToValueAtTime(g, now + .02); v.gain.exponentialRampToValueAtTime(.0001, now + 4);
      o.connect(v).connect(actx.destination); o.start(now); o.stop(now + 4.1);
    });
  } catch (e) { /* no audio */ }
}
function stopTimer() { clearInterval(timerInt); timerInt = null; }
function startTimer(min) {
  stopTimer();
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no audio */ }
  const end = Date.now() + min * 60000;
  const disp = () => {
    const el = $('#tdisp'); if (!el) return stopTimer();
    const left = Math.max(0, Math.round((end - Date.now()) / 1000));
    el.textContent = `${pad(left / 60 | 0)}:${pad(left % 60)}`;
    if (!left) { stopTimer(); bell(); toast('Time is up. Welcome back.'); $('#tchips').innerHTML = timerChips(); }
  };
  disp(); timerInt = setInterval(disp, 500);
  $('#tchips').innerHTML = `<button class="chip" data-a="tstop">Stop</button>`;
}

/* ---------- SETTINGS ---------- */
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
function viewSettings() {
  const st = S.settings, standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const remRow = (id, label) => { const r = R()[id]; return `<div class="switch"><input type="checkbox" id="rem-${id}" data-rem="${id}" ${r.on ? 'checked' : ''}><label for="rem-${id}" class="grow" style="font-weight:700">${label}</label><input type="time" data-remt="${id}" value="${r.time}" style="width:148px;flex:none" aria-label="${label} time"></div>`; };
  const anyOn = R().meds.on || R().checkin.on;
  let alerts;
  if (NATIVE) alerts = `<p class="small muted" style="margin-top:6px">Tend sends a notification at these times, even when closed, and skips it if you've already done it.</p><button class="btn sm ghost" data-a="testnotif" style="margin-top:10px">Send a test notification</button>`;
  else {
    const n = 'Notification' in window ? (Notification.permission === 'granted' ? '<p class="small muted" style="margin-top:8px">Pop-ups are on while Tend is open.</p>' : Notification.permission === 'denied' ? '' : '<button class="btn sm ghost" data-a="notifperm" style="margin-top:8px">Pop up while Tend is open</button>') : '';
    alerts = `<p class="small muted" style="margin-top:6px">In the browser, Tend can only remind you while it's open. For reliable alerts, get the Android app or add them to your calendar.</p>${anyOn ? `<button class="btn sm ghost" data-a="ics" style="margin-top:10px">Add to calendar</button>` : ''}${n}`;
  }
  const editBtn = h => `<button class="icon-btn" data-a="hedit" data-id="${h.id}" aria-label="Edit ${esc(h.name)}">${ic('edit', 18)}</button>`;
  const routines = ROUTINES.map(r => `<p class="group-label">${r.short}</p>${stepsOf(r.id).map(h => `<div class="list-row"><span class="nm">${esc(h.name)}${h.type === 'count' ? `<small>${h.target} ${esc(h.unit || 'times')} a day</small>` : ''}</span>${editBtn(h)}</div>`).join('') || '<p class="small muted" style="padding:6px 0">Nothing here yet.</p>'}`).join('');
  const paused = S.habits.filter(h => h.archived);
  return `<header class="top"><div><p class="eyebrow">Settings</p><h1>Make it yours</h1></div><a class="icon-btn" href="#today" aria-label="Back">${ic('back')}</a></header>
    <div class="section card"><label class="field"><span>Your name</span><input type="text" data-set="name" value="${esc(st.name)}" maxlength="30"></label>
      <div class="field" style="margin:0"><span>Appearance</span><div class="seg">${[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<button class="${st.theme === v ? 'on' : ''}" data-a="theme" data-v="${v}">${l}</button>`).join('')}</div></div></div>
    <div class="section" id="routines"><div class="sec-head"><h2>Routines</h2><button class="link" data-a="hnew">${ic('plus', 16)}Add step</button></div>
      <div class="card" style="padding-top:4px">${routines}${paused.length ? `<p class="group-label">Paused</p>${paused.map(h => `<div class="list-row"><span class="nm" style="color:var(--muted)">${esc(h.name)}</span>${editBtn(h)}</div>`).join('')}` : ''}</div></div>
    <div class="section"><div class="sec-head"><h2>Reminders</h2></div><div class="card">${remRow('meds', 'Meds')}${remRow('checkin', 'Close the day')}${alerts}</div></div>
    ${NATIVE ? `<div class="section"><div class="sec-head"><h2>App</h2></div><div class="card"><p class="small muted">Build ${upd.build ?? '…'}${upd.latest != null ? (hasUpdate() ? ` · build ${upd.latest} is available` : ' · up to date') : ''}</p><div class="row" style="margin-top:10px"><button class="btn sm ghost" data-a="chkupd">Check for updates</button>${hasUpdate() ? '<button class="btn sm" data-a="getapk">Update</button>' : ''}</div></div></div>`
      : `<div class="section"><div class="sec-head"><h2>Android app</h2></div><div class="card"><p class="small muted">Real reminders even when closed. Export a backup below first, then import it in the app.</p><div class="row" style="margin-top:10px"><a class="btn sm" href="${APK_URL}">${ic('download', 16)}Download for Android</a>${!standalone && installEvt ? '<button class="btn sm ghost" data-a="install">Install web app</button>' : ''}</div></div></div>`}
    <div class="section"><div class="sec-head"><h2>Your data</h2></div><div class="card"><p class="small muted">Everything stays on this device. No account, no servers. Back up now and then.</p>
      <div class="row" style="margin-top:10px"><button class="btn sm" data-a="export">Export backup</button><label class="btn sm ghost">Import backup<input type="file" accept="application/json,.json" data-a="import" hidden></label></div>
      <div class="row" style="margin-top:14px"><button class="btn sm danger" data-a="reset">Erase everything</button></div></div></div>
    <p class="small muted" style="text-align:center;margin-top:22px">Tend 2.0${NATIVE && upd.build != null ? ' (build ' + upd.build + ')' : ''} · made for ${esc(st.name || 'you')}</p>`;
}

/* ---------- dialogs ---------- */
function stepDialog(id) {
  const h = S.habits.find(x => x.id === id) || { id: '', name: '', type: 'check', target: 3, unit: '', routine: routineNow() };
  openDialog(`<form method="dialog" data-form="step" data-id="${h.id}"><h2>${h.id ? 'Edit step' : 'New step'}</h2>
    <label class="field"><span>What do you want to do?</span><input type="text" name="name" value="${esc(h.name)}" required maxlength="50" placeholder="e.g. Walk after lunch"></label>
    <label class="field"><span>When</span><select name="routine">${ROUTINES.map(r => `<option value="${r.id}" ${h.routine === r.id ? 'selected' : ''}>${r.name}</option>`).join('')}</select></label>
    <label class="field"><span>Kind</span><select name="type"><option value="check" ${h.type === 'check' ? 'selected' : ''}>Done or not done</option><option value="count" ${h.type === 'count' ? 'selected' : ''}>Count up to a daily goal</option></select></label>
    <div class="grid2"><label class="field"><span>Daily goal</span><input type="number" name="target" min="1" max="99" value="${h.target || 3}"></label><label class="field"><span>Unit</span><input type="text" name="unit" value="${esc(h.unit || '')}" maxlength="20" placeholder="glasses"></label></div>
    <div class="row" style="margin-top:6px">${h.id ? `<button type="button" class="btn sm ghost" data-a="harch" data-id="${h.id}">${h.archived ? 'Resume' : 'Pause'}</button><button type="button" class="btn sm danger" data-a="hdel" data-id="${h.id}">Delete</button>` : ''}
      <span class="grow"></span><button type="button" class="btn sm ghost" data-a="dlgclose">Cancel</button><button class="btn sm" value="save">Save</button></div></form>`);
}
function goalDialog(id) {
  const g = S.goals.find(x => x.id === id) || { id: '', name: '', period: 'week', target: 3, step: '' };
  const p = g.id ? goalProgress(g) : 0, manual = g.id && !g.step;
  openDialog(`<form method="dialog" data-form="goal" data-id="${g.id}"><h2>${g.id ? esc(g.name) : 'New goal'}</h2>
    ${g.id ? `<p class="small muted" style="margin:-6px 0 14px">${p} of ${g.target}${g.period === 'week' ? ' this week' : ''}${g.step ? ' · counts automatically from your routine' : ''}</p>` : ''}
    ${manual ? `<div class="row" style="margin-bottom:16px"><button type="button" class="btn olive" data-a="goalinc" data-id="${g.id}" data-d="1">${ic('plus', 18)}Add one</button><button type="button" class="btn ghost" data-a="goalinc" data-id="${g.id}" data-d="-1">Undo</button></div>` : ''}
    <label class="field"><span>Goal</span><input type="text" name="name" value="${esc(g.name)}" required maxlength="50" placeholder="e.g. Walk 4× a week"></label>
    <div class="grid2"><label class="field"><span>Target</span><input type="number" name="target" min="1" max="999" value="${g.target}"></label>
      <label class="field"><span>Per</span><select name="period"><option value="week" ${g.period === 'week' ? 'selected' : ''}>Week</option><option value="total" ${g.period === 'total' ? 'selected' : ''}>Overall</option></select></label></div>
    <label class="field"><span>Count it from a routine step</span><select name="step"><option value="">No, I'll tap it myself</option>${activeHabits().map(h => `<option value="${h.id}" ${g.step === h.id ? 'selected' : ''}>${esc(h.name)}</option>`).join('')}</select></label>
    <div class="row" style="margin-top:6px">${g.id ? `<button type="button" class="btn sm danger" data-a="goaldel" data-id="${g.id}">Delete</button>` : ''}<span class="grow"></span>
      <button type="button" class="btn sm ghost" data-a="dlgclose">Close</button><button class="btn sm" value="save">Save</button></div></form>`);
}
function eveDialog() {
  const d = peek(today());
  openDialog(`<form method="dialog" data-form="eve" data-k="${today()}"><h2>Close the day</h2>
    <div class="field"><span>How was today, overall? (optional)</span><div class="words">${MOODS.map((m, i) => `<button type="button" class="${d.mood === i + 1 ? 'on' : ''}" data-a="mood" data-v="${i + 1}" aria-pressed="${d.mood === i + 1}">${m}</button>`).join('')}</div></div>
    <label class="field"><span>One good thing from today</span><input type="text" name="good" maxlength="200" placeholder="Even a tiny one counts"></label>
    <label class="field"><span>Anything to set down before sleep?</span><textarea name="note" placeholder="Worries, thoughts, tomorrow's first step…"></textarea></label>
    <div class="row end"><button type="button" class="btn sm ghost" data-a="dlgclose">Not now</button><button class="btn sm olive" value="save">Done for today</button></div></form>`);
}
function intentDialog() {
  const wk = weekStart(today());
  openDialog(`<form method="dialog" data-form="intent"><h2>This week’s intention</h2>
    <p class="small muted" style="margin:-6px 0 14px">One gentle focus. Less a to-do, more a way of being.</p>
    <label class="field"><span>This week I want to…</span><input type="text" name="t" value="${esc(S.intentions[wk] || '')}" maxlength="80" placeholder="Be gentle with my mornings"></label>
    <div class="chips" style="margin-bottom:16px">${['Be gentle with my mornings', 'Rest without guilt', 'Move a little every day', 'Reach out more'].map(t => `<button type="button" class="chip" data-a="intentpick" data-v="${t}">${t}</button>`).join('')}</div>
    <div class="row end"><button type="button" class="btn sm ghost" data-a="dlgclose">Cancel</button><button class="btn sm" value="save">Save</button></div></form>`);
}

/* ---------- router ---------- */
const VIEWS = { today: viewToday, calm: viewCalm, growth: viewGrowth, settings: viewSettings };
let current = null;
function render(scrollTop) {
  const tab = location.hash.slice(1).split('?')[0] || 'today', v = VIEWS[tab] ? tab : 'today';
  if (v !== current) { stopBreath(); stopTimer(); ui.groundStep = -1; ui.open = null; }
  const y = scrollY;
  $('#view').innerHTML = VIEWS[v]();
  document.querySelectorAll('.tabs a').forEach(a => { const on = a.dataset.tab === v; a.classList.toggle('on', on); a.setAttribute('aria-current', on ? 'page' : 'false'); });
  if (v === 'growth') drawPath();
  if (location.hash.includes('?routines') && $('#routines')) $('#routines').scrollIntoView();
  else if (v !== current || scrollTop) scrollTo(0, 0); else scrollTo(0, y);
  current = v;
}
addEventListener('hashchange', () => render(true));

/* ---------- actions ---------- */
const cheer = () => toast(pick(CHEERS, Date.now() / 1000));
const routineFinished = (id, k) => { const l = stepsOf(id); return l.length && l.every(h => isDone(h, peek(k))); };
const A = {
  open(e, el) { ui.open = el.getAttribute('aria-expanded') === 'true' ? '__none' : e.v; render(); },
  htog(e) {
    const d = day(e.k), h = S.habits.find(x => x.id === e.id); d.habits = d.habits || {}; d.habits[e.id] = !d.habits[e.id]; save();
    if (d.habits[e.id]) { if (routineFinished(h.routine, e.k)) { toast(`${ROUTINES[RIDX[h.routine]].name} complete. Lovely.`); if (h.routine !== 'evening') ui.open = '__none'; } else cheer(); }
    render();
  },
  hinc(e) {
    const d = day(e.k), h = S.habits.find(x => x.id === e.id); d.habits = d.habits || {};
    const before = isDone(h, d); d.habits[e.id] = Math.max(0, (d.habits[e.id] || 0) + +e.d); save();
    if (!before && isDone(h, d)) toast(`${h.name}: goal reached.`);
    render();
  },
  snooze(e) { const d = day(today()); d.snz = d.snz || {}; d.snz[e.v] = Date.now() + 3600e3; save(); scheduleReminders(); render(); toast("I'll remind you in an hour."); },
  medsdone() { const d = day(today()); d.habits = d.habits || {}; d.habits.meds = true; save(); render(); toast('Meds done. Nice.'); },
  eve() { eveDialog(); },
  mood(e, el) { const d = day(today()); d.mood = d.mood === +e.v ? undefined : +e.v; save(); el.parentNode.querySelectorAll('button').forEach(b => { const on = b === el && !!d.mood; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); },
  dlgclose() { dlg().close(); },
  hedit(e) { stepDialog(e.id); },
  hnew() { stepDialog(null); },
  harch(e) { const h = S.habits.find(x => x.id === e.id); h.archived = !h.archived; save(); dlg().close(); render(); },
  hdel(e) { if (!confirm('Delete this step? Its past check-ins will be hidden.')) return; S.habits = S.habits.filter(x => x.id !== e.id); S.goals.forEach(g => { if (g.step === e.id) g.step = ''; }); save(); dlg().close(); render(); },
  goal(e) { goalDialog(e.id); },
  goalnew() { goalDialog(null); },
  goalinc(e) {
    const g = S.goals.find(x => x.id === e.id);
    if (g.period === 'week') { g.log = g.log || {}; const wk = weekStart(today()); g.log[wk] = Math.max(0, (g.log[wk] || 0) + +e.d); } else g.count = Math.max(0, (g.count || 0) + +e.d);
    save(); render(); goalDialog(g.id); if (+e.d > 0) toast(goalProgress(g) >= g.target ? 'Goal reached. Wonderful.' : pick(CHEERS, Date.now() / 1000));
  },
  goaldel(e) { if (!confirm('Delete this goal?')) return; S.goals = S.goals.filter(x => x.id !== e.id); save(); dlg().close(); render(); },
  intent() { intentDialog(); },
  intentpick(e) { dlg().querySelector('input[name=t]').value = e.v; },
  feel(e) {
    const go = id => $('#' + id).scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (e.v === 'anxious' || e.v === 'sleep') { stopBreath(); ui.breath = e.v === 'anxious' ? 'box' : 'r478'; render(); go('breathe'); setTimeout(startBreath, 600); }
    else if (e.v === 'overwhelmed') { ui.groundStep = 0; $('#groundBody').innerHTML = groundHTML(); go('ground'); }
    else go('rescue');
  },
  bpat(e) { stopBreath(); ui.breath = e.v; render(); },
  btoggle() { breathTimer ? stopBreath() : startBreath(); },
  gnext() { ui.groundStep++; $('#groundBody').innerHTML = groundHTML(); },
  greset() { ui.groundStep = -1; $('#groundBody').innerHTML = groundHTML(); },
  tstart(e) { startTimer(+e.v); },
  tstop() { stopTimer(); $('#tdisp').textContent = '05:00'; $('#tchips').innerHTML = timerChips(); },
  rescue(e) { const d = day(today()); (d.wins = d.wins || []).push(RESCUE[+e.i]); save(); toast('That counts. Well done.'); },
  kind() { const el = $('#kind'), cur = el.textContent; let n; do { n = KIND[Math.random() * KIND.length | 0]; } while (n === cur); el.textContent = n; },
  theme(e) { S.settings.theme = e.v; save(); applyTheme(); render(); },
  async install() { if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; render(); } },
  ics() {
    const u = URL.createObjectURL(new Blob([icsText()], { type: 'text/calendar' }));
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) location.href = u; else { const a = document.createElement('a'); a.href = u; a.download = 'tend-reminders.ics'; a.click(); }
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  },
  async notifperm() { try { await Notification.requestPermission(); } catch (e) { /* ignore */ } render(); if (Notification.permission === 'granted') { notify('Tend', 'Notifications are on.', 'test'); scheduleReminders(); } },
  async export() {
    if (NATIVE && PLUG.Filesystem && PLUG.Share) {
      try {
        const f = await PLUG.Filesystem.writeFile({ path: `tend-backup-${today()}.json`, data: JSON.stringify(S, null, 2), directory: 'CACHE', encoding: 'utf8' });
        await PLUG.Share.share({ title: 'Tend backup', text: 'Tend backup', url: f.uri, dialogTitle: 'Save your Tend backup' });
      } catch (e) { if (!/cancel/i.test(String(e && e.message))) alert('Could not export: ' + (e && e.message)); }
      return;
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' })); a.download = `tend-backup-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('Backup saved');
  },
  getapk() { location.href = APK_URL; },
  chkupd() { toast('Checking…'); checkUpdate(true).then(() => toast(hasUpdate() ? 'An update is ready.' : "You're up to date.")); },
  async testnotif() {
    const LN = PLUG.LocalNotifications; if (!LN) return;
    let p = await LN.checkPermissions(); if (p.display !== 'granted') p = await LN.requestPermissions();
    if (p.display !== 'granted') return alert('Notifications are turned off for Tend in Android settings.');
    await LN.schedule({ notifications: [{ id: 99, title: 'Tend', body: 'Notifications work. See you at reminder time.', schedule: { at: new Date(Date.now() + 3000) }, smallIcon: 'ic_stat_tend', iconColor: '#A9502C' }] });
    toast('Arriving in 3 seconds');
  },
  reset() { if (confirm('Erase all your data on this device? This cannot be undone.') && confirm('Really erase everything?')) { S = defaultState(); save(); applyTheme(); location.hash = '#today'; render(true); toast('Fresh start.'); } },
};

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]');
  if (!el || el.tagName === 'INPUT') return;
  const fn = A[el.dataset.a]; if (fn) { ev.preventDefault(); fn(el.dataset, el); }
});
document.addEventListener('submit', ev => {
  const f = ev.target, E = f.elements, kind = f.dataset.form;
  if (kind === 'step') {
    const name = E.name.value.trim(); if (!name) return ev.preventDefault();
    const data = { name, routine: E.routine.value, type: E.type.value, target: Math.max(1, +E.target.value || 1), unit: E.unit.value.trim() };
    if (f.dataset.id) Object.assign(S.habits.find(x => x.id === f.dataset.id), data); else S.habits.push({ id: uid(), ...data });
    save(); render();
  } else if (kind === 'goal') {
    const name = E.name.value.trim(); if (!name) return ev.preventDefault();
    const data = { name, target: Math.max(1, +E.target.value || 1), period: E.period.value, step: E.step.value };
    if (f.dataset.id) Object.assign(S.goals.find(x => x.id === f.dataset.id), data); else S.goals.push({ id: uid(), count: 0, ...data });
    save(); render();
  } else if (kind === 'eve') {
    const d = day(f.dataset.k), good = E.good.value.trim(), note = E.note.value.trim();
    if (good) { d.grat = d.grat || []; const i = [0, 1, 2].find(j => !d.grat[j]); if (i == null) (d.wins = d.wins || []).push(good); else d.grat[i] = good; }
    if (note) d.note = (d.note ? d.note + '\n\n' : '') + note;
    d.eve = true; save(); scheduleReminders(); render(); toast(`Day closed. Rest well${S.settings.name ? ', ' + S.settings.name : ''}.`);
  } else if (kind === 'intent') {
    const t = E.t.value.trim(), wk = weekStart(today());
    if (t) S.intentions[wk] = t; else delete S.intentions[wk];
    save(); render();
  }
});
document.addEventListener('input', ev => { const el = ev.target; if (el.dataset.set === 'name') { S.settings.name = el.value.trim(); save(); } });
document.addEventListener('change', ev => {
  const el = ev.target;
  if (el.dataset.rem) { R()[el.dataset.rem].on = el.checked; save(); scheduleReminders(); render(); }
  if (el.dataset.remt && el.value) { R()[el.dataset.remt].time = el.value; save(); scheduleReminders(); render(); toast(`Reminder set for ${fmtTime(el.value)}`); }
  if (el.dataset.a === 'import' && el.files[0]) {
    el.files[0].text().then(t => {
      const s = JSON.parse(t); if (!(s && s.v === 1 && s.days && s.habits)) throw new Error('bad');
      if (!confirm('Replace your current data with this backup?')) return;
      S = migrate(s); save(); applyTheme(); render(); toast('Backup restored.');
    }).catch(() => alert("That file doesn't look like a Tend backup."));
  }
});

/* ---------- boot ---------- */
applyTheme();
save();
render(true);
scheduleReminders();
if (NATIVE) { planNative(); checkUpdate(); PLUG.LocalNotifications && PLUG.LocalNotifications.addListener('localNotificationActionPerformed', () => { location.hash = '#today'; }); }
let lastDay = today();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (today() !== lastDay) { lastDay = today(); render(true); } else if (current === 'today') render();
  scheduleReminders();
  if (NATIVE) { planNative(); checkUpdate(); }
});
if (!NATIVE && 'serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
