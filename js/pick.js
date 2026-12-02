// 고르기 계산만 모아 둔 순수 함수들. 화면 없이 test/pick.test.js 로 확인합니다.
// rand 를 바깥에서 받는 이유: 테스트에서 결과를 고정하려고.

// 조건 하나라도 어긋나면 탈락. 값이 null(상관없음)인 조건은 건너뜁니다.
export function matches(act, f) {
  if (f.who && !act.with.includes(f.who)) return false;
  if (f.group && !act.group.includes(f.group)) return false;
  if (f.weather && !act.weather.includes(f.weather)) return false;
  if (f.place && act.place !== 'any' && act.place !== f.place) return false;
  if (f.cost != null && act.cost > f.cost) return false;
  if (f.time && !act.time.includes(f.time)) return false;
  if (f.mood && !act.mood.includes(f.mood)) return false;
  return true;
}

// 하나도 안 맞으면 덜 중요한 조건부터 하나씩 풀어 봅니다.
// '누구랑'은 끝까지 지켜요. 반려식물에게 수영을 권할 순 없으니까요.
export const RELAX_ORDER = ['mood', 'time', 'cost', 'group', 'place', 'weather'];

export function findCandidates(list, filters) {
  let f = { ...filters };
  const relaxed = [];
  let items = list.filter((a) => matches(a, f));
  for (const key of RELAX_ORDER) {
    if (items.length > 0) break;
    if (f[key] == null) continue;
    f = { ...f, [key]: null };
    relaxed.push(key);
    items = list.filter((a) => matches(a, f));
  }
  return { items, relaxed };
}

// 앞에서부터 n 개를 섞어 뽑기 (피셔-예이츠를 n 번만)
export function sample(items, n, rand = Math.random) {
  const copy = [...items];
  const count = Math.min(n, copy.length);
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(rand() * (copy.length - i));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

// 데이트 코스: 가볍게 시작 → 메인 → 차분히 마무리. 겹치지 않게 고릅니다.
export const COURSE_STEPS = [
  { title: '워밍업', test: (a) => a.time.includes('short') },
  { title: '메인', test: (a) => a.time.includes('half') || a.time.includes('day') },
  { title: '마무리', test: (a) => a.mood.includes('calm') || a.mood.includes('talk') },
];

// 코스 stepIndex 단계의 룰렛에 올릴 후보. 앞 단계에서 뽑힌 건(chosenIds) 빼요.
// 단계에 맞는 게 없으면 남은 후보 전체에서 고르게 해요.
export function coursePool(items, stepIndex, chosenIds = []) {
  const left = items.filter((a) => !chosenIds.includes(a.id));
  const fit = left.filter(COURSE_STEPS[stepIndex].test);
  return fit.length > 0 ? fit : left;
}

// 룰렛이 index 번째 칸에서 멈추려면 얼마나 돌려야 하는지.
// 칸 0 은 12시 방향에서 시계 방향으로 시작하고, 바늘은 12시에 있어요.
export function spinAngle(current, index, count, turns = 5) {
  const slice = 360 / count;
  const center = (index + 0.5) * slice;
  const goal = (360 - center) % 360; // 이 각도로 돌아가 있어야 칸 중심이 12시에 옴
  const now = ((current % 360) + 360) % 360;
  let extra = goal - now;
  if (extra < 0) extra += 360;
  return current + turns * 360 + extra;
}
