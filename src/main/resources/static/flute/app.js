{
  const $ = s => document.querySelector(s);
  const main = $('#main'), flute = $('#flute');

  // ---- Saved progress. Storage can be missing or blocked, so every access is guarded.
  const STORE = 'flute-studio';
  const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
  const saved = load();
  const S = {
    view: 'lesson', lesson: 0, step: 0,
    pressed: new Set(), fast: false, note: null, hint: new Set(),
    done: saved.done && typeof saved.done === 'object' ? saved.done : {},
    volume: typeof saved.volume === 'number' ? saved.volume : .7,
    bpm: 72, click: true, guide: true, turn: { i: 0, missed: 0 }, blowFor: 6, octave: 4,
  };
  const save = () => {
    try { localStorage.setItem(STORE, JSON.stringify({ done: S.done, volume: S.volume })); } catch { /* not saved */ }
  };
  const lesson = () => LESSONS[S.lesson], step = () => lesson().steps[S.step];
  const inStep = type => S.view === 'lesson' && step().type === type;
  const isDone = (l, i) => Array.isArray(S.done[l.id]) && S.done[l.id].includes(i);
  function markDone() {
    if (isDone(lesson(), S.step)) return;
    (Array.isArray(S.done[lesson().id]) ? S.done[lesson().id] : (S.done[lesson().id] = [])).push(S.step);
    save();
    drawProgress();
  }

  // ---- Sounding a note: one at a time, like the real thing.
  let voice = null, since = 0;
  function noteOn(id) {
    noteOff();
    voice = Sound.start(id);
    since = Sound.now();
  }
  function noteOff() {
    if (voice) voice.stop(since + .22); // even a quick tap is long enough to hear
    voice = null;
  }

  // Press-and-hold for pointers; keyboard and screen-reader activation plays a short note.
  // With `scrolls`, touch plays on tap instead, so swiping past a button stays silent.
  function hold(el, on, { scrolls = false } = {}) {
    let down = false, touch = false;
    const off = () => { if (down) { down = false; el.classList.remove('on'); noteOff(); } };
    el.addEventListener('pointerdown', e => {
      touch = e.pointerType === 'touch';
      if (e.button || (scrolls && touch)) return;
      if (on() === false) return;
      down = true;
      el.classList.add('on');
    });
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, off);
    el.addEventListener('contextmenu', e => { if (touch) e.preventDefault(); });
    el.addEventListener('click', e => {
      if (e.detail && !(scrolls && touch)) return;
      if (on() === false) return;
      setTimeout(noteOff, 600);
    });
  }

  // ---- The flute
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function drawFlute() {
    const W = flute.clientWidth, wide = W >= 640, focus = document.activeElement?.dataset?.key;
    if (!W) return;
    const cy = wide ? 118 : 96, half = wide ? Math.min(24, W * .026) : 17;
    const r = wide ? Math.min(33, W * .0325) : Math.min(23, W * .06);
    const main = wide
      ? { 1: .40, 2: .51, 3: .58, 4: .70, 5: .765, 6: .83 }
      : { 1: .09, 2: .27, 3: .405, 4: .60, 5: .74, 6: .88 };
    const low = wide
      ? { T: .40, 'G#': .58, Eb: .855, 'C#': .91, C: .965 }
      : { T: .12, 'G#': .405, Eb: .62, 'C#': .765, C: .91 };
    const lowY = cy + (wide ? 84 : 78);
    const helpers = wide ? [[.35, .5], [.455, .85], [.64, .9], [.90, .9], [.955, .9]] : [[.18, .7], [.5025, .75]];
    const px = f => f * W, f1 = n => n.toFixed(1);

    let s = `<defs>
      <linearGradient id="tube" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aab0bd"/><stop offset=".2" stop-color="#fff"/><stop offset=".45" stop-color="#d3d8e0"/><stop offset=".8" stop-color="#828a9b"/><stop offset="1" stop-color="#b9bfca"/></linearGradient>
      <linearGradient id="cup" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#cfd4dd"/><stop offset="1" stop-color="#8b93a4"/></linearGradient>
      <linearGradient id="cupdown" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3a8"/><stop offset=".5" stop-color="#ffe14d"/><stop offset="1" stop-color="#e6bb1e"/></linearGradient></defs>`;

    // Shadow, tube, joints and the rod that carries the keys
    const L = wide ? -20 : -20, R = wide ? W - Math.max(8, W * .008) : W + 20;
    s += `<rect x="${L}" y="${cy - half + 13}" width="${R - L}" height="${half * 2}" rx="5" fill="#00000047"/>`;
    s += `<rect x="${L}" y="${cy - half}" width="${R - L}" height="${half * 2}" rx="5" fill="url(#tube)"/>`;
    for (const j of wide ? [.30, .875] : []) {
      s += `<rect x="${px(j)}" y="${cy - half - 3}" width="${W * .018}" height="${half * 2 + 6}" rx="3" fill="url(#tube)" stroke="#7b8394" stroke-width=".8"/>`;
    }
    if (wide) { // lip plate and embouchure hole
      const x = px(.135), rx = W * .062;
      s += `<ellipse cx="${x}" cy="${cy + 9}" rx="${rx}" ry="${half * 1.5}" fill="#00000030"/>
        <ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${half * 1.45}" fill="url(#cup)" stroke="#7b8394"/>
        <ellipse cx="${x}" cy="${cy - 3}" rx="${W * .017}" ry="${half * .52}" fill="#2a0a16"/>
        <text x="${x}" y="${cy + half * 1.45 + 34}">Lip plate</text>`;
    }
    const rodY = cy - half + 4;
    s += `<rect x="${wide ? px(.335) : -10}" y="${rodY - 3}" width="${wide ? px(.53) : W + 20}" height="5" rx="2.5" fill="#eef0f4" stroke="#7b8394" stroke-width=".7"/>`;
    for (const [x, k] of helpers) {
      s += `<circle cx="${px(x)}" cy="${cy}" r="${f1(r * k * .86)}" fill="url(#cup)" stroke="#7b8394"/><circle cx="${px(x)}" cy="${cy}" r="${f1(r * k * .5)}" fill="none" stroke="#8b93a4" stroke-width=".8"/>`;
    }

    // Hand brackets
    const by = cy - r - 40;
    for (const [hand, a, b] of [['Left hand', main[1], main[3]], ['Right hand', main[4], main[6]]]) {
      const x1 = px(a) - r, x2 = px(b) + r;
      s += `<path d="M${x1} ${by + 7}v-5h${x2 - x1}v5" fill="none" stroke="#c98ba3"/><text class="hand" x="${(x1 + x2) / 2}" y="${by - 6}">${hand}</text>`;
    }

    for (const k of KEYS) {
      const on = S.pressed.has(k.id), below = k.id in low, x = px(below ? low[k.id] : main[k.id]), y = below ? lowY : cy;
      const hint = S.hint.has(k.id);
      const cls = `key${hint ? ' hint' : ''}`;
      const label = `${cap(k.hand)} ${k.finger}${k.cap ? `, ${k.cap.replace('♯', ' sharp').replace('♭', ' flat')} key` : ''}${hint ? ', needed for this note' : ''}`;
      s += `<g class="${cls}" data-key="${k.id}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${label}">`;
      const fill = on ? 'url(#cupdown)' : 'url(#cup)', edge = on ? '#8f6d00' : '#7b8394';
      if (below) {
        const w = wide ? Math.min(27, W * .0265) : 24, h = 17;
        s += `<path d="M${x} ${y - h}V${cy + half}" stroke="#c9ced8" stroke-width="4" ${k.id === 'T' ? 'stroke-dasharray="4 4"' : ''}/>
          <rect x="${x - Math.max(w, 24) - 1}" y="${y - 25}" width="${Math.max(w, 24) * 2 + 2}" height="50" fill="transparent"/>
          <rect class="ring" x="${x - w - 5}" y="${y - h - 5}" width="${w * 2 + 10}" height="${h * 2 + 10}" rx="18"/>
          <g class="cup"><rect x="${x - w}" y="${y - h}" width="${w * 2}" height="${h * 2}" rx="13" fill="${fill}" stroke="${edge}"/></g>
          ${k.cap ? `<text class="cap" x="${x}" y="${y + 5}">${k.cap}</text>` : on ? `<circle cx="${x}" cy="${y}" r="5" fill="#2a0a16"/>` : ''}`;
      } else {
        s += `<circle cx="${x}" cy="${y}" r="${Math.max(r + 5, 24)}" fill="transparent"/>
          <circle class="ring" cx="${x}" cy="${y}" r="${f1(r + 6)}"/>
          <g class="cup"><circle cx="${x}" cy="${y}" r="${f1(r)}" fill="${fill}" stroke="${edge}"/><circle cx="${x}" cy="${y}" r="${f1(r * .62)}" fill="none" stroke="${edge}" stroke-width=".9"/></g>
          ${on ? `<circle cx="${x}" cy="${y}" r="5" fill="#2a0a16"/>` : ''}`;
      }
      s += '</g>';
      if (!below) s += `<text x="${x}" y="${cy - r - 14}">${cap(k.finger)}</text>`;
    }
    s += `<text x="${px(low.T)}" y="${lowY + 36}">${wide ? 'Thumb (behind)' : 'Thumb'}</text><text x="${px(low['G#'])}" y="${lowY + 36}">Pinky</text><text x="${px(low['C#'])}" y="${lowY + 36}">Pinky</text>`;
    flute.innerHTML = s;
    if (focus) flute.querySelector(`[data-key="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
  }

  function describe(keys) {
    const side = hand => KEYS.filter(k => k.hand === hand && keys.has(k.id))
      .map(k => k.finger + (k.cap ? ` on ${k.cap}` : '')).join(', ');
    const l = side('left'), r = side('right');
    return [l && `Left: ${l}.`, r && `Right: ${r}.`].filter(Boolean).join(' ');
  }

  function drawStage() {
    drawFlute();
    const n = S.note && NOTE[S.note], options = notesFor(S.pressed);
    $('#staff').innerHTML = Score.single(S.note);
    const name = $('#note');
    name.classList.toggle('none', !n);
    if (n) {
      const place = { 4: 'low octave', 5: 'middle octave', 6: 'high octave' }[n.octave];
      name.replaceChildren(n.name, Object.assign(document.createElement('small'), { textContent: place }));
    } else name.textContent = S.pressed.size ? 'That isn’t a standard fingering' : 'No keys pressed';
    $('#fingers').textContent = S.pressed.size ? describe(S.pressed) : 'Tap keys on the flute to close them.';
    for (const [id, fast] of [['#air-slow', false], ['#air-fast', true]]) {
      const b = $(id);
      b.setAttribute('aria-pressed', S.fast === fast);
      b.disabled = options.length === 1 && S.fast !== fast; // this fingering has a single octave
    }
    $('#blow').disabled = !n;
  }

  function resolve() {
    const o = notesFor(S.pressed);
    S.note = o.length ? o[S.fast ? o.length - 1 : 0].id : null;
  }
  function showNote(id) {
    S.pressed = new Set(NOTE[id].keys);
    const o = notesFor(S.pressed);
    S.fast = o.length > 1 ? o.at(-1).id === id : NOTE[id].octave > 5;
    S.note = id;
    drawStage();
  }
  function clearFlute(fast = false) {
    S.pressed = new Set();
    S.note = null;
    S.fast = fast;
    drawStage();
  }

  function toggleKey(id) {
    stopTune();
    S.pressed.has(id) ? S.pressed.delete(id) : S.pressed.add(id);
    resolve();
    drawStage();
    if (inStep('finger')) checkFinger();
    else if (!inStep('tune') && S.note) { Sound.silence(); Sound.play(S.note, 0, .6); }
    markChart();
  }
  flute.addEventListener('click', e => {
    const k = e.target.closest('.key');
    if (k) toggleKey(k.dataset.key);
  });
  flute.addEventListener('keydown', e => {
    const k = e.target.closest('.key');
    if (k && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) toggleKey(k.dataset.key);
    }
  });

  function setAir(fast) {
    S.fast = fast;
    resolve();
    drawStage();
    if (inStep('finger')) checkFinger();
    markChart();
  }
  $('#air-slow').onclick = () => setAir(false);
  $('#air-fast').onclick = () => setAir(true);

  // Blowing sounds whatever the fingers are set to. During a tune it counts as playing the note.
  function blow() {
    if (!S.note) return false;
    stopTune();
    noteOn(S.note);
    if (inStep('tune')) judge(S.note);
  }
  hold($('#blow'), blow);

  const volume = $('#volume');
  volume.value = S.volume;
  Sound.setVolume(S.volume);
  volume.oninput = () => { S.volume = +volume.value; Sound.setVolume(S.volume); save(); };

  // ---- Lesson panel
  const FIGURES = {
    air: () => `<figure><svg viewBox="0 0 560 270" role="img" aria-label="Cross-section of the headjoint. The lower lip rests on the near side of the hole. Air crosses the hole and splits on the far edge.">
      <g fill="none" stroke-linecap="round">
        <path d="M335.500 111.100A78 78 0 1 1 254.500 111.100" stroke="#8b93a4" stroke-width="13"/>
        <path d="M335.500 111.100A78 78 0 1 1 254.500 111.100" stroke="#dfe3ea" stroke-width="6"/>
        <path d="M197 122Q222 92 256 108M334 108Q368 92 393 122" stroke="#8b93a4" stroke-width="13"/>
        <path d="M197 122Q222 92 256 108M334 108Q368 92 393 122" stroke="#dfe3ea" stroke-width="6"/>
      </g>
      <path d="M150 20Q205 22 232 48Q240 62 222 66Q190 70 150 62Z" fill="#c4496b"/>
      <path d="M150 74Q205 72 236 78Q272 88 268 100Q250 104 226 97Q196 100 178 122Q160 130 150 128Z" fill="#c4496b"/>
      <g fill="none" stroke="var(--strong)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M242 70Q290 80 328 102"/>
        <path d="M344 96Q372 74 408 70M398 62L409 70L399 79"/>
        <path d="M326 116Q318 150 290 168M291 155L289 169L303 168"/></g>
      <text x="16" y="48">Upper lip</text><text x="16" y="96">Lower lip covers</text><text x="16" y="115">a third of the hole</text>
      <text x="420" y="75">Some air goes over</text><text x="404" y="128">Far edge splits the air</text><text x="256" y="196">Some goes in</text>
    </svg></figure>`,
    values: () => `<div class="values">${[[4, 'Whole note', '4 beats'], [2, 'Half note', '2 beats'], [1, 'Quarter note', '1 beat'], [.5, 'Eighth note', 'Half a beat']]
      .map(([b, n, t]) => `<div>${Score.value(b)}<b>${n}</b>${t}</div>`).join('')}</div>`,
  };

  function drawProgress() {
    const list = $('.list');
    if (!list) return;
    list.innerHTML = LESSONS.map((l, i) => {
      const n = l.steps.filter((_, j) => isDone(l, j)).length;
      return `<li><button type="button" data-lesson="${i}" id="open-${l.id}"${i === S.lesson ? ' aria-current="true"' : ''}><b>${l.title}</b><span>${n === l.steps.length ? 'Done' : n ? `${n} of ${l.steps.length} steps done` : l.covers}</span></button></li>`;
    }).join('');
    $('.dots').innerHTML = lesson().steps.map((s, i) =>
      `<button type="button" data-step="${i}" class="${isDone(lesson(), i) ? 'done' : ''}" aria-label="Step ${i + 1}: ${s.title}${isDone(lesson(), i) ? ', done' : ''}"${i === S.step ? ' aria-current="step"' : ''}><i></i></button>`).join('');
  }

  function drawStep(focus) {
    const s = step(), last = S.step === lesson().steps.length - 1, next = LESSONS[S.lesson + 1];
    let body = `<div class="text">${s.text.map(t => `<p>${t}</p>`).join('')}</div>`;
    if (s.figure) body += FIGURES[s.figure]();
    if (s.hear) body += `<div class="row">${s.hear.map((h, i) => `<button type="button" id="hear-${i}">${h.label}</button>`).join('')}</div>`;
    if (s.note && s.type === 'read') body += `<p class="note">${s.note}</p>`;
    if (s.type === 'finger') body += `<p class="say" id="say" aria-live="polite"></p>
      <div class="row"><button type="button" id="show">Show me the keys</button><button type="button" id="hear-note">Hear ${NOTE[s.note].name}</button><button type="button" id="reset">Lift all fingers</button></div>`;
    if (s.type === 'breath') body += `<div class="pace"><strong id="phase" aria-live="polite">Ready when you are</strong><div class="track"><i id="fill"></i></div></div>
      <div class="controls"><button type="button" class="main" id="pace">Start</button>
      <div class="lens" role="group" aria-label="Seconds to blow">${[4, 6, 8, 12].map(n => `<button type="button" data-len="${n}" aria-pressed="${n === S.blowFor}">${n} seconds</button>`).join('')}</div>
      <label><input type="checkbox" id="guide"${S.guide ? ' checked' : ''}> Sound an A to match</label></div>`;
    if (s.type === 'tune') body += `<div class="controls"><button type="button" class="main" id="play">Play the tune</button>
      <label for="bpm">Tempo <input type="range" id="bpm" min="40" max="132" step="2" value="${S.bpm}"> <output id="bpm-out">${S.bpm} bpm</output></label>
      <label><input type="checkbox" id="guide"${S.guide ? ' checked' : ''}> Flute sound</label>
      <label><input type="checkbox" id="click"${S.click ? ' checked' : ''}> Click</label></div>
      <div id="sheet"></div>
      <p class="say" id="say" aria-live="polite"></p>
      <div class="pads" role="group" aria-label="Notes in this tune">${TUNES[s.tune].used.map((id, i) => `<button type="button" data-pad="${id}">${NOTE[id].name}${label(id) === NOTE[id].name ? '' : `<small class="octave">${cap(label(id).split(' ')[0])}</small>`}<small>Key ${i + 1}</small></button>`).join('')}</div>
      <p class="note">Practising on a real flute? Turn off the flute sound and play along with the click. To test your fingering here, set the keys on the flute above and hold the blow button for each note.</p>`;

    $('.step').innerHTML = `<div class="bar"><span>Step ${S.step + 1} of ${lesson().steps.length}</span><div class="dots"></div></div>
      <h2 tabindex="-1">${s.title}</h2>${body}
      <div class="foot">${S.step || S.lesson ? '<button type="button" id="back">Back</button>' : ''}${last && !next
        ? '<button type="button" class="main" id="next">Go to free play</button>'
        : `<button type="button" class="main" id="next">${last ? `Next lesson: ${next.title}` : 'Next step'}</button>`}</div>`;
    drawProgress();
    if (focus) $('.step h2').focus({ preventScroll: true });
  }

  function openStep(l, i, focus = true) {
    stopTune();
    stopPace();
    Sound.silence();
    S.lesson = l;
    S.step = i;
    $('#tab-lessons').href = `#${LESSONS[l].id}`; // each lesson keeps its own place in browser history
    S.hint = new Set();
    S.turn = { i: 0, missed: 0 };
    const s = step();
    if (s.type === 'tune') S.bpm = TUNES[s.tune].bpm;
    drawStep(focus);
    if (s.type === 'finger') {
      const o = notesFor(new Set(NOTE[s.note].keys));
      clearFlute(o.length > 1 && o.at(-1).id === s.note);
      checkFinger();
    } else if (s.type === 'tune') {
      showNote(TUNES[s.tune].notes[0].id);
      drawTune();
      say(startLine());
    } else clearFlute();
    if (l !== openStep.last) {
      const b = $('.list [aria-current]');
      b.parentElement.parentElement.scrollLeft = b.offsetLeft - 16;
      openStep.last = l;
    }
  }

  function advance() {
    if (step().type === 'read' || step().type === 'breath') markDone();
    if (S.step < lesson().steps.length - 1) openStep(S.lesson, S.step + 1);
    else location.hash = S.lesson < LESSONS.length - 1 ? LESSONS[S.lesson + 1].id : 'free-play';
    if (main.getBoundingClientRect().top < 0) scrollTo({ top: 0 });
  }
  function back() {
    if (S.step) return openStep(S.lesson, S.step - 1);
    location.hash = LESSONS[S.lesson - 1].id;
  }

  function say(text, good = false) {
    const p = $('#say');
    if (!p) return;
    p.textContent = text;
    p.classList.toggle('good', good);
  }

  // ---- Step type: finger. The learner closes the right keys on the flute.
  function checkFinger() {
    const target = NOTE[step().note], want = new Set(target.keys);
    const extra = KEYS.filter(k => S.pressed.has(k.id) && !want.has(k.id));
    const held = target.keys.filter(k => S.pressed.has(k)).length;
    if (S.note === target.id) {
      S.hint = new Set();
      drawFlute();
      Sound.silence();
      Sound.play(target.id, 0, 1.1);
      say(`That’s ${target.name}. Hold the blow button to hear it for longer.`, true);
      markDone();
    } else if (extra.length) {
      const k = extra[0];
      say(`Lift your ${k.hand} ${k.finger}${k.cap ? ` off the ${k.cap} key` : ''}.`);
    } else if (held === want.size) say(`Those are the right keys. Now switch to ${S.fast ? 'gentle' : 'fast'} air.`);
    else say(held ? `${held} of ${want.size} keys down. Keep going.` : 'Close the keys on the flute above.');
  }

  // ---- Step type: tune
  let run = null;
  // Names the octave only when the tune has two notes that would otherwise read the same.
  const label = id => {
    const n = NOTE[id], twin = TUNES[step().tune].used.some(u => u !== id && NOTE[u].pitch === n.pitch);
    return (twin ? `${{ 4: 'low', 5: 'middle', 6: 'high' }[n.octave]} ` : '') + n.name;
  };
  const startLine = () => `Press Play to listen, or play it yourself on the notes below. Start on ${label(TUNES[step().tune].notes[0].id)}.`;

  let sheetWidth = 0;
  function drawTune(now = run ? run.shown : S.turn.i) {
    const sheet = $('#sheet');
    if (!sheet) return;
    sheetWidth = sheet.clientWidth;
    sheet.innerHTML = Score.tune(TUNES[step().tune], sheetWidth, now);
  }

  function judge(id) {
    const t = TUNES[step().tune];
    if (S.turn.i >= t.notes.length) S.turn = { i: 0, missed: 0 };
    const want = t.notes[S.turn.i].id;
    if (id !== want) {
      S.turn.missed++;
      say(`That was ${label(id)}. Look for ${label(want)}.`);
      return;
    }
    S.turn.i++;
    drawTune();
    if (S.turn.i < t.notes.length) return say(`Next: ${label(t.notes[S.turn.i].id)}`);
    const m = S.turn.missed;
    say(m ? `You reached the end with ${m} wrong ${m === 1 ? 'note' : 'notes'}. Play the first note to go again.`
      : 'Every note right. Now try it in time with the click.', true);
    markDone();
  }

  function playTune() {
    stopTune();
    noteOff();
    Sound.silence();
    const ctx = Sound.wake(), notes = TUNES[step().tune].notes, queue = [], beat = () => 60 / S.bpm;
    const me = run = { shown: 0, timer: 0, frame: 0 };
    let i = 0, t = ctx.currentTime + .15, pos = 0, end = 0;
    S.turn = { i: 0, missed: 0 };
    if (S.click) for (let b = 0; b < 4; b++, t += beat()) {
      Sound.click(t, !b);
      queue.push({ at: t, count: b + 1 });
    }
    // Schedule a little ahead of the audio clock, so tempo and sound changes apply straight away.
    const schedule = () => {
      while (i < notes.length && t < ctx.currentTime + .2) {
        const n = notes[i], secs = n.beats * beat();
        if (S.guide) Sound.play(n.id, t, secs * .93);
        if (S.click) for (let b = Math.ceil(pos); b < pos + n.beats; b++) Sound.click(t + (b - pos) * beat(), b % 4 === 0);
        queue.push({ at: t, i });
        t += secs;
        pos += n.beats;
        if (++i === notes.length) end = t;
      }
    };
    const frame = () => {
      if (run !== me) return;
      let e;
      while (queue.length && queue[0].at <= ctx.currentTime) e = queue.shift();
      if (e?.count) say(`Count in: ${e.count}`);
      else if (e) {
        me.shown = e.i;
        showNote(notes[e.i].id);
        drawTune();
        say(`Playing ${label(notes[e.i].id)}`);
      }
      if (end && ctx.currentTime >= end) {
        stopTune();
        markDone();
        say('That’s the whole tune. Your turn: play it on the notes below.', true);
        return;
      }
      me.frame = requestAnimationFrame(frame);
    };
    schedule();
    me.timer = setInterval(schedule, 40);
    frame();
    $('#play').textContent = 'Stop';
    $('#say').setAttribute('aria-live', 'off'); // do not read out every note
  }
  function stopTune() {
    if (!run) return;
    clearInterval(run.timer);
    cancelAnimationFrame(run.frame);
    run = null;
    Sound.silence();
    if ($('#play')) {
      $('#play').textContent = 'Play the tune';
      $('#say').setAttribute('aria-live', 'polite');
      drawTune();
      say(startLine());
    }
  }

  function playPad(id) {
    stopTune();
    showNote(id);
    noteOn(id);
    judge(id);
  }

  // ---- Step type: breath. Breathe in for three seconds, blow, repeat until stopped.
  let pace = null;
  function startPace() {
    stopPace();
    Sound.wake();
    const me = pace = { frame: 0 };
    let blowing = false, from = performance.now(), secs = 3, shown = '';
    const frame = now => {
      if (pace !== me) return;
      let gone = Math.max(0, (now - from) / 1000);
      if (gone >= secs) {
        if (blowing) markDone();
        blowing = !blowing;
        secs = blowing ? S.blowFor : 3;
        from = now;
        gone = 0;
        if (blowing) showNote('A4'); else clearFlute();
        if (blowing && S.guide) Sound.play('A4', 0, secs - .1);
      }
      $('#fill').style.width = `${(blowing ? 1 - gone / secs : gone / secs) * 100}%`;
      const text = `${blowing ? 'Blow' : 'Breathe in'} ${Math.ceil(secs - gone)}`;
      if (text !== shown) $('#phase').textContent = shown = text;
      me.frame = requestAnimationFrame(frame);
    };
    me.frame = requestAnimationFrame(frame);
    $('#pace').textContent = 'Stop';
  }
  function stopPace() {
    if (!pace) return;
    cancelAnimationFrame(pace.frame);
    pace = null;
    Sound.silence();
    if ($('#pace')) {
      $('#pace').textContent = 'Start';
      $('#phase').textContent = 'Ready when you are';
      $('#fill').style.width = 0;
      clearFlute();
    }
  }

  // ---- Free play
  const PIANO = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12 };
  const fromKey = key => {
    const midi = 12 * (S.octave + 1) + PIANO[key];
    return NOTES.find(n => n.midi === midi);
  };

  function mini(n) {
    const on = k => (n.keys.includes(k) ? ' class="down"' : '');
    const dot = (k, x, y, r = 4.6) => `<circle${on(k)} cx="${x}" cy="${y}" r="${r}"/>`;
    return `<svg width="46" height="98" viewBox="0 0 46 98" aria-hidden="true">${dot('T', 9, 8)}${dot('1', 23, 8)}${dot('2', 23, 20)}${dot('3', 23, 32)}${dot('G#', 37, 36, 3.6)}
      <path d="M14 43h18" />${dot('4', 23, 54)}${dot('5', 23, 66)}${dot('6', 23, 78)}${dot('Eb', 37, 74, 3.6)}${dot('C#', 37, 83, 3.6)}${dot('C', 37, 92, 3.6)}</svg>`;
  }

  function drawFree() {
    const rows = [[4, 'Low octave'], [5, 'Middle octave'], [6, 'High octave']];
    main.innerHTML = `<section class="free"><h2>Fingering chart</h2>
      <div class="text"><p>Pick a note to hear it and see its fingering on the flute. Filled dots are closed keys: the thumb is the dot at the upper left, and the small dots on the right are the pinky keys.</p>
      <p class="typing">On a computer keyboard, play with <kbd>A</kbd> to <kbd>K</kbd>, with sharps and flats on the row above. <kbd>Z</kbd> and <kbd>X</kbd> move down and up an octave.</p></div>
      ${rows.map(([o, name]) => `<h3>${name}</h3><div class="chart">${NOTES.filter(n => n.octave === o).map(n =>
        `<button type="button" data-note="${n.id}" aria-label="${n.spoken}, ${name.toLowerCase()}"><b>${n.name}</b>${mini(n)}<kbd></kbd></button>`).join('')}</div>`).join('')}</section>`;
    for (const b of main.querySelectorAll('[data-note]')) {
      hold(b, () => { showNote(b.dataset.note); noteOn(b.dataset.note); markChart(); }, { scrolls: true });
    }
    markKeys();
    markChart();
  }
  function markKeys() {
    main.querySelectorAll('kbd').forEach(k => { if (k.parentElement.dataset.note) k.textContent = ''; });
    for (const key in PIANO) {
      const n = fromKey(key), k = n && main.querySelector(`[data-note="${CSS.escape(n.id)}"] kbd`);
      if (k) k.textContent = key.toUpperCase();
    }
  }
  function markChart() {
    main.querySelectorAll('[data-note]').forEach(b => b.classList.toggle('on', b.dataset.note === S.note));
  }

  // ---- Events in the panel
  main.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const s = step();
    if (b.dataset.lesson) {
      const id = LESSONS[b.dataset.lesson].id;
      if (location.hash === `#${id}`) openStep(+b.dataset.lesson, 0); else location.hash = id;
    } else if (b.dataset.step) openStep(S.lesson, +b.dataset.step);
    else if (b.dataset.len) {
      S.blowFor = +b.dataset.len;
      main.querySelectorAll('[data-len]').forEach(x => x.setAttribute('aria-pressed', x === b));
    } else if (b.id === 'next') advance();
    else if (b.id === 'back') back();
    else if (b.id === 'play') run ? stopTune() : playTune();
    else if (b.id === 'pace') pace ? stopPace() : startPace();
    else if (b.id === 'show') { S.hint = new Set(NOTE[s.note].keys); drawFlute(); }
    else if (b.id === 'reset') { clearFlute(S.fast); checkFinger(); }
    else if (b.id === 'hear-note') { Sound.silence(); Sound.play(s.note, 0, 1.4); }
    else if (b.id.startsWith('hear-')) {
      Sound.silence();
      let t = Sound.wake().currentTime + .05;
      for (const [id, secs] of s.hear[b.id.slice(5)].seq) { Sound.play(id, t, secs * .93); t += secs; }
    }
  });
  main.addEventListener('input', e => {
    if (e.target.id === 'bpm') { S.bpm = +e.target.value; $('#bpm-out').textContent = `${S.bpm} bpm`; }
    if (e.target.id === 'guide') S.guide = e.target.checked;
    if (e.target.id === 'click') S.click = e.target.checked;
  });
  // Pads are redrawn with each step, so bind them as they appear.
  const padWatch = new MutationObserver(() => main.querySelectorAll('[data-pad]:not([data-bound])').forEach(b => {
    b.dataset.bound = '';
    hold(b, () => playPad(b.dataset.pad));
  }));
  padWatch.observe(main, { childList: true, subtree: true });

  // ---- Computer keyboard: hold a key to hold the note
  let keyDown = null;
  document.addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input')) {
      if (e.key === ' ' && keyDown === ' ') e.preventDefault();
      return;
    }
    const key = e.key.toLowerCase();
    if (key === ' ') {
      if (e.target.closest('button, a, .key')) return;
      e.preventDefault();
      if (blow() !== false) keyDown = key;
    } else if (S.view === 'free' && key in PIANO) {
      const n = fromKey(key);
      if (!n) return;
      showNote(n.id);
      noteOn(n.id);
      markChart();
      keyDown = key;
    } else if (S.view === 'free' && (key === 'z' || key === 'x')) {
      S.octave = Math.min(6, Math.max(4, S.octave + (key === 'x' ? 1 : -1)));
      markKeys();
    } else if (inStep('tune') && TUNES[step().tune].used[key - 1]) {
      playPad(TUNES[step().tune].used[key - 1]);
      keyDown = key;
    }
  });
  document.addEventListener('keyup', e => {
    if (e.key.toLowerCase() === keyDown) { keyDown = null; noteOff(); }
  });
  const hush = () => { keyDown = null; noteOff(); stopTune(); stopPace(); };
  addEventListener('blur', () => { keyDown = null; noteOff(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });

  // ---- Views follow the address: #free-play, or a lesson's id
  function route() {
    const id = location.hash.slice(1), l = LESSONS.findIndex(x => x.id === id);
    hush();
    S.view = id === 'free-play' ? 'free' : 'lesson';
    for (const [tab, view] of [['#tab-lessons', 'lesson'], ['#tab-free', 'free']]) {
      if (S.view === view) $(tab).setAttribute('aria-current', 'page'); else $(tab).removeAttribute('aria-current');
    }
    if (S.view === 'free') {
      S.hint = new Set();
      drawFree();
      showNote(S.note || 'B4');
      markChart();
    } else {
      if (!$('.lessons')) {
        main.innerHTML = '<div class="lessons"><ol class="list" aria-label="Lessons"></ol><section class="step"></section></div>';
        openStep.last = null;
      }
      // An unknown address keeps the lesson in hand; a lesson resumes at its first unfinished step.
      const at = l < 0 ? S.lesson : l, first = LESSONS[at].steps.findIndex((_, i) => !isDone(LESSONS[at], i));
      openStep(at, first < 0 ? 0 : first, route.ready);
    }
    route.ready = true;
  }
  addEventListener('hashchange', route);

  // Redraw to the pixel when the layout changes width
  let lastWidth = 0;
  const resize = new ResizeObserver(() => {
    if (flute.clientWidth !== lastWidth) { lastWidth = flute.clientWidth; drawFlute(); }
    if ($('#sheet') && $('#sheet').clientWidth !== sheetWidth) drawTune();
  });
  resize.observe(flute);
  resize.observe(main);

  // With no lesson in the address, start at the first lesson that still has steps to do.
  const open = LESSONS.findIndex(l => l.steps.some((_, i) => !isDone(l, i)));
  S.lesson = Math.max(0, open);
  route();
}
