// 곁들이 미션: 뽑힌 놀이에 하나를 더 얹어 매번 다른 조합을 만들어요.
// 같은 '필름 한 롤 데이트'라도 "+ 30분 묵언" 이냐 "+ 오늘의 색 맞춰 입기" 냐에 따라 다른 하루가 돼요.
//
// with  : 이 미션을 할 수 있는 상대 (activities.js 와 같은 값)
// place : 'out' 이면 바깥 놀이에만, 'home' 이면 집콕 놀이에만, 없으면 어디든
// group : 적혀 있으면 그 인원일 때만
// skip  : 이 놀이들과는 겹쳐서 붙이지 않아요 (놀이 자체가 같은 내용이라서)

const PEOPLE = ['people'];

export const TWISTS = [
  { id: 'silent-30', emoji: '🤐', text: '중간 30분은 말 대신 손짓·표정으로만!', with: PEOPLE, skip: ['silence', 'sign-language', 'forest-walk'] },
  { id: 'color-code', emoji: '🎨', text: '오늘의 색 하나를 정해 옷이나 소품을 맞춰 와요.', with: PEOPLE, skip: ['weird-outfit', 'dress-each'] },
  { id: 'five-photos', emoji: '📸', text: '사진은 딱 5장만. 고르고 골라 찍어요.', with: ['people', 'pet', 'plant', 'doll'], skip: ['film-roll'] },
  { id: 'rps', emoji: '✊', text: '오늘 고민되는 건 전부 가위바위보로 결정!', with: PEOPLE },
  { id: 'hug-o-clock', emoji: '⏰', text: '정각이 될 때마다 1분 동안 안아 주기.', with: PEOPLE, group: ['two'], skip: ['one-page'] },
  { id: 'move-question', emoji: '🎤', text: '이동할 때마다 질문 쪽지 하나씩 뽑아 묻기.', with: PEOPLE, place: 'out', skip: ['red-light', 'interview'] },
  { id: 'note-swap', emoji: '💌', text: '헤어지기 전에 오늘의 쪽지 한 장씩 교환.', with: PEOPLE, skip: ['picnic-letter', 'postcard', 'exchange-diary'] },
  { id: 'opening-ending', emoji: '🎵', text: '시작할 때 오프닝 곡, 끝날 때 엔딩 곡을 정해 같이 흥얼거려요.', with: PEOPLE, skip: ['random-song', 'playlist-paper'] },
  { id: 'jellyfish', emoji: '🪼', text: '해파리 모드: 오늘은 거짓말 금지, 속마음 그대로 말하기.', with: PEOPLE, skip: ['jellyfish-talk'] },
  { id: 'copy-talk', emoji: '🦜', text: '1시간 동안 상대 말투 따라 하기.', with: PEOPLE },
  { id: 'role-swap', emoji: '🔁', text: '평소 계획 세우던 사람은 오늘 따라가기만 해요.', with: PEOPLE, group: ['two'] },
  { id: 'compliment-hour', emoji: '🌟', text: '한 시간에 칭찬 하나씩, 겹치면 벌칙!', with: PEOPLE, skip: ['compliment-shower'] },
  { id: 'new-snack', emoji: '🍬', text: '중간에 처음 보는 간식 하나 사서 나눠 먹기.', with: ['people', 'pet', 'doll'], place: 'out' },
  { id: 'new-alley', emoji: '👣', text: '돌아가는 길은 한 번도 안 가 본 골목으로.', with: ['people', 'pet', 'doll'], place: 'out' },
  { id: 'heard-words', emoji: '👂', text: '지나가다 들은 재밌는 말을 수첩에 3개 모으기.', with: PEOPLE, place: 'out', skip: ['heard-words'] },
  { id: 'unsaid', emoji: '🗨️', text: '지난번에 미처 못 한 말 하나로 대화를 시작해요.', with: PEOPLE, group: ['two'], skip: ['unsaid-words'] },
  { id: 'teach-one', emoji: '🧑‍🏫', text: '내가 잘하는 것 하나를 5분 동안 가르쳐 주기.', with: PEOPLE, skip: ['talent-swap'] },
  { id: 'home-dress', emoji: '🧦', text: '집콕이지만 드레스 코드는 "제일 웃긴 양말".', with: PEOPLE, place: 'home' },
  { id: 'lights-off', emoji: '🕯️', text: '마지막 10분은 불 끄고 촛불이나 무드등만 켜기.', with: PEOPLE, place: 'home', skip: ['on-off', 'blanket-camp'] },
  // 함께하는 친구별 미션
  { id: 'pet-treasure', emoji: '🦴', text: '간식을 3번 숨겨 두고 반려동물이 찾게 해 줘요.', with: ['pet'], skip: ['nosework'] },
  { id: 'pet-diary', emoji: '🐾', text: '반려동물 시점으로 오늘 하루 한 줄 일기 쓰기.', with: ['pet'] },
  { id: 'plant-talk', emoji: '🌱', text: '집에 와서 식물에게 오늘 있었던 일을 들려줘요.', with: ['plant'] },
  { id: 'plant-leaf', emoji: '🍃', text: '오늘 본 잎 중 우리 식물과 가장 닮은 잎 찾기.', with: ['plant'], place: 'out' },
  { id: 'doll-seat', emoji: '🧸', text: '가는 곳마다 인형 자리를 하나 마련해 주기.', with: ['doll'] },
  { id: 'doll-diary', emoji: '📓', text: '인형 시점으로 한 줄 일기를 남겨요.', with: ['doll'], skip: ['doll-passport'] },
];

// 놀이 act 와 함께 붙일 수 있는 미션만 고릅니다.
export function twistsFor(act, filters, list = TWISTS) {
  const who = filters.who ?? 'people';
  return list.filter((t) => t.with.includes(who)
    && (!t.place || act.place === 'any' || act.place === t.place)
    && (!t.group || !filters.group || t.group.includes(filters.group))
    && !(t.skip ?? []).includes(act.id));
}

// except 에 든 미션은 빼고 하나 뽑아요. ('다른 미션' 버튼이 같은 걸 또 내지 않게)
export function pickTwist(act, filters, rand = Math.random, except = []) {
  const all = twistsFor(act, filters);
  const fresh = all.filter((t) => !except.includes(t.id));
  const pool = fresh.length > 0 ? fresh : all;
  return pool.length > 0 ? pool[Math.floor(rand() * pool.length)] : null;
}
