// [AI協助 Claude] 於 2026-12-06 審閱修改
// 統一角色風格：所有角色共用同一個 Q 版身體、線條、眼睛、腮紅畫法，只換顏色、外形微調與配件。
// chara({x,y,s,body,dark,acc,shape,dimple,nucleus,mood,talk,t,flip,face})；face＝深色身體時在臉部墊一塊淺色，讓眼睛看得清楚 回傳 SVG 字串。
const STYLE = { line: '#3b2f2a', lw: 6, blush: '#ff9e9e', eye: '#3b2f2a' };
const SHAPES = {
  blob: 'M0 -78 C56 -78 82 -40 82 4 C82 52 48 80 0 80 C-48 80 -82 52 -82 4 C-82 -40 -56 -78 0 -78Z',
  // 血小板：同樣大小比例，但邊緣凹凸（不規則）
  lumpy: 'M0 -80 C24 -84 38 -66 56 -64 C80 -60 86 -30 80 -8 C76 10 90 30 76 52 C62 76 34 70 14 80 C-8 90 -30 76 -50 70 C-76 62 -86 36 -78 12 C-72 -6 -88 -30 -72 -52 C-56 -74 -26 -76 0 -80Z',
  // 水滴：血漿的水
  drop: 'M0 -104 C30 -66 82 -30 82 14 C82 56 46 82 0 82 C-46 82 -82 56 -82 14 C-82 -30 -30 -66 0 -104Z',
};
function chara(o) {
  const { x = 0, y = 0, s = 1, body = '#e8505b', dark = '#b8323d', acc = '', shape = 'blob', dimple = false,
    nucleus = 0, mood = 'happy', talk = 0, t = 0, hop = 0, flip = false, face = '' } = o;
  const L = STYLE;
  const bob = Math.sin(t * 6) * 4 - hop;          // 呼吸般上下浮動；hop＝跳起高度
  const blink = (t % 3.2) > 3.05;                 // 每 3.2 秒眨眼
  const eyes = blink
    ? `<path d="M-30 -8 h18 M12 -8 h18" stroke="${L.eye}" stroke-width="6" stroke-linecap="round"/>`
    : mood === 'surprise'
      ? `<circle cx="-21" cy="-8" r="10" fill="${L.eye}"/><circle cx="21" cy="-8" r="10" fill="${L.eye}"/>`
      : mood === 'proud'
        ? `<path d="M-32 -6 q11 -12 22 0 M10 -6 q11 -12 22 0" fill="none" stroke="${L.eye}" stroke-width="6" stroke-linecap="round"/>`
        : `<circle cx="-21" cy="-8" r="8" fill="${L.eye}"/><circle cx="21" cy="-8" r="8" fill="${L.eye}"/>
         <circle cx="-18" cy="-11" r="2.6" fill="#fff"/><circle cx="24" cy="-11" r="2.6" fill="#fff"/>`;
  const open = talk ? 4 + Math.abs(Math.sin(t * 22)) * 10 : 0;
  const mouth = open
    ? `<ellipse cx="0" cy="16" rx="10" ry="${open / 2 + 2}" fill="${L.line}"/>`
    : mood === 'surprise'
      ? `<circle cx="0" cy="18" r="7" fill="${L.line}"/>`
      : `<path d="M-11 12 q11 12 22 0" fill="none" stroke="${L.line}" stroke-width="5" stroke-linecap="round"/>`;
  // 雙凹圓盤：身體中間的淺色凹陷
  const dip = dimple ? `<ellipse cx="0" cy="8" rx="50" ry="40" fill="#fff" opacity=".18"/><ellipse cx="0" cy="8" rx="50" ry="40" fill="none" stroke="${dark}" stroke-width="4" opacity=".35"/>` : '';
  // 細胞核（X 光時顯示，nucleus 0~1 為透明度）
  const nuc = nucleus ? `<g opacity="${nucleus}" transform="translate(0,46) scale(.55) translate(0,-26)"><path d="M-40 30 C-52 6 -26 -4 -14 12 C-6 -6 18 -6 20 12 C34 0 58 14 44 36 C34 54 10 44 0 36 C-12 52 -32 50 -40 30Z" fill="#8a5cc7" stroke="#5b3a8f" stroke-width="5"/></g>` : '';
  return `<g transform="translate(${x},${y + bob}) scale(${flip ? -s : s},${s})">
    <ellipse cx="0" cy="${92 + (s ? hop / s : 0)}" rx="${62 - Math.min(hop, 40) / 2}" ry="10" fill="#000" opacity=".08"/>
    <path d="M-34 70 v18 M34 70 v18" stroke="${L.line}" stroke-width="${L.lw}" stroke-linecap="round"/>
    <path d="${SHAPES[shape]}" fill="${body}" stroke="${L.line}" stroke-width="${L.lw}" stroke-linejoin="round"/>
    ${dip}
    <path d="M-56 -38 q14 -22 40 -26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>
    ${nuc}
    ${face ? `<ellipse cx="0" cy="4" rx="56" ry="40" fill="${face}" opacity=".92"/>` : ''}
    ${eyes}
    <ellipse cx="-42" cy="12" rx="11" ry="7" fill="${L.blush}" opacity=".8"/>
    <ellipse cx="42" cy="12" rx="11" ry="7" fill="${L.blush}" opacity=".8"/>
    ${mouth}
    ${acc}
  </g>`;
}
// 角色表：只差顏色、外形微調與配件；size＝相對大小（白血球最大、紅血球次之、血小板最小）
const CAST = {
  rbc: { name: '紅血球', body: '#e8505b', dark: '#a8323d', dimple: true, size: .95, acc: '' },
  wbc: { name: '白血球', body: '#f4f6fb', dark: '#9aa6c0', size: 1.15, acc: `<path d="M-46 -66 q46 -38 92 0 v10 h-92z" fill="#2f4a8a" stroke="#3b2f2a" stroke-width="6" stroke-linejoin="round"/><circle cx="0" cy="-72" r="7" fill="#ffd34d"/>` },
  plt: { name: '血小板', body: '#ffb84d', dark: '#d9862a', shape: 'lumpy', size: .62, acc: `<g transform="rotate(-20 70 34)"><rect x="46" y="22" width="50" height="24" rx="9" fill="#fff" stroke="#3b2f2a" stroke-width="5"/><rect x="63" y="22" width="16" height="24" fill="#f3d9b5"/></g>` },
  // 第 5 章系列主角「小碳」：深灰碳原子＋白色 C 字帽；身體深，所以臉墊淺色
  carbon: { name: '小碳', body: '#6b6b75', dark: '#3f3f47', face: '#ececf0', size: 1, acc: `<path d="M-52 -58 q52 -46 104 0 v10 h-104z" fill="#fff" stroke="#3b2f2a" stroke-width="6" stroke-linejoin="round"/><text x="0" y="-58" text-anchor="middle" font-size="32" font-weight="900" fill="#4a4a4a" font-family="Microsoft JhengHei, sans-serif">C</text>` },
  drop: { name: '水', body: '#9fd8ff', dark: '#4a9bd1', shape: 'drop', size: 1, acc: '' },
  // 生殖章系列主角「小胞」：淡粉色細胞，肚子上一顆細胞核
  cell: { name: '小胞', body: '#ffc9d3', dark: '#d9808f', size: 1, acc: `<circle cx="0" cy="50" r="20" fill="#d7c4f2" stroke="#3b2f2a" stroke-width="5"/><circle cx="6" cy="46" r="6" fill="#9b7fd0"/>` },
};
if (typeof module !== 'undefined') module.exports = { chara, CAST, STYLE };
