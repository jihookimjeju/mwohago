import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  matches, findCandidates, sample, coursePool, spinAngle,
} from '../js/pick.js';
import { ACTIVITIES } from '../js/activities.js';
import { WHO, FIELDS } from '../js/options.js';
import { twistsFor, pickTwist } from '../js/twists.js';

const act = {
  id: 'x', place: 'out', weather: ['sun'], cost: 1, time: ['short'],
  mood: ['calm'], with: ['people'], group: ['two'],
};

test('상관없음(null)은 조건에서 빠진다', () => {
  assert.equal(matches(act, {}), true);
  assert.equal(matches(act, { weather: null, cost: null }), true);
});

test('조건 하나라도 어긋나면 탈락', () => {
  assert.equal(matches(act, { weather: 'rain' }), false);
  assert.equal(matches(act, { place: 'home' }), false);
  assert.equal(matches(act, { who: 'pet' }), false);
  assert.equal(matches(act, { group: 'many' }), false);
});

test('비용은 고른 값 이하면 통과, 0원도 조건으로 친다', () => {
  assert.equal(matches(act, { cost: 2 }), true);
  assert.equal(matches(act, { cost: 0 }), false);
});

test("어디서든(any) 놀거리는 집콕·바깥 모두 통과", () => {
  assert.equal(matches({ ...act, place: 'any' }, { place: 'home' }), true);
});

test('맞는 게 없으면 성격부터 풀고, 풀어 준 조건을 알려 준다', () => {
  const list = [act];
  const r = findCandidates(list, { mood: 'silly', time: 'short' });
  assert.deepEqual(r.relaxed, ['mood']);
  assert.equal(r.items.length, 1);
});

test('누구랑은 끝까지 풀지 않는다', () => {
  const r = findCandidates([act], { who: 'plant' });
  assert.equal(r.items.length, 0);
});

test('sample 은 겹치지 않게 n 개까지만 뽑는다', () => {
  const s = sample([1, 2, 3, 4, 5], 3, () => 0.99);
  assert.equal(s.length, 3);
  assert.equal(new Set(s).size, 3);
  assert.equal(sample([1, 2], 8).length, 2);
});

test('코스는 단계마다 후보가 있고, 이미 뽑힌 건 빠진다', () => {
  for (const i of [0, 1, 2]) {
    const pool = coursePool(ACTIVITIES, i, ['film-roll', 'one-page']);
    assert.ok(pool.length > 0);
    assert.ok(!pool.some((a) => a.id === 'film-roll' || a.id === 'one-page'));
  }
  // 워밍업은 짧은 놀이만
  assert.ok(coursePool(ACTIVITIES, 0).every((a) => a.time.includes('short')));
});

test('단계에 맞는 게 없으면 남은 후보로 대신한다', () => {
  const longOnly = [{ ...act, id: 'a', time: ['day'] }, { ...act, id: 'b', time: ['day'] }];
  assert.deepEqual(coursePool(longOnly, 0, ['a']).map((a) => a.id), ['b']);
});

test('룰렛은 고른 칸의 가운데가 12시에 오도록 멈춘다', () => {
  for (const [index, count] of [[0, 8], [3, 8], [5, 6], [1, 3]]) {
    const end = spinAngle(123, index, count);
    const slice = 360 / count;
    const centerNow = ((index + 0.5) * slice + end) % 360; // 돌린 뒤 칸 중심 위치
    assert.ok(Math.abs(centerNow) < 1e-9 || Math.abs(centerNow - 360) < 1e-9, `${index}/${count}`);
    assert.ok(end - 123 >= 5 * 360);
  }
});

test('놀거리 데이터: id 가 겹치지 않고, 필수 칸이 다 있다', () => {
  const ids = new Set();
  for (const a of ACTIVITIES) {
    assert.ok(!ids.has(a.id), a.id);
    ids.add(a.id);
    for (const k of ['emoji', 'title', 'line', 'place', 'weather', 'time', 'mood', 'with', 'group', 'prep', 'steps']) {
      assert.ok(a[k] != null && a[k].length !== 0, `${a.id}.${k}`);
    }
    assert.ok([0, 1, 2, 3].includes(a.cost), `${a.id}.cost`);
  }
});

test('누구랑 칸 하나하나에 놀거리가 충분하다(5개 이상)', () => {
  for (const w of WHO) {
    const n = ACTIVITIES.filter((a) => matches(a, { who: w.who })).length;
    assert.ok(n >= 5, `${w.label}: ${n}`);
  }
});

test('사람끼리 고르면 반려동물·식물·인형이 주인공인 놀이는 안 나온다', () => {
  const people = ACTIVITIES.filter((a) => matches(a, { who: 'people' }));
  for (const a of people) {
    const text = [a.title, a.line, ...a.steps, ...a.prep, a.rule ?? ''].join(' ');
    assert.ok(!/반려|애착 인형|화분|노즈워크/.test(text), `${a.id}: ${text.match(/반려|애착 인형|화분|노즈워크/)}`);
  }
});

test('곁들이 미션: 고른 상대에 맞는 것만, 놀이와 겹치는 건 빼고', () => {
  const silence = ACTIVITIES.find((a) => a.id === 'silence');
  const forPeople = twistsFor(silence, { who: 'people' });
  assert.ok(forPeople.length >= 5);
  assert.ok(forPeople.every((t) => t.with.includes('people')));
  assert.ok(!forPeople.some((t) => t.id === 'silent-30'));
  const homeAct = { ...silence, id: 'x', place: 'home' };
  assert.ok(!twistsFor(homeAct, { who: 'people' }).some((t) => t.place === 'out'));
  assert.ok(twistsFor(homeAct, { who: 'pet' }).every((t) => t.with.includes('pet')));
});

test('모든 놀이 × 모든 상대 조합에 곁들이 미션이 있다', () => {
  for (const a of ACTIVITIES) {
    for (const who of a.with) assert.ok(pickTwist(a, { who }), `${a.id} / ${who}`);
  }
});

test('다른 미션 버튼은 방금 나온 걸 빼고 뽑는다', () => {
  const act = ACTIVITIES.find((a) => a.id === 'film-roll');
  const first = pickTwist(act, { who: 'people' }, () => 0);
  const second = pickTwist(act, { who: 'people' }, () => 0, [first.id]);
  assert.notEqual(first.id, second.id);
});

test('이달의 유행 놀이가 5개 이상 표시되어 있다', () => {
  assert.ok(ACTIVITIES.filter((a) => a.from === 'trend').length >= 5);
});

test('날씨 칸마다 놀거리가 있다', () => {
  const weather = FIELDS.find((f) => f.key === 'weather').choices.filter((c) => c.value);
  for (const c of weather) {
    assert.ok(ACTIVITIES.some((a) => matches(a, { weather: c.value })), c.label);
  }
});
