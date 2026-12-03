// 화면 조립. 계산은 pick.js, 데이터는 activities.js · options.js 에 있어요.
import { ACTIVITIES, TIP_SOURCE, TREND_MONTH } from './activities.js';
import { WHO, FIELDS, COST_LABEL, TIME_LABEL, PLACE_LABEL } from './options.js';
import { findCandidates, sample, coursePool, COURSE_STEPS } from './pick.js';
import { createWheel } from './wheel.js';
import { pickTwist } from './twists.js';
import { loadStamps, saveStamps } from './stamps.js';

const $ = (id) => document.getElementById(id);

// 작은 요소 만들기 도우미. 글자는 textContent 로만 넣어요.
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v);
  }
  node.append(...children.flat().filter((c) => c != null));
  return node;
}

const RELAX_LABEL = {
  mood: '성격', time: '시간', cost: '비용', group: '인원', place: '집콕/바깥', weather: '날씨',
};
const WHO_TAG = { ww: '여여 데이트', mm: '남남 데이트', wm: '여남 데이트', any: '둘이 데이트', pet: '반려동물과', plant: '반려식물과', doll: '애착 인형과' };

// ── 고르기 칸 만들기 ──────────────────────────────

// 라디오 값은 글자만 되니까 null 은 '' 로, 숫자는 글자로 바꿔 둡니다.
const encode = (v) => (v == null ? '' : String(v));

function chip(name, label, value, checked) {
  return h('label', { class: 'chip' },
    Object.assign(h('input', { type: 'radio', name, value: encode(value) }), { checked }),
    h('span', { text: label }));
}

function buildForm() {
  $('who-chips').append(...WHO.map((w, i) => chip('who', w.label, w.value, i === 3)));
  $('fields').append(...FIELDS.map((f) => h('fieldset', { class: 'field' },
    h('legend', { text: f.title }),
    h('div', { class: 'chips' }, f.choices.map((c, i) => chip(f.key, c.label, c.value, i === 0))))));
}

function readChoices() {
  const form = new FormData($('picker'));
  const whoValue = form.get('who');
  const filters = { who: WHO.find((w) => w.value === whoValue)?.who ?? 'people' };
  for (const f of FIELDS) {
    const raw = form.get(f.key);
    const choice = f.choices.find((c) => encode(c.value) === raw) ?? f.choices[0];
    filters[f.key] = choice.value;
  }
  const { mode, ...rest } = filters;
  return { filters: rest, mode, whoValue };
}

function randomizeChoices() {
  const groups = ['who', ...FIELDS.map((f) => f.key)];
  for (const name of groups) {
    const inputs = [...document.querySelectorAll(`input[name="${name}"]`)];
    inputs[Math.floor(Math.random() * inputs.length)].checked = true;
  }
}

// ── 결과 카드 ────────────────────────────────────

// 곁들이 미션 상자. '다른 미션' 을 누르면 방금 것만 빼고 다시 뽑아요.
function twistBox(act, filters) {
  const shown = [];
  const text = h('p', { class: 'twist__text' });
  const box = h('div', { class: 'twist' },
    h('span', { class: 'twist__label', text: '+ 곁들이 미션' }), text);
  const reroll = () => {
    const t = pickTwist(act, filters, Math.random, shown);
    if (!t) { box.hidden = true; return; }
    shown.push(t.id);
    text.textContent = `${t.emoji} ${t.text}`;
  };
  const again = h('button', { type: 'button', class: 'twist__again', text: '다른 미션 🔄' });
  again.addEventListener('click', reroll);
  box.append(again);
  reroll();
  return box;
}

function ticket(act, stepTitle, whoValue, filters) {
  return h('article', { class: 'ticket' },
    stepTitle ? h('span', { class: 'ticket__step', text: stepTitle }) : null,
    h('span', { class: 'ticket__emoji', 'aria-hidden': 'true', text: act.emoji }),
    h('h3', { class: 'ticket__title', text: act.title }),
    h('p', { class: 'ticket__line', text: act.line }),
    h('div', { class: 'tags' },
      h('span', { class: 'tag tag--who', text: WHO_TAG[whoValue] }),
      h('span', { class: 'tag', text: `💰 ${COST_LABEL[act.cost]}` }),
      h('span', { class: 'tag', text: `⏱ ${act.time.map((t) => TIME_LABEL[t]).join(' · ')}` }),
      h('span', { class: 'tag', text: `📍 ${PLACE_LABEL[act.place]}` }),
      act.from === 'tip' ? h('span', { class: 'tag tag--tip', text: '듀더지 꿀팁' }) : null,
      act.from === 'trend' ? h('span', { class: 'tag tag--trend', text: `${TREND_MONTH} 유행` }) : null),
    h('h4', { text: '준비물' }),
    h('ul', {}, act.prep.map((p) => h('li', { text: p }))),
    h('h4', { text: '이렇게 놀아요' }),
    h('ol', {}, act.steps.map((s) => h('li', { text: s }))),
    twistBox(act, filters),
    h('p', { class: 'ticket__rule', text: `🎒 ${act.rule ?? '휴대폰은 가방 속에! 사진 찍을 때만 꺼내요.'}` }));
}

function showResult({ picks, relaxed, whoValue, filters, course }) {
  const box = $('result');
  box.replaceChildren();
  if (relaxed.length > 0) {
    box.append(h('p', { class: 'notice', text: `딱 맞는 놀이가 없어서 ${relaxed.map((k) => RELAX_LABEL[k]).join(', ')} 조건을 살짝 풀었어요.` }));
  }
  const companion = WHO.find((w) => w.value === whoValue)?.tip;
  if (companion) box.append(h('p', { class: 'notice', text: companion }));
  picks.forEach((act, i) => box.append(ticket(act, course ? `${i + 1}. ${COURSE_STEPS[i].title}` : null, whoValue, filters)));

  const keep = h('button', { type: 'button', class: 'btn btn--lime', text: '이걸로 결정! 도장 쾅 ♥' });
  keep.addEventListener('click', () => {
    addStamp(picks);
    keep.disabled = true;
    keep.textContent = '도장 찍었어요 ✔';
  });
  const again = h('button', { type: 'button', class: 'btn btn--small', text: '다시 돌리기 🔁' });
  again.addEventListener('click', () => $('picker').requestSubmit());
  box.append(h('div', { class: 'result-actions' }, keep, again));

  $('result-panel').hidden = false;
}

// ── 룰렛 돌리기 ───────────────────────────────────

const wheel = createWheel($('wheel'));
let spinning = false;

async function spinOnce(pool) {
  const items = sample(pool, 8);
  const index = Math.floor(Math.random() * items.length);
  wheel.draw(items);
  // 그린 직후 바로 돌리면 회전 애니메이션이 건너뛰어질 수 있어 위치를 한 번 읽어 확정해요.
  // (requestAnimationFrame 을 기다리면 창이 가려져 있을 때 룰렛이 멈춰서 쓰지 않아요)
  $('wheel').getBoundingClientRect();
  await wheel.spin(index, items.length);
  return items[index];
}

async function run() {
  if (spinning) return;
  const { filters, mode, whoValue } = readChoices();
  const { items, relaxed } = findCandidates(ACTIVITIES, filters);
  const hint = $('wheel-hint');
  if (items.length === 0) {
    hint.textContent = '앗, 고른 조건에 맞는 놀이가 없어요. 조건을 바꿔 보세요!';
    return;
  }

  spinning = true;
  const buttons = document.querySelectorAll('#picker button');
  buttons.forEach((b) => { b.disabled = true; });
  $('wheel').scrollIntoView({ behavior: 'smooth', block: 'center' });

  const picks = [];
  try {
    if (mode === 'course') {
      for (let i = 0; i < COURSE_STEPS.length; i++) {
        // 후보가 3개보다 적으면 남은 만큼만 코스로 짜요. (빈 룰렛을 돌리지 않게)
        const pool = coursePool(items, i, picks.map((p) => p.id));
        if (pool.length === 0) break;
        hint.textContent = `코스 ${i + 1}/3 · ${COURSE_STEPS[i].title} 뽑는 중…`;
        picks.push(await spinOnce(pool));
      }
    } else {
      hint.textContent = `후보 ${items.length}개 중에서 빙글빙글…`;
      picks.push(await spinOnce(items));
    }
    if (mode !== 'course') hint.textContent = `오늘은 ${picks[0].title}! 🎉`;
    else if (picks.length < COURSE_STEPS.length) hint.textContent = `맞는 놀이가 적어 ${picks.length}단계 코스로 짰어요! 🎉`;
    else hint.textContent = '코스 완성! 🎉';
    showResult({ picks, relaxed, whoValue, filters, course: mode === 'course' });
    $('result-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } finally {
    spinning = false;
    buttons.forEach((b) => { b.disabled = false; });
  }
}

// ── 도장판 ────────────────────────────────────────

function renderStamps(newCount = 0) {
  const list = loadStamps();
  $('stamps').replaceChildren(...list.map((s, i) => h('li', { class: `stamp${i >= list.length - newCount ? ' stamp--new' : ''}` },
    h('b', { 'aria-hidden': 'true', text: s.emoji }),
    h('span', { text: s.title }),
    h('small', { text: s.date }))));
  $('clear-stamps').hidden = list.length === 0;
}

function addStamp(picks) {
  const date = new Date().toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' });
  const added = picks.map((p) => ({ emoji: p.emoji, title: p.title, date }));
  if (!saveStamps([...loadStamps(), ...added])) {
    alert('이 브라우저에서는 도장을 저장할 수 없어요. (사생활 보호 모드인지 확인해 주세요)');
    return;
  }
  renderStamps(added.length);
}

// ── 카드 모음(유행 놀이 · 꿀팁) ───────────────────────

function cardList(items) {
  return items.map((a) => h('details', { class: 'card' },
    h('summary', {},
      h('span', { class: 'card__emoji', 'aria-hidden': 'true', text: a.emoji }),
      h('span', { class: 'card__title', text: a.title }),
      h('span', { class: 'card__line', text: a.line })),
    h('ol', {}, a.steps.map((s) => h('li', { text: s })))));
}

// ── 시작 ─────────────────────────────────────────

buildForm();
wheel.draw(sample(ACTIVITIES, 8));
$('trend-note').textContent = `${TREND_MONTH}에 고른 요즘 유행하는 손 놀이예요. 매달 새로 바꿔요.`;
$('trend-cards').append(...cardList(ACTIVITIES.filter((a) => a.from === 'trend')));
$('tip-cards').append(...cardList(ACTIVITIES.filter((a) => a.from === 'tip')));
$('tip-link').href = TIP_SOURCE;
renderStamps();

$('picker').addEventListener('submit', (e) => { e.preventDefault(); run(); });
$('all-random').addEventListener('click', () => { randomizeChoices(); run(); });
$('clear-stamps').addEventListener('click', () => {
  if (confirm('도장을 모두 지울까요? 되돌릴 수 없어요.')) { saveStamps([]); renderStamps(); }
});
