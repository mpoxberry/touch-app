/* All artwork is drawn here as SVG strings, so the app has no image downloads. */
(() => {
  const INK = '#1d2733';
  const svg = (body, box = '0 0 200 200') => `<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const e = (x, y, rx, ry, f, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
  const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const line = (d, w = 5, s = INK) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* Draw something on the left and repeat it mirrored on the right. */
  const both = s => `${s}<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
  const eyes = (x, y, r = 9) => both(c(x, y, r, INK)) + c(x + r * .35, y - r * .35, r * .32, '#fff') + c(200 - x + r * .35, y - r * .35, r * .32, '#fff');
  const smile = (y, w = 14) => line(`M${100 - w * 2} ${y}q${w} ${w} ${w * 2} 0q${w} ${w} ${w * 2} 0`);
  const nose = (y, f = INK) => p(`M86 ${y}h28q4 0 1 5l-11 12q-4 4-8 0l-11-12q-3-5 1-5z`, f);

  const animals = {
    cat: both(p('M34 100 36 24q1-8 8-3l52 40z', '#f08a24') + p('M48 74 50 44l24 20z', '#ffc9b8')) + e(100, 112, 74, 64, '#f08a24')
      + line('M100 52v24M80 55l4 18M120 55l-4 18', 7, '#b85a0c') + e(100, 138, 34, 24, '#fff0dc') + eyes(66, 104) + nose(122, '#d9536b') + smile(142, 9)
      + both(line('M50 130 18 122M50 140 18 144', 4)),
    dog: e(100, 106, 66, 68, '#e0a45c') + p('M100 40q46 0 60 50-30 26-60-6z', '#fff3e0') + both(e(36, 104, 23, 50, '#7a4520', 12)) + e(100, 138, 42, 32, '#fff3e0')
      + e(100, 160, 13, 18, '#ee6a7c') + eyes(70, 98) + e(100, 122, 17, 12, INK) + smile(146, 12),
    rabbit: both(e(68, 48, 19, 46, '#b9a6cf', -8) + e(68, 50, 9, 33, '#f7bccb', -8)) + e(100, 126, 62, 58, '#b9a6cf') + both(e(86, 144, 18, 14, '#fff'))
      + '<rect x="90" y="152" width="20" height="20" rx="4" fill="#fff" stroke="#8d79a8" stroke-width="3"/>' + eyes(70, 118) + nose(130, '#e0607a'),
    bear: both(c(46, 52, 27, '#8a5430') + c(46, 52, 14, '#d79b6c')) + c(100, 108, 70, '#8a5430') + e(100, 134, 36, 29, '#e8bd92') + eyes(70, 98) + e(100, 120, 15, 11, INK) + smile(140, 10),
    panda: both(c(44, 50, 26, INK)) + c(100, 108, 70, '#fff') + both(e(68, 100, 20, 25, INK, 24) + c(71, 98, 9, '#fff') + c(72, 99, 5, INK)) + e(100, 126, 13, 9, INK) + smile(142, 10),
    pig: both(p('M32 34q36-10 48 24l-36 30q-18-26-12-54z', '#e8718f')) + c(100, 108, 70, '#ff9db4') + e(100, 126, 33, 24, '#e8718f') + both(e(88, 126, 6, 10, '#8f2c48')) + eyes(62, 94) + line('M76 160q24 14 48 0'),
    cow: both(p('M54 52Q36 44 40 18q22 6 34 28z', '#e9d7a8') + e(26, 78, 26, 15, '#4a3a35', 14)) + e(100, 104, 60, 68, '#fff') + p('M100 37q50-2 59 52-30 24-54-6-12-20-5-46z', '#4a3a35')
      + e(100, 150, 54, 32, '#f7b3bd') + both(e(82, 144, 6, 9, '#a8505f')) + c(70, 98, 9, INK) + c(73, 95, 3, '#fff') + c(130, 96, 13, '#fff') + c(130, 96, 9, INK) + line('M80 164q20 10 40 0'),
    lion: Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return c(+(100 + 64 * Math.cos(a)).toFixed(1), +(104 + 64 * Math.sin(a)).toFixed(1), 27, i % 2 ? '#b4521a' : '#cc6a22'); }).join('')
      + both(c(54, 60, 16, '#f6b73c')) + c(100, 106, 58, '#f6b73c') + e(100, 132, 30, 22, '#fff0cf') + eyes(76, 98) + nose(116) + smile(137, 9),
    elephant: both(e(40, 98, 38, 50, '#7f95ab') + e(44, 100, 24, 35, '#e7b4c0')) + e(100, 94, 52, 56, '#9db2c6') + both(p('M70 134q-8 26-22 30 22 8 34-22z', '#fff'))
      + line('M100 112v42q0 26 24 22', 30, '#9db2c6') + line('M88 130h24M88 144h24', 4, '#7288a0') + eyes(74, 88),
    frog: both(c(58, 58, 30, '#3fa34d') + c(58, 56, 19, '#fff') + c(60, 58, 10, INK)) + e(100, 116, 80, 58, '#3fa34d') + e(100, 142, 56, 28, '#a7dc8c') + both(c(90, 100, 3.5, INK) + c(40, 124, 10, '#f2857b')) + line('M48 118q52 44 104 0', 6),
    owl: both(p('M40 74 34 22l46 24z', '#7b5a3c')) + e(100, 112, 68, 74, '#7b5a3c') + e(100, 148, 42, 34, '#e4c79b') + line('M80 144l7 7 7-7M106 144l7 7 7-7M93 160l7 7 7-7', 4, '#7b5a3c')
      + both(c(70, 92, 30, '#fff2d6') + c(72, 92, 15, '#f7a823') + c(72, 92, 9, INK)) + p('M88 106h24l-12 22z', '#e8731a'),
    penguin: e(100, 106, 68, 78, '#22364d') + both(e(78, 92, 28, 32, '#fff')) + e(100, 140, 48, 42, '#fff') + eyes(76, 92) + p('M80 108q20-14 40 0l-20 20z', '#f59a1b') + both(c(54, 124, 9, '#f7a9a0')),
    duck: p('M100 42q-18-20-4-32 2 10 10 8 12-4 14 4-12 4-10 20z', '#f2b705') + c(100, 106, 68, '#ffd43b') + eyes(66, 92) + p('M50 126q50-30 100 0 4 8-4 12-46 24-92 0-8-4-4-12z', '#f07f13') + line('M56 130q44 14 88 0', 4, '#a84e00') + both(c(88, 119, 3, '#a84e00')),
    fox: both(p('M24 96 30 18l62 42z', '#dd5a1b') + p('M40 70 43 42l24 18z', INK)) + p('M18 92q22-44 82-44t82 44q-24 62-82 88-58-26-82-88z', '#dd5a1b') + both(p('M18 92q44 4 70 34l12 54q-58-26-82-88z', '#fff5e6')) + eyes(68, 98) + e(100, 168, 15, 12, INK),
    monkey: both(c(32, 104, 25, '#7a4a2a') + c(32, 104, 14, '#f0bf95')) + c(100, 102, 68, '#7a4a2a') + both(c(78, 92, 27, '#f0bf95')) + e(100, 134, 46, 34, '#f0bf95') + eyes(78, 92) + both(c(92, 120, 3.5, INK)) + line('M72 136q28 26 56 0'),
    mouse: both(c(42, 58, 38, '#8f9aa6') + c(42, 58, 24, '#f7b9c4')) + p('M36 108q0-52 64-52t64 52q0 50-64 70-64-20-64-70z', '#aab4bf') + eyes(74, 110) + c(100, 152, 12, '#e8607c') + both(line('M76 150 38 142M76 158 40 164', 4)),
  };

  const balloonColours = [['red', '#e5322d'], ['blue', '#1f6fd6'], ['yellow', '#ffc400'], ['green', '#1e9e4a'], ['purple', '#8a3fc7'], ['orange', '#f57c00'], ['pink', '#ef4f9b']];
  const balloon = col => svg(
    line('M100 206q-16 26 2 44t-4 40', 4, '#5d7185') + p('M100 190l-13 18h26z', col) + e(100, 98, 80, 94, col)
    + `<path d="M50 84q4-36 34-48" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="13" stroke-linecap="round"/>`, '0 0 200 290');

  /* Pip: a round, fuzzy, two-feelered creature invented for this app. */
  const pip = happy => {
    const fuzz = Array.from({ length: 18 }, (_, i) => { const a = i * Math.PI / 9; return c(+(120 + 62 * Math.cos(a)).toFixed(1), +(134 + 62 * Math.sin(a)).toFixed(1), 15, '#12998f'); }).join('');
    const m = s => `${s}<g transform="matrix(-1 0 0 1 240 0)">${s}</g>`;
    return svg(
      m(line('M100 74Q92 40 74 34', 7, '#0b6b64') + c(72, 32, 13, '#ffc400') + e(92, 214, 24, 12, '#ffc400')
        + line(happy ? 'M58 128Q22 104 26 62' : 'M58 142Q30 156 30 180', 17, '#0b6b64'))
      + fuzz + c(120, 134, 64, '#12998f') + e(120, 162, 36, 28, '#8fe0d2')
      + (happy
        ? m(line('M84 118q12-16 24 0', 7)) + p('M92 136h56q-4 32-28 32t-28-32z', INK) + p('M104 158q16-12 32 0-6 10-16 10t-16-10z', '#ee6a7c')
        : m(c(98, 114, 17, '#fff') + c(100, 116, 9, INK)) + line('M102 144q18 14 36 0', 6))
      + m(c(76, 138, 9, '#f7a08f')), '0 0 240 240');
  };

  const sun = svg(
    `<g class="rays">${Array.from({ length: 10 }, (_, i) => `<path d="M88 22 100 0l12 22z" fill="#e5322d" transform="rotate(${i * 36} 100 100)"/>`).join('')}</g>`
    + '<circle class="face" cx="100" cy="100" r="72"/>'
    + `<g class="wake">${eyes(76, 92, 10)}${line('M68 118q32 34 64 0', 7)}</g>`
    + `<g class="sleep">${both(line('M62 96q12 12 24 0', 6))}${line('M90 126h20', 6)}</g>`);

  window.Art = {
    animals: Object.fromEntries(Object.entries(animals).map(([k, v]) => [k, svg(v)])),
    balloonColours, balloon, pip, sun,
  };
})();
