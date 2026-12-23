'use strict';

/* ==================== Utilidades ==================== */
const KEY = 'aniversario.progreso.v1';
const ABC_ES = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const paras = (s) => String(s || '').split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
const cssUrl = (u) => `url('${encodeURI(String(u)).replace(/'/g, '%27')}')`;
const buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); };

// Mayúsculas sin tildes, conservando la Ñ.
const upper = (s) => String(s || '').toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'Ñ');
const norm = (s) => upper(s).toLowerCase().replace(/[^a-z0-9ñ]+/g, ' ').trim();

// Acepta la respuesta exacta o, si no es "exacta", que contenga la palabra clave.
function matches(input, answers, exact) {
  const n = norm(input);
  if (!n) return false;
  return [].concat(answers || []).some((r) => {
    const x = norm(r);
    return n === x || (!exact && x.length >= 4 && ` ${n} `.includes(` ${x} `));
  });
}

function shuffled(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function shuffledIndices(n) {
  if (n < 2) return [0];
  let a;
  do { a = shuffled(Array.from({ length: n }, (_, i) => i)); } while (a.every((v, i) => v === i));
  return a;
}

function shake(el) {
  if (!el) return;
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const p = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}

function loadImage(src) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('No encuentro la imagen «' + src + '»'));
    img.src = src;
  });
}

/* ==================== Contenido y progreso ==================== */
const C = window.CONTENIDO;
const P = C && Array.isArray(C.pruebas) ? C.pruebas.filter((p) => p && p.activa !== false) : [];
const PENALTY = C && Number(C.penalizacionPista) >= 0 ? Number(C.penalizacionPista) : 120;

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s === 'object') return Object.assign(fresh(), s);
  } catch (e) { /* ignorar */ }
  return fresh();
}
function fresh() { return { entered: false, started: 0, idx: 0, penalty: 0, hints: {}, finished: 0, scratched: false }; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ignorar */ } }

let st = load();

// Modo prueba para el creador: abrir la web con #test (permite saltar pruebas y reiniciar).
if (location.hash === '#test') sessionStorage.setItem('aniv.test', '1');
const TEST = sessionStorage.getItem('aniv.test') === '1';
if (location.hash === '#reiniciar') {
  history.replaceState(null, '', location.pathname + location.search);
  if (confirm('¿Borrar el progreso y empezar desde el principio?')) { localStorage.removeItem(KEY); st = fresh(); }
}

const elapsed = () => (st.started ? ((st.finished || Date.now()) - st.started) / 1000 + st.penalty : 0);
const totalHints = () => Object.values(st.hints).reduce((a, n) => a + n, 0);

/* ==================== Pantallas ==================== */
function render() {
  const app = $('#app');
  window.scrollTo(0, 0);
  if (!C) return renderError('No se ha podido leer contenido.js. Revisa que no falte ninguna coma, comilla o llave en lo que has editado.');
  if (!P.length) return renderError('No hay pruebas activas en contenido.js.');
  if (C.entrada && !st.entered) return renderEntrada(app);
  if (!st.started) return renderIntro(app);
  if (st.idx >= P.length) return renderFinal(app);
  renderPrueba(app, st.idx);
}

function renderError(msg) {
  $('#app').innerHTML = `<div class="card error"><h2>⚠️ Algo no cuadra</h2><pre>${esc(msg)}</pre></div>`;
}

function renderEntrada(app) {
  const e = C.entrada;
  app.innerHTML = `<div class="cover pop">
      <div class="big-emoji">💌</div>
      <h1>${esc(C.para)}</h1>
      <div class="card">
        <p>${esc(e.pregunta)}</p>
        <form id="f">
          <input type="text" name="a" autocomplete="off" autocapitalize="off" placeholder="Tu respuesta…" required>
          <button class="btn primary block" type="submit">Entrar 🔓</button>
        </form>
        <div class="msg" id="msg"></div>
      </div>
    </div>`;
  let fails = 0;
  $('#f').onsubmit = (ev) => {
    ev.preventDefault();
    const v = ev.target.a.value;
    if (matches(v, e.respuestas)) {
      st.entered = true;
      save();
      buzz(30);
      render();
    } else {
      fails++;
      const m = $('#msg');
      m.className = 'msg bad';
      m.textContent = fails >= 2 && e.pista ? `Pista: ${e.pista}` : 'Mmm… no. Prueba otra vez 😏';
      shake($('.card', app));
      buzz([60, 40, 60]);
    }
  };
}

function renderIntro(app) {
  app.innerHTML = `<div class="cover pop">
      <div class="big-emoji">💘</div>
      <h1>${esc(C.intro && C.intro.titulo || C.titulo)}</h1>
      <div class="card">${paras(C.intro && C.intro.texto)}</div>
      <div class="card sub">
        <p>🧩 <b>${P.length} pruebas</b> · ⏱️ el cronómetro empieza al pulsar el botón.</p>
        <p>💡 Si te atascas puedes pedir pistas, pero cada una suma <b>${fmtTime(PENALTY)}</b> al tiempo.</p>
        <p>💾 Si cierras la página, seguirás donde lo dejaste.</p>
      </div>
      <button class="btn primary block" id="go">¡Empezar! 🚀</button>
    </div>`;
  $('#go').onclick = () => {
    st.started = Date.now();
    save();
    render();
  };
}

let timerInt = 0;
function startTimer() {
  clearInterval(timerInt);
  const tick = () => { const t = $('#timer'); if (t) t.textContent = '⏱ ' + fmtTime(elapsed()); };
  tick();
  timerInt = setInterval(tick, 1000);
}

const TYPE_LABEL = {
  test: 'Test', pixelada: 'Foto misteriosa', ahorcado: 'Palabra oculta', ordenar: 'Línea del tiempo',
  cifrado: 'Mensaje cifrado', buscar: 'Búsqueda', texto: 'Pregunta', puzzle: 'Puzzle', candado: 'Candado', cancion: 'Canción',
};

function renderPrueba(app, i) {
  const p = P[i];
  const mount = TYPES[p.tipo];
  app.innerHTML = `
    <header class="game-top">
      <span class="step">Prueba ${i + 1}/${P.length}</span>
      <span class="dots">${P.map((_, j) => `<i class="${j < i ? 'done' : j === i ? 'now' : ''}"></i>`).join('')}</span>
      <span class="timer" id="timer"></span>
    </header>
    <section class="card pop">
      <div class="kicker">${esc(TYPE_LABEL[p.tipo] || p.tipo)}</div>
      <h2>${esc(p.titulo || '')}</h2>
      ${paras(p.historia)}
    </section>
    <section class="card" id="play"></section>
    <section class="hints" id="hints"></section>
    ${TEST ? `<div class="test-tools"><span class="sub">🛠 Modo prueba</span>
        <button class="btn small" id="skip">⏭ Saltar prueba</button>
        <button class="btn small" id="restart">🔄 Reiniciar todo</button></div>` : ''}`;
  startTimer();
  renderHints(i);
  if (!mount) {
    $('#play').innerHTML = `<p class="msg bad">Tipo de prueba desconocido: «${esc(p.tipo)}». Revisa contenido.js.</p>`;
  } else {
    try { mount($('#play'), p, () => solved(i)); }
    catch (e) { $('#play').innerHTML = `<p class="msg bad">Error en esta prueba: ${esc(e.message)}. Revisa contenido.js.</p>`; }
  }
  if (TEST) {
    $('#skip').onclick = () => solved(i);
    $('#restart').onclick = () => {
      if (!confirm('¿Reiniciar todo el progreso?')) return;
      localStorage.removeItem(KEY);
      st = fresh();
      render();
    };
  }
}

function renderHints(i) {
  const p = P[i];
  const list = Array.isArray(p.pistas) ? p.pistas : [];
  const n = Math.min(st.hints[i] || 0, list.length);
  const el = $('#hints');
  el.innerHTML = list.slice(0, n).map((h, j) => `<div class="hint pop"><b>💡 Pista ${j + 1}:</b> ${esc(h)}</div>`).join('')
    + (n < list.length ? `<button class="btn ghost block" id="hintBtn">💡 Pedir pista${list.length > 1 ? ` (${n + 1}/${list.length})` : ''} · +${fmtTime(PENALTY)}</button>` : '');
  const b = $('#hintBtn');
  if (b) b.onclick = () => {
    if (!confirm(`¿Seguro? Se sumarán ${fmtTime(PENALTY)} a tu tiempo. ⏱️`)) return;
    st.hints[i] = n + 1;
    st.penalty += PENALTY;
    save();
    renderHints(i);
    const t = $('#timer');
    if (t) { t.textContent = '⏱ ' + fmtTime(elapsed()); shake(t); }
  };
}

let solving = false;
function solved(i) {
  if (solving || st.idx !== i) return;
  solving = true;
  const p = P[i];
  st.idx = i + 1;
  if (st.idx >= P.length) st.finished = Date.now();
  save();
  buzz([40, 60, 40]);
  const last = st.idx >= P.length;
  $('#modalCard').innerHTML = `
    <div class="big-emoji">${last ? '🏆' : '🎉'}</div>
    <h2>${last ? '¡Última prueba superada!' : '¡Prueba superada!'}</h2>
    ${p.exito ? paras(p.exito) : ''}
    <button class="btn primary block" id="next">${last ? 'Ver mi sorpresa 🎁' : 'Siguiente prueba →'}</button>`;
  $('#modal').classList.add('open');
  confetti(last ? 160 : 70);
  $('#next').onclick = () => {
    $('#modal').classList.remove('open');
    solving = false;
    render();
  };
}

/* ==================== Respuesta genérica (opciones o texto) ==================== */
function answerHTML(p, placeholder) {
  if (Array.isArray(p.opciones)) {
    return `<div class="opts">${p.opciones.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div><div class="msg" id="amsg"></div>`;
  }
  return `<form id="af"><input type="text" name="a" autocomplete="off" autocapitalize="characters" placeholder="${esc(placeholder || 'Tu respuesta…')}" required>
    <button class="btn primary block" type="submit">Comprobar</button></form><div class="msg" id="amsg"></div>`;
}

function bindAnswer(el, p, onRight, onWrong) {
  const msg = $('#amsg', el);
  let locked = false;
  const wrong = (target) => {
    shake(target);
    buzz([60, 40, 60]);
    msg.className = 'msg bad';
    msg.textContent = 'Nop… ¡inténtalo otra vez!';
    if (onWrong) onWrong();
  };
  if (Array.isArray(p.opciones)) {
    $$('.opt', el).forEach((b) => {
      b.onclick = () => {
        if (locked) return;
        if (Number(b.dataset.i) === Number(p.correcta)) {
          locked = true;
          b.classList.add('right');
          msg.className = 'msg ok';
          msg.textContent = '¡Correcto!';
          onRight();
        } else {
          b.classList.add('wrong');
          b.disabled = true;
          wrong(b);
        }
      };
    });
  } else {
    $('#af', el).onsubmit = (ev) => {
      ev.preventDefault();
      if (locked) return;
      const answers = p.respuestas || (p.codigo != null ? [p.codigo] : []);
      if (matches(ev.target.a.value, answers, !!p.exacta)) {
        locked = true;
        msg.className = 'msg ok';
        msg.textContent = '¡Correcto!';
        onRight();
      } else {
        wrong(ev.target.a);
      }
    };
  }
}

/* ==================== Tipos de prueba ==================== */
const TYPES = {
  test(el, p, done) {
    const qs = p.preguntas || [];
    let q = 0;
    const draw = () => {
      const x = qs[q];
      el.innerHTML = `<div class="sub">Pregunta ${q + 1} de ${qs.length}</div><h3>${esc(x.pregunta)}</h3>${answerHTML(x)}`;
      bindAnswer(el, x, () => setTimeout(() => { q++; if (q >= qs.length) done(); else draw(); }, 650));
    };
    if (!qs.length) { done(); return; }
    draw();
  },

  texto(el, p, done) {
    el.innerHTML = `${p.pregunta ? `<h3>${esc(p.pregunta)}</h3>` : ''}${answerHTML(p)}`;
    bindAnswer(el, p, () => setTimeout(done, 600));
  },

  buscar(el, p, done) {
    el.innerHTML = `<div class="center big-emoji">🔎</div>${p.pregunta ? `<h3 class="center">${esc(p.pregunta)}</h3>` : ''}${answerHTML(p, 'Escribe el código')}`;
    bindAnswer(el, p, () => setTimeout(done, 600));
  },

  pixelada(el, p, done) {
    const levels = [44, 30, 21, 14, 9, 6, 4];
    let lv = 0, img = null;
    el.innerHTML = `<canvas class="pix" width="600" height="400"></canvas><h3>${esc(p.pregunta || '¿Dónde estábamos?')}</h3>${answerHTML(p)}`;
    const cv = $('canvas', el);
    const ctx = cv.getContext('2d');
    const draw = (full) => {
      if (!img) return;
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (full) { ctx.imageSmoothingEnabled = true; ctx.drawImage(img, 0, 0, cv.width, cv.height); return; }
      const b = levels[Math.min(lv, levels.length - 1)];
      const w = Math.max(1, Math.ceil(cv.width / b)), h = Math.max(1, Math.ceil(cv.height / b));
      const t = document.createElement('canvas');
      t.width = w; t.height = h;
      t.getContext('2d').drawImage(img, 0, 0, w, h);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(t, 0, 0, w, h, 0, 0, cv.width, cv.height);
    };
    loadImage(p.imagen).then((im) => {
      img = im;
      const W = im.naturalWidth || 600, H = im.naturalHeight || 400;
      cv.width = 600;
      cv.height = Math.round(600 * H / W);
      draw();
    }).catch((e) => { cv.replaceWith(Object.assign(document.createElement('p'), { className: 'msg bad', textContent: e.message })); });
    bindAnswer(el, p, () => { draw(true); setTimeout(done, 1400); }, () => { lv++; draw(); });
  },

  ahorcado(el, p, done) {
    const word = upper(p.palabra);
    const lives = Number(p.vidas) || 6;
    const letters = new Set(word.split('').filter((c) => ABC_ES.includes(c)));
    let used = new Set(), fails = 0, over = false;
    const draw = () => {
      el.innerHTML = `${p.categoria ? `<div class="sub center">Pista: ${esc(p.categoria)}</div>` : ''}
        <div class="hearts">${'❤️'.repeat(Math.max(0, lives - fails))}${'🤍'.repeat(Math.min(lives, fails))}</div>
        <div class="word">${word.split('').map((c) => (c === ' ' ? '<span class="gap"></span>'
          : `<span>${!ABC_ES.includes(c) || used.has(c) ? esc(c) : ''}</span>`)).join('')}</div>
        <div class="keys">${ABC_ES.split('').map((l) => `<button class="key ${used.has(l) ? (letters.has(l) ? 'hit' : 'miss') : ''}" data-l="${l}" ${used.has(l) || over ? 'disabled' : ''}>${l}</button>`).join('')}</div>
        <div class="msg" id="hmsg"></div>`;
      $$('.key', el).forEach((b) => { b.onclick = () => guess(b.dataset.l); });
    };
    const guess = (l) => {
      if (over || used.has(l)) return;
      used.add(l);
      if (!letters.has(l)) { fails++; buzz(50); }
      const won = Array.from(letters).every((c) => used.has(c));
      if (won || fails >= lives) over = true;
      draw();
      if (won) {
        const m = $('#hmsg'); m.className = 'msg ok'; m.textContent = '¡La tienes!';
        setTimeout(done, 900);
      } else if (fails >= lives) {
        const m = $('#hmsg'); m.className = 'msg bad'; m.textContent = '💔 ¡Sin corazones! Venga, otra vez…';
        buzz([80, 50, 80]);
        setTimeout(() => { used = new Set(); fails = 0; over = false; draw(); }, 1800);
      }
    };
    draw();
  },

  ordenar(el, p, done) {
    const items = p.elementos || [];
    let order = shuffledIndices(items.length);
    let marks = null;
    const draw = () => {
      el.innerHTML = `<div class="ord">${order.map((idx, pos) => `<div class="ord-row ${marks ? (marks[pos] ? 'ok' : 'no') : ''}">
            <span class="num">${pos + 1}</span><span class="txt">${esc(items[idx])}</span>
            <button class="mv" data-pos="${pos}" data-d="-1" ${pos === 0 ? 'disabled' : ''} aria-label="Subir">▲</button>
            <button class="mv" data-pos="${pos}" data-d="1" ${pos === order.length - 1 ? 'disabled' : ''} aria-label="Bajar">▼</button>
          </div>`).join('')}</div>
        <button class="btn primary block" id="chk">Comprobar</button>
        <div class="msg" id="omsg"></div>`;
      $$('.mv', el).forEach((b) => {
        b.onclick = () => {
          const a = Number(b.dataset.pos), c = a + Number(b.dataset.d);
          [order[a], order[c]] = [order[c], order[a]];
          marks = null;
          draw();
        };
      });
      $('#chk', el).onclick = () => {
        marks = order.map((idx, pos) => idx === pos);
        const ok = marks.filter(Boolean).length;
        draw();
        const m = $('#omsg', el);
        if (ok === items.length) {
          m.className = 'msg ok'; m.textContent = '¡Perfecto!';
          setTimeout(done, 900);
        } else {
          m.className = 'msg bad'; m.textContent = `${ok} de ${items.length} en su sitio. ¡Sigue!`;
          buzz([60, 40, 60]);
        }
      };
    };
    draw();
  },

  cifrado(el, p, done) {
    const abc = upper(p.alfabeto || ABC_ES);
    const n = abc.length;
    const shift = (text, k) => text.split('').map((c) => {
      const i = abc.indexOf(c);
      return i < 0 ? c : abc[(((i + k) % n) + n) % n];
    }).join('');
    const secret = shift(upper(p.mensaje), Number(p.llave) || 0);
    let k = 0;
    el.innerHTML = `<div class="sub">Mensaje interceptado:</div>
      <div class="cipher">${esc(secret)}</div>
      <div class="dial"><button id="dm" aria-label="Menos">−</button><b id="dk">0</b><button id="dp" aria-label="Más">+</button></div>
      <div class="abc" id="abc"></div>
      <div class="sub">Lo que se lee con esta llave:</div>
      <div class="cipher dec" id="dec"></div>
      <h3>Escribe la palabra clave del mensaje</h3>
      ${answerHTML(p, 'Palabra clave')}`;
    const upd = () => {
      $('#dk', el).textContent = k;
      $('#dec', el).textContent = shift(secret, -k);
      $('#abc', el).innerHTML = `<div>${abc.split('').map((c) => `<span>${c}</span>`).join('')}</div>`
        + `<div>${abc.split('').map((c) => `<span>${esc(shift(c, -k))}</span>`).join('')}</div>`;
    };
    $('#dm', el).onclick = () => { k = (k - 1 + n) % n; upd(); };
    $('#dp', el).onclick = () => { k = (k + 1) % n; upd(); };
    upd();
    bindAnswer(el, p, () => setTimeout(done, 700));
  },

  puzzle(el, p, done) {
    const size = Math.min(6, Math.max(2, Number(p.tamano) || 3));
    const N = size * size;
    let tiles = shuffledIndices(N), sel = -1, finished = false;
    el.innerHTML = `<div class="puzzle" id="pz" style="grid-template-columns:repeat(${size},1fr)"></div>
      <button class="btn ghost block" id="peekBtn">👀 Ver la foto original</button>
      <div id="peekBox"></div>`;
    const pz = $('#pz', el);
    const pos = (t) => {
      const c = t % size, r = Math.floor(t / size);
      return `${(c / (size - 1)) * 100}% ${(r / (size - 1)) * 100}%`;
    };
    const draw = () => {
      pz.innerHTML = tiles.map((t, i) => `<button class="tile ${i === sel ? 'sel' : ''}" data-i="${i}" aria-label="Pieza"
        style="background-image:${cssUrl(p.imagen)};background-size:${size * 100}% ${size * 100}%;background-position:${pos(t)}"></button>`).join('');
      $$('.tile', pz).forEach((b) => { b.onclick = () => tap(Number(b.dataset.i)); });
    };
    const tap = (i) => {
      if (finished) return;
      if (sel < 0) { sel = i; draw(); return; }
      if (sel !== i) [tiles[sel], tiles[i]] = [tiles[i], tiles[sel]];
      sel = -1;
      draw();
      if (tiles.every((t, j) => t === j)) {
        finished = true;
        pz.classList.add('solved');
        buzz([40, 60, 40]);
        setTimeout(done, 1100);
      }
    };
    loadImage(p.imagen).then((im) => {
      pz.style.aspectRatio = `${im.naturalWidth || 3} / ${im.naturalHeight || 2}`;
      draw();
    }).catch((e) => { pz.outerHTML = `<p class="msg bad">${esc(e.message)}</p>`; });
    $('#peekBtn', el).onclick = () => {
      const box = $('#peekBox', el);
      box.innerHTML = box.innerHTML ? '' : `<img class="peek" src="${esc(p.imagen)}" alt="">`;
    };
  },

  candado(el, p, done) {
    const code = String(p.codigo == null ? '' : p.codigo).trim();
    if (!/^\d+$/.test(code)) { TYPES.texto(el, Object.assign({}, p, { exacta: true }), done); return; }
    const vals = Array(code.length).fill(0);
    el.innerHTML = `${p.pregunta ? `<h3 class="center">${esc(p.pregunta)}</h3>` : ''}
      <div class="lock" id="lock">
        <div class="shackle"></div>
        <div class="lock-body"><div class="wheels">${vals.map((v, i) => `<div class="wheel">
            <button data-w="${i}" data-d="1" aria-label="Subir">▲</button><span id="w${i}">0</span><button data-w="${i}" data-d="-1" aria-label="Bajar">▼</button>
          </div>`).join('')}</div></div>
      </div>
      <button class="btn primary block" id="open">🔓 Abrir</button>
      <div class="msg" id="lmsg"></div>`;
    let opened = false;
    $$('[data-w]', el).forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.w);
        vals[i] = (vals[i] + Number(b.dataset.d) + 10) % 10;
        $('#w' + i, el).textContent = vals[i];
      };
    });
    $('#open', el).onclick = () => {
      if (opened) return;
      const m = $('#lmsg', el);
      if (vals.join('') === code) {
        opened = true;
        $('#lock', el).classList.add('opened');
        m.className = 'msg ok'; m.textContent = '*clic* 🔓';
        buzz([30, 40, 30, 40, 120]);
        setTimeout(done, 1200);
      } else {
        shake($('#lock', el));
        buzz([60, 40, 60]);
        m.className = 'msg bad'; m.textContent = 'No se abre… 🔒';
      }
    };
  },

  cancion(el, p, done) {
    const parts = String(p.fragmento || '').split('___');
    const gaps = [].concat(p.huecos || []);
    el.innerHTML = `${p.audio ? `<audio controls preload="none" src="${esc(p.audio)}"></audio>` : ''}
      <form id="sf"><div class="lyric">${parts.map((t, i) => esc(t).replace(/\n/g, '<br>')
        + (i < parts.length - 1 ? `<input type="text" data-g="${i}" autocomplete="off" aria-label="Hueco ${i + 1}">` : '')).join('')}</div>
      <button class="btn primary block" type="submit">Comprobar</button></form>
      <div class="msg" id="smsg"></div>`;
    let ok = false;
    $('#sf', el).onsubmit = (ev) => {
      ev.preventDefault();
      if (ok) return;
      const inputs = $$('input[data-g]', el);
      let all = true;
      inputs.forEach((inp) => {
        const good = matches(inp.value, gaps[Number(inp.dataset.g)], true);
        inp.className = good ? 'ok' : 'no';
        if (!good) all = false;
      });
      const m = $('#smsg', el);
      if (all) {
        ok = true;
        m.className = 'msg ok'; m.textContent = '🎶 ¡Exacto!';
        setTimeout(done, 900);
      } else {
        m.className = 'msg bad'; m.textContent = 'Algún hueco no está bien (en rojo).';
        buzz([60, 40, 60]);
      }
    };
  },
};

/* ==================== Final ==================== */
function renderFinal(app) {
  clearInterval(timerInt);
  const f = C.final || {};
  const plan = f.plan || {};
  const hints = totalHints();
  app.innerHTML = `<div class="pop">
      <div class="center big-emoji">🏆</div>
      <h1 class="center">${esc(f.titulo || '¡Lo has conseguido!')}</h1>
      <div class="stats">
        <div class="center"><b>${fmtTime(elapsed())}</b><span>tiempo total</span></div>
        <div class="center"><b>${hints}</b><span>${hints === 1 ? 'pista' : 'pistas'}</span></div>
        <div class="center"><b>${P.length}</b><span>pruebas</span></div>
      </div>
      ${f.foto ? `<img class="final-photo" src="${esc(f.foto)}" alt="">` : ''}
      ${f.carta ? `<div class="card letter">${esc(f.carta)}${C.de ? `<span class="sign">— ${esc(C.de)}</span>` : ''}</div>` : ''}
      <h2 class="center" style="margin-top:22px">🎁 Tu premio</h2>
      <div class="scratch" id="scratch">
        <div class="plan">
          <div class="big-emoji">${esc(plan.emoji || '🎁')}</div>
          <h2>${esc(plan.titulo || '')}</h2>
          <p>${esc(plan.detalle || '')}</p>
        </div>
        ${st.scratched ? '' : '<canvas id="scratchCv"></canvas>'}
      </div>
      ${st.scratched ? '' : '<p class="sub center" id="scratchHint">👆 Rasca con el dedo para descubrirlo</p>'}
      ${TEST ? '<div class="test-tools"><span class="sub">🛠 Modo prueba</span><button class="btn small" id="restart">🔄 Reiniciar todo</button></div>' : ''}
    </div>`;
  confetti(120);
  if (!st.scratched) setupScratch();
  if (TEST) {
    $('#restart').onclick = () => {
      if (!confirm('¿Reiniciar todo el progreso?')) return;
      localStorage.removeItem(KEY);
      st = fresh();
      render();
    };
  }
}

function setupScratch() {
  const cv = $('#scratchCv');
  const box = $('#scratch');
  const dpr = window.devicePixelRatio || 1;
  const r = box.getBoundingClientRect();
  cv.width = Math.round(r.width * dpr);
  cv.height = Math.round(r.height * dpr);
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, cv.width, cv.height);
  g.addColorStop(0, '#d4d4d8');
  g.addColorStop(0.5, '#a1a1aa');
  g.addColorStop(1, '#e4e4e7');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = '#52525b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${22 * dpr}px system-ui, sans-serif`;
  ctx.fillText('✨ Rasca aquí ✨', cv.width / 2, cv.height / 2);
  ctx.globalCompositeOperation = 'destination-out';

  let down = false, last = null, moves = 0, revealed = false;
  const point = (e) => {
    const b = cv.getBoundingClientRect();
    return { x: (e.clientX - b.left) * dpr, y: (e.clientY - b.top) * dpr };
  };
  const scratch = (pt) => {
    ctx.lineWidth = 46 * dpr;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo((last || pt).x, (last || pt).y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    last = pt;
    if (++moves % 12 === 0) check();
  };
  const check = () => {
    const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
    let clear = 0, total = 0;
    for (let i = 3; i < data.length; i += 4 * 40) { total++; if (data[i] === 0) clear++; }
    if (!revealed && clear / total > 0.5) {
      revealed = true;
      cv.classList.add('gone');
      const h = $('#scratchHint');
      if (h) h.remove();
      st.scratched = true;
      save();
      buzz([50, 80, 50, 80, 200]);
      confetti(220);
    }
  };
  cv.addEventListener('pointerdown', (e) => { down = true; last = null; cv.setPointerCapture(e.pointerId); scratch(point(e)); });
  cv.addEventListener('pointermove', (e) => { if (down) scratch(point(e)); });
  const up = () => { down = false; last = null; check(); };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
}

/* ==================== Confeti ==================== */
function confetti(count) {
  const cv = document.createElement('canvas');
  cv.className = 'confetti';
  document.body.appendChild(cv);
  const dpr = window.devicePixelRatio || 1;
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;
  const ctx = cv.getContext('2d');
  const colors = ['#f472b6', '#a78bfa', '#fbbf24', '#4ade80', '#60a5fa', '#f87171'];
  const parts = Array.from({ length: count }, () => ({
    x: Math.random() * cv.width,
    y: -Math.random() * cv.height * 0.5,
    w: (6 + Math.random() * 6) * dpr,
    h: (8 + Math.random() * 8) * dpr,
    vx: (Math.random() - 0.5) * 3 * dpr,
    vy: (2 + Math.random() * 4) * dpr,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    c: colors[Math.floor(Math.random() * colors.length)],
    heart: Math.random() < 0.25,
  }));
  const start = performance.now();
  const frame = (t) => {
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vy += 0.04 * dpr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      if (p.heart) { ctx.font = `${p.h * 1.6}px sans-serif`; ctx.fillText('❤', 0, 0); }
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (t - start < 4500) requestAnimationFrame(frame);
    else cv.remove();
  };
  requestAnimationFrame(frame);
}

/* ==================== Inicio ==================== */
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && $('#timer')) startTimer();
});
render();
