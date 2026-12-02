// 룰렛 그리기와 돌리기. 어느 칸에서 멈출지는 pick.js 의 spinAngle 이 계산합니다.
import { spinAngle } from './pick.js';

const NS = 'http://www.w3.org/2000/svg';
const COLORS = ['#ff4fa3', '#ffe14d', '#c6ff3d', '#7cc8ff', '#b98cff', '#ff9a3c'];
const R = 150;

function svg(tag, attrs) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

// 12시 방향에서 시계 방향으로 deg 만큼 간 원 위의 점
function point(deg, r = R) {
  const rad = (deg * Math.PI) / 180;
  return `${(r * Math.sin(rad)).toFixed(2)} ${(-r * Math.cos(rad)).toFixed(2)}`;
}

// 칸 안에 들어갈 만큼만 이름을 자릅니다.
function shortName(title, count) {
  const max = count > 6 ? 6 : 8;
  return title.length > max ? `${title.slice(0, max - 1)}…` : title;
}

export function createWheel(el) {
  let rotation = 0;

  function draw(items) {
    el.replaceChildren();
    const count = items.length;
    const slice = 360 / count;
    items.forEach((item, i) => {
      const a0 = i * slice;
      const a1 = a0 + slice;
      const fill = COLORS[i % COLORS.length];
      if (count === 1) {
        el.append(svg('circle', { r: R, fill, stroke: '#1a1a1a', 'stroke-width': 3 }));
      } else {
        el.append(svg('path', {
          d: `M0 0 L${point(a0)} A${R} ${R} 0 ${slice > 180 ? 1 : 0} 1 ${point(a1)} Z`,
          fill, stroke: '#1a1a1a', 'stroke-width': 3,
        }));
      }
      // 글자는 가운데에서 바깥으로 읽히게 반지름 방향으로 눕혀요.
      const g = svg('g', { transform: `rotate(${a0 + slice / 2 - 90})` });
      const emoji = svg('text', { x: 118, y: 7, 'text-anchor': 'middle', class: 'emoji' });
      emoji.textContent = item.emoji;
      const label = svg('text', { x: 40, y: 5 });
      label.textContent = shortName(item.title, count);
      g.append(label, emoji);
      el.append(g);
    });
  }

  // index 칸에서 멈출 때까지 돌리고, 다 돌면 끝나는 약속을 돌려줍니다.
  function spin(index, count) {
    rotation = spinAngle(rotation, index, count);
    el.style.transform = `rotate(${rotation}deg)`;
    return new Promise((resolve) => {
      const done = () => { el.removeEventListener('transitionend', done); resolve(); };
      el.addEventListener('transitionend', done);
      setTimeout(done, 3600); // 애니메이션이 꺼진 환경에서도 멈추지 않게
    });
  }

  return { draw, spin };
}
