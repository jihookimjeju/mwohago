// 고르는 칸들. value 가 null 이면 "상관없음"이라 조건에서 빠집니다.

// 누구랑: 성별 조합은 놀거리를 거르지 않아요. 누구든 똑같이 즐길 수 있으니까요.
// 그래서 사람 넷은 모두 who: 'people' 로 같고, 결과 카드의 이름표만 달라집니다.
export const WHO = [
  { label: '여여 👭', value: 'ww', who: 'people' },
  { label: '남남 👬', value: 'mm', who: 'people' },
  { label: '여남 👫', value: 'wm', who: 'people' },
  { label: '성별 없음 🌈', value: 'any', who: 'people' },
  // 반려 친구와 함께일 때는 결과 위에 챙길 것 한 줄(tip)을 보여 줘요.
  { label: '반려동물 🐶', value: 'pet', who: 'pet', tip: '🐶 반려동물과 함께라면: 물·간식·배변 봉투를 챙기고, 지쳐 보이면 바로 쉬어요.' },
  { label: '반려식물 🪴', value: 'plant', who: 'plant', tip: '🪴 반려식물과 함께라면: 들고 다닐 수 있는 작은 화분으로, 볕 좋은 자리에 앉혀 줘요.' },
  { label: '애착 인형 🧸', value: 'doll', who: 'doll', tip: '🧸 애착 인형과 함께라면: 가방에 인형 자리를 만들고, 기념사진은 인형이 주인공!' },
];

export const FIELDS = [
  {
    key: 'group', title: '몇 명이서?',
    choices: [
      { label: '상관없음', value: null },
      { label: '혼자 (+반려·인형)', value: 'solo' },
      { label: '둘이서', value: 'two' },
      { label: '여럿이', value: 'many' },
    ],
  },
  {
    key: 'weather', title: '오늘 날씨',
    choices: [
      { label: '상관없음', value: null },
      { label: '☀️ 맑음', value: 'sun' },
      { label: '☁️ 흐림', value: 'cloud' },
      { label: '☔ 비', value: 'rain' },
      { label: '❄️ 눈·추위', value: 'snow' },
      { label: '🔥 더위', value: 'hot' },
    ],
  },
  {
    key: 'place', title: '집돌이? 바깥?',
    choices: [
      { label: '상관없음', value: null },
      { label: '🏠 집콕', value: 'home' },
      { label: '🌳 바깥', value: 'out' },
    ],
  },
  {
    key: 'mood', title: '우리 성격',
    choices: [
      { label: '상관없음', value: null },
      { label: '차분 🍵', value: 'calm' },
      { label: '활발 ⚡', value: 'active' },
      { label: '수다 💬', value: 'talk' },
      { label: '엉뚱 🤪', value: 'silly' },
    ],
  },
  {
    key: 'cost', title: '비용',
    choices: [
      { label: '상관없음', value: null },
      { label: '0원', value: 0 },
      { label: '1만 원쯤', value: 1 },
      { label: '3만 원쯤', value: 2 },
    ],
  },
  {
    key: 'time', title: '데이트 시간',
    choices: [
      { label: '상관없음', value: null },
      { label: '1~2시간', value: 'short' },
      { label: '반나절', value: 'half' },
      { label: '하루 종일', value: 'day' },
      { label: '저녁·밤', value: 'night' },
    ],
  },
  {
    key: 'mode', title: '어떻게 뽑을까?',
    choices: [
      { label: '놀이 하나 🎯', value: 'one' },
      { label: '데이트 코스 3단계 🗺️', value: 'course' },
    ],
  },
];

// 결과 카드에 붙일 짧은 이름표
export const COST_LABEL = ['0원', '1만 원쯤', '3만 원쯤', '3만 원 이상'];
export const TIME_LABEL = { short: '1~2시간', half: '반나절', day: '하루 종일', night: '저녁·밤' };
export const PLACE_LABEL = { home: '집콕', out: '바깥', any: '어디서든' };
