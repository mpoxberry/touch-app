(() => {
  const $ = s => document.querySelector(s);
  const root = document.documentElement;
  const home = $('#home'), form = $('#setup'), game = $('#game'), layer = $('#layer'), goal = $('#goal'), trail = $('#trail'), exit = $('#exit');

  const EFFECT_MS = 2400;          // how long a reward stays before the next target
  const MIN_BUTTONS = 2, MAX_BUTTONS = 8;   // stage 3
  const HOLD_MS = 1000;            // hold-to-leave time, matches the ring in styles.css
  const MAX_ON_SCREEN = 8;         // keeps fast tapping smooth on older tablets

  /* ---------- settings ---------- */
  const KEY = 'touch-and-see';
  const defaults = {
    effect: 'balloons', stage: '1', buttons: 3, sound: true, voice: true, big: false,
    calm: matchMedia('(prefers-reduced-motion: reduce)').matches, dark: false, lock: true,
  };
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const set = { ...defaults, ...saved };
  set.buttons = Math.min(MAX_BUTTONS, Math.max(MIN_BUTTONS, Math.round(set.buttons) || defaults.buttons));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch {} };

  function applySettings() {
    for (const k of ['big', 'calm', 'dark']) root.classList.toggle(k, set[k]);
    Sound.on.sound = set.sound;
    Sound.on.voice = set.voice;
    $('#howmany').hidden = set.stage !== '3';
    $('#buttons').textContent = set.buttons;
    $('#fewer').disabled = set.buttons <= MIN_BUTTONS;
    $('#more').disabled = set.buttons >= MAX_BUTTONS;
    $('meta[name=theme-color]').content = set.dark ? '#0b1622' : '#bfe4fb';
  }
  for (const el of form.elements) {
    if (el.type === 'radio') el.checked = set[el.name] === el.value;
    if (el.type === 'checkbox') el.checked = set[el.name];
  }
  form.addEventListener('change', ({ target: el }) => {
    set[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    applySettings();
    save();
  });
  for (const [id, step] of [['#fewer', -1], ['#more', 1]])
    $(id).addEventListener('click', () => { set.buttons += step; applySettings(); save(); });
  applySettings();

  const pics = { balloons: Art.balloon('#e5322d'), animals: Art.animals.lion, pip: Art.pip(false) };
  document.querySelectorAll('[data-pic]').forEach(el => { el.innerHTML = pics[el.dataset.pic]; });
  const targets = Array.from({ length: MAX_BUTTONS }, () => {
    const el = document.createElement('div');
    el.className = 'target';
    el.hidden = true;
    el.innerHTML = Art.sun;
    $('#targets').append(el);
    return el;
  });

  /* ---------- helpers ---------- */
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };

  /* Goes through every item in a random order before any repeats. */
  function shuffled(items) {
    let bag = [], last;
    return () => {
      if (!bag.length) {
        bag = [...items].sort(() => Math.random() - .5);
        if (bag.length > 1 && bag[bag.length - 1] === last) bag.reverse();
      }
      return (last = bag.pop());
    };
  }
  const nextAnimal = shuffled(Object.keys(Art.animals));
  const nextColour = shuffled(Art.balloonColours);

  function add(html, x, y, w, h, cls = 'fx') {
    const el = document.createElement('figure');
    el.className = cls;
    el.innerHTML = html;
    Object.assign(el.style, { left: `${x - w / 2}px`, top: `${y - h / 2}px`, width: `${w}px`, height: `${h}px` });
    layer.append(el);
    return el;
  }
  const fadeAway = (el, ms) => { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }).onfinish = () => el.remove(); };

  function scatter(x, y, n, colours, reach, fall, ms) {
    for (let i = 0; i < n; i++) {
      const s = rand(10, 24), a = rand(0, Math.PI * 2), d = rand(.35, 1) * reach;
      const bit = add('', x, y, s, s * rand(.5, 1), 'bit');
      bit.style.background = colours[i % colours.length];
      bit.style.borderRadius = i % 3 ? '3px' : '50%';
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d, r = rand(-540, 540);
      bit.animate([
        { transform: 'none', opacity: 1, easing: 'cubic-bezier(.1,.7,.4,1)' },
        { transform: `translate(${dx}px,${dy}px) rotate(${r / 2}deg)`, opacity: 1, offset: .35, easing: 'ease-in' },
        { transform: `translate(${dx * 1.2}px,${dy + fall}px) rotate(${r}deg)`, opacity: 0 },
      ], { duration: ms * rand(.75, 1), fill: 'forwards' }).onfinish = () => bit.remove();
    }
  }

  /* ---------- rewards ---------- */
  const effects = {
    balloons(x, y) {
      const [name, colour] = nextColour();
      const W = innerWidth, H = innerHeight, w = Math.min(W, H) * .42, h = w * 1.45;
      x = clamp(x, w / 2, W - w / 2);
      y = clamp(y, w / 2, H - w / 2);
      const old = layer.querySelectorAll('.balloon');
      if (old.length >= MAX_ON_SCREEN) old[0].remove();
      /* Offset so the round part, not the string, sits under the finger. */
      const el = add(Art.balloon(colour), x, y + h * .16, w, h, 'fx balloon');
      Sound.say(`${name} balloon`);
      if (set.calm) {
        Sound.play('chime');
        el.animate([{ opacity: 0 }, { opacity: 1 }], 250);
        later(() => fadeAway(el, 500), 1500);
        return;
      }
      Sound.play('inflate');
      el.style.transformOrigin = '50% 34%';
      el.animate([{ transform: 'scale(.12)' }, { transform: 'scale(1)', offset: .85 }, { transform: 'scale(1.08)' }], { duration: 1000, easing: 'ease-out', fill: 'forwards' });
      later(() => {
        if (!el.isConnected) return;
        el.remove();
        Sound.play('pop');
        scatter(x, y, 16, [colour], w * .8, H * .25, 900);
      }, 1050);
    },

    animals() {
      const name = nextAnimal();
      layer.querySelectorAll('.animal').forEach(n => n.remove());
      const size = Math.min(innerWidth * .8, (innerHeight - 90) * .72);
      const el = add(`${Art.animals[name]}<figcaption>${name}</figcaption>`, innerWidth / 2, innerHeight / 2 + 10, size, size, 'fx animal');
      Sound.play('chime');
      Sound.say(name);
      if (set.calm) el.animate([{ opacity: 0 }, { opacity: 1 }], 300);
      else el.animate([
        { transform: 'translateY(60%) scale(.2)', opacity: 0 }, { transform: 'translateY(-8%) scale(1.08)', opacity: 1, offset: .55 },
        { transform: 'translateY(3%) scale(.97)', offset: .78 }, { transform: 'none' },
      ], { duration: 600, easing: 'ease-out' });
      later(() => { if (el.isConnected) fadeAway(el, 400); }, 1900);
    },

    pip() {
      const el = pipOnStage();
      const turn = el.dataset.turn = +(el.dataset.turn || 0) + 1;
      el.innerHTML = Art.pip(true);
      Sound.play('cheer');
      Sound.say('Hooray!');
      if (!set.calm) {
        el.getAnimations().forEach(a => a.cancel());
        el.animate([
          { transform: 'scale(1.1,.85)' }, { transform: 'translateY(-28%) scale(.95,1.06)', offset: .3 }, { transform: 'scale(1.08,.9)', offset: .55 },
          { transform: 'translateY(-14%)', offset: .75 }, { transform: 'none' },
        ], { duration: 1100, easing: 'ease-in-out' });
        if (layer.querySelectorAll('.bit').length < 120)
          scatter(innerWidth / 2, innerHeight * .45, 36, ['#e5322d', '#ffc400', '#1f6fd6', '#ef4f9b', '#fff'], Math.min(innerWidth, innerHeight) * .55, innerHeight * .45, 1900);
      }
      later(() => {
        if (+el.dataset.turn !== turn) return;
        if (set.stage === '1') el.innerHTML = Art.pip(false); else fadeAway(el, 300);
      }, 1800);
    },
  };

  function pipOnStage() {
    const size = Math.min(innerWidth, innerHeight) * .55;
    const el = layer.querySelector('.pip') || add(Art.pip(false), 0, 0, 0, 0, 'fx pip');
    Object.assign(el.style, { width: `${size}px`, height: `${size}px`, left: `calc(50% - ${size / 2}px)`, top: `calc(54% - ${size / 2}px)` });
    return el;
  }

  /* ---------- game ---------- */
  const hints = { 1: 'Touch anywhere or press any key', 2: 'Touch the sun', 3: 'Touch all the suns', 4: 'Drag the sun to the ring' };
  let playing = false, ready = false, count = 0, wakeLock;

  function showCount() {
    const [one, many] = set.stage === '4' ? ['drag', 'drags'] : ['press', 'presses'];
    $('#count').textContent = `${count} ${count === 1 ? one : many}`;
  }

  const spot = (el, fx, fy) => { el.style.setProperty('--fx', fx.toFixed(3)); el.style.setProperty('--fy', fy.toFixed(3)); };

  /* One sun: anywhere that is clear of where it was last time. */
  function placeOne(el) {
    const before = el.getBoundingClientRect();
    let tries = 0, now;
    do {
      spot(el, Math.random(), Math.random());
      now = el.getBoundingClientRect();
    } while (++tries < 12 && Math.hypot(now.x - before.x, now.y - before.y) < now.width);
  }

  /* The space suns can use. TOP and EDGE match .target in styles.css. */
  const TOP = 90, EDGE = 12;
  const area = () => ({ W: innerWidth, H: innerHeight - TOP - EDGE });
  const fullSize = () => Math.min(innerWidth, innerHeight) * (set.big ? .48 : .3);
  const resizeSuns = s => game.style.setProperty('--s', `${s}px`);

  /* Several suns: split the screen into roughly square cells and give each sun its own, so they never overlap. */
  function placeMany() {
    const { W, H } = area(), n = set.buttons;
    let cell = 0, cols = 1;
    for (let c = 1; c <= n; c++) {
      const fit = Math.min(W / c, H / Math.ceil(n / c));
      if (fit > cell) { cell = fit; cols = c; }
    }
    const rows = Math.ceil(n / cols), w = W / cols, h = H / rows, s = Math.min(fullSize(), cell * .92);
    resizeSuns(s);
    const nextCell = shuffled([...Array(cols * rows).keys()]);
    targets.slice(0, n).forEach(el => {
      const i = nextCell();
      const x = (i % cols) * w + rand(0, w - s), y = Math.floor(i / cols) * h + rand(0, h - s);
      spot(el, x / (W - s), y / (H - s));
    });
  }

  /* ---------- dragging (stage 4) ---------- */
  let angle = rand(0, Math.PI * 2), sun, end, held = null;   // sun and end are centres, in pixels

  function moveSun(el, at) {
    const { W, H } = area(), s = el.offsetWidth;
    spot(el, (at.x - s / 2) / (W - s), (at.y - TOP - s / 2) / (H - s));
  }
  function drawTrail() {
    const line = trail.firstElementChild;
    for (const [k, v] of Object.entries({ x1: end.x, y1: end.y, x2: sun.x, y2: sun.y })) line.setAttribute(k, v);
  }

  function placeDrag() {
    const { W, H } = area(), s = Math.min(fullSize(), Math.min(W, H) / 2.5);   // small enough to drag in any direction
    const turn = rand(Math.PI / 3, Math.PI * 5 / 3);                            // at least 60 degrees from the last round
    angle += turn;
    const dx = Math.cos(angle), dy = Math.sin(angle), freeW = W - s, freeH = H - s;
    const longest = Math.min(freeW / Math.abs(dx), freeH / Math.abs(dy));
    const len = Math.max(s * 1.4, longest * rand(.75, 1));
    const slackX = Math.max(0, freeW - Math.abs(dx) * len) / 2, slackY = Math.max(0, freeH - Math.abs(dy) * len) / 2;
    const mid = { x: W / 2 + rand(-slackX, slackX), y: TOP + H / 2 + rand(-slackY, slackY) };
    sun = { x: mid.x - dx * len / 2, y: mid.y - dy * len / 2 };
    end = { x: mid.x + dx * len / 2, y: mid.y + dy * len / 2 };
    held = null;
    resizeSuns(s);
    goal.hidden = false;
    trail.toggleAttribute('hidden', false);
    moveSun(targets[0], sun);
    moveSun(goal, end);
    drawTrail();
  }

  function grab(ev) {
    Sound.unlock();
    if (!playing || !ready || held) return;
    const size = targets[0].offsetWidth;
    if (Math.hypot(ev.clientX - sun.x, ev.clientY - sun.y) > size * .6) return;
    held = { id: ev.pointerId, dx: sun.x - ev.clientX, dy: sun.y - ev.clientY };
    try { game.setPointerCapture(ev.pointerId); } catch {}
    targets[0].classList.add('held');
    Sound.play('found');
  }

  function drag(ev) {
    if (!held || ev.pointerId !== held.id) return;
    const { W, H } = area(), size = targets[0].offsetWidth, r = size / 2;
    sun = { x: clamp(ev.clientX + held.dx, r, W - r), y: clamp(ev.clientY + held.dy, TOP + r, TOP + H - r) };
    if (Math.hypot(sun.x - end.x, sun.y - end.y) > size * .4) {
      moveSun(targets[0], sun);
      drawTrail();
      return;
    }
    /* Close enough: settle into the ring, then play the reward. No need to let go. */
    drop();
    ready = false;
    sun = { ...end };
    moveSun(targets[0], sun);
    trail.toggleAttribute('hidden', true);
    count++;
    showCount();
    const at = end;
    later(() => {
      hideSuns();
      effects[set.effect](at.x, at.y);
      later(nextTurn, EFFECT_MS);
    }, 300);
  }

  function drop(ev) {
    if (!held || (ev && ev.pointerId !== held.id)) return;
    held = null;
    targets[0].classList.remove('held');
  }

  /* ---------- turns ---------- */
  function hideSuns() {
    targets.forEach(el => { el.hidden = true; });
    goal.hidden = true;
    trail.toggleAttribute('hidden', true);
  }

  function nextTurn() {
    ready = true;
    if (set.stage === '1') return;
    const n = set.stage === '3' ? set.buttons : 1;
    targets.forEach((el, i) => { el.hidden = i >= n; el.classList.remove('asleep', 'held'); });
    if (set.stage === '2') { game.style.removeProperty('--s'); placeOne(targets[0]); }
    if (set.stage === '3') placeMany();
    if (set.stage === '4') placeDrag();
  }

  /* The nearest sun under the finger that still needs a press. */
  function targetAt(x, y) {
    let best = null, nearest = Infinity;
    for (const el of targets) {
      if (el.hidden || el.classList.contains('asleep')) continue;
      const r = el.getBoundingClientRect(), d = Math.hypot(x - r.x - r.width / 2, y - r.y - r.height / 2);
      if (d <= r.width * .55 && d < nearest) { best = el; nearest = d; }
    }
    return best;
  }

  /* point is null for a key or switch, which only stage 1 can use */
  function press(point) {
    Sound.unlock();
    if (!playing || !ready) return;
    if (set.stage !== '1') {
      if (set.stage === '4') return;
      const hit = point && targetAt(point.x, point.y);
      if (!hit) return;
      hit.classList.add('asleep');
      if (targets.some(el => !el.hidden && !el.classList.contains('asleep'))) {
        count++;
        showCount();
        Sound.play('found');
        return;
      }
      ready = false;
      hideSuns();
      later(nextTurn, EFFECT_MS);
    }
    count++;
    showCount();
    const { x, y } = point || { x: innerWidth / 2, y: innerHeight / 2 };
    effects[set.effect](x, y);
  }

  async function keepAwake() { try { wakeLock = await navigator.wakeLock?.request('screen'); if (!playing) wakeLock?.release(); } catch {} }

  function start() {
    Sound.unlock();
    Sound.unlockVoice();
    playing = true; ready = false; count = 0;
    showCount();
    $('#hint').textContent = hints[set.stage];
    home.hidden = true; game.hidden = false; hideSuns();
    document.body.classList.add('playing');
    game.focus({ preventScroll: true });
    if (set.effect === 'pip' && set.stage === '1') pipOnStage();
    nextTurn();
    keepAwake();
  }

  function leave() {
    if (!playing) return;
    playing = ready = false;
    drop();
    timers.forEach(clearTimeout); timers.clear();
    layer.replaceChildren();
    Sound.hush();
    endHold();
    wakeLock?.release().catch(() => {}); wakeLock = null;
    game.hidden = true; home.hidden = false;
    document.body.classList.remove('playing');
    $('#play').focus({ preventScroll: true });
  }

  form.addEventListener('submit', ev => { ev.preventDefault(); start(); });

  game.addEventListener('pointerdown', ev => {
    if (exit.contains(ev.target) || ev.button > 0) return;
    ev.preventDefault();
    if (set.stage === '4') grab(ev); else press({ x: ev.clientX, y: ev.clientY });
  });
  game.addEventListener('pointermove', drag);
  for (const type of ['pointerup', 'pointercancel']) game.addEventListener(type, drop);
  /* Older iOS counts the end of a touch, not the start, as the gesture that may start audio. */
  for (const type of ['pointerup', 'touchend']) addEventListener(type, () => playing && Sound.unlock(), { passive: true });

  addEventListener('keydown', ev => {
    if (!playing) return;
    if (ev.key === 'Escape') return leave();
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.key === 'Tab' || /^F\d+$/.test(ev.key)) return;
    if (document.activeElement === exit && (ev.key === 'Enter' || ev.key === ' ')) return;
    ev.preventDefault();
    if (!ev.repeat) press(null);
  });

  /* Leaving takes a hold, so a stray hand does not end the game. */
  let hold;
  const endHold = () => { clearTimeout(hold); exit.classList.remove('holding'); };
  exit.addEventListener('pointerdown', () => {
    if (!set.lock) return;
    exit.classList.add('holding');
    $('#hint').textContent = 'Keep holding to leave';
    hold = setTimeout(leave, HOLD_MS);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) exit.addEventListener(type, () => {
    endHold();
    exit.blur();
    if (playing) $('#hint').textContent = hints[set.stage];
  });
  exit.addEventListener('mousedown', ev => ev.preventDefault());   // a tap must not leave focus here, or Space would exit
  exit.addEventListener('click', ev => { if (!set.lock || ev.detail === 0) leave(); });

  /* Stop pinch zoom, long-press menus and double-tap zoom while playing. */
  for (const type of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(type, ev => playing && ev.preventDefault());
  game.addEventListener('touchmove', ev => ev.preventDefault(), { passive: false });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) Sound.hush(); else if (playing) keepAwake();
  });
  addEventListener('resize', () => {
    if (!playing) return;
    if (layer.querySelector('.pip')) pipOnStage();
    /* Turning the tablet could push things together or off screen, so lay them out again. */
    if (set.stage === '3' && ready) placeMany();
    if (set.stage === '4' && ready) { drop(); placeDrag(); }
  });

  /* ---------- full screen (iPad and desktop; iPhone has no support) ---------- */
  const fs = $('#fullscreen'), go = root.requestFullscreen || root.webkitRequestFullscreen;
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (go && !standalone) {
    fs.hidden = false;
    const current = () => document.fullscreenElement || document.webkitFullscreenElement;
    fs.addEventListener('click', () => {
      const done = current() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : go.call(root);
      done?.catch?.(() => {});
    });
    for (const type of ['fullscreenchange', 'webkitfullscreenchange'])
      document.addEventListener(type, () => { fs.textContent = current() ? 'Leave full screen' : 'Full screen'; });
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
