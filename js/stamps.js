// 도장판은 이 기기의 브라우저에만 저장해요. 회원가입 없이 쓰려고.
// 사생활 보호 모드처럼 저장소를 못 쓰는 곳에서도 화면이 죽지 않게 try 로 감쌉니다.
const KEY = 'mwohago.stamps';

export function loadStamps() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((s) => s && typeof s.title === 'string') : [];
  } catch {
    return [];
  }
}

export function saveStamps(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(-60)));
    return true;
  } catch {
    return false;
  }
}
