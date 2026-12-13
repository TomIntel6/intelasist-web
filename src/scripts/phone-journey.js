/* Recorrido en el teléfono. Todo el estado visual es una función pura del reloj `t` (ms):
   render() deja la escena exactamente como debe verse en ese instante, así que pausar,
   saltar de escena, repetir en bucle o congelar un cuadro es solo cambiar `t`.

   Las escenas son los <section class="pj-screen"> en el orden en que están en el HTML; cada una
   declara su duración (data-dur) y todos los tiempos de sus elementos (data-at, data-until,
   data-done-at, data-stars-at, data-type-at, data-press-at) son LOCALES a su escena.
   Para reordenar o quitar una escena basta mover o borrar su <section>. */
(() => {
  const TRACK = { draw: [500, 1300], move: [1500, 7000] };   // seguimiento: se dibuja la ruta / la grúa la recorre (ms locales)
  const TW = { lead: 100, type: 25, hold: 255, del: 11, gap: 60, lastType: 19, lastHold: 930 };   // apertura: ms por letra y pausas
  // Cámara del mapa: encuadra siempre a la unidad y al cliente. Lejos = plano abierto; al acercarse, cierra sobre las calles.
  const CAM = { focus: [140, 172],   // punto de la pantalla (viewBox 280x440) que queda libre sobre la tarjeta inferior
                fit: [176, 215],     // ancho y alto útiles donde deben caber unidad + cliente
                close: 1.25,         // zoom máximo al llegar
                dest: [7.3, -4.0] };  // el cliente (oficina de Intelasist, plus code XFVH+9G)
  const STAR = 'M12 2.500l2.9 6 6.6.900-4.8 4.6 1.2 6.500L12 17.4 6.1 20.500l1.2-6.500L2.5 9.400l6.6-.900z';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('[data-pj]').forEach((root) => {
    const $ = (s) => Array.from(root.querySelectorAll(s));
    const q = (s) => root.querySelector(s);
    const screens = $('.pj-screen'), tabs = $('[data-pj-tab]');
    const TXT = JSON.parse(root.dataset.pjText), ETA_MIN = TXT.eta;   // textos que cambia el script; vienen de site.ts

    // --- apertura: línea de tiempo de cada frase (escribe → pausa → borra) ---
    const tw = q('[data-pj-tw]'), twScreen = tw.closest('.pj-screen');
    const phrases = JSON.parse(tw.dataset.phrases).map(([text, clock]) => ({ text, clock }));
    let c = TW.lead;
    phrases.forEach((ph, i) => {
      const fin = i === phrases.length - 1, n = ph.text.length;
      ph.t0 = c; ph.t1 = ph.t0 + n * (fin ? TW.lastType : TW.type); ph.t2 = ph.t1 + (fin ? TW.lastHold : TW.hold);
      ph.t3 = fin ? ph.t2 : ph.t2 + n * TW.del; c = ph.t3 + (fin ? 0 : TW.gap);
    });
    if (!twScreen.dataset.dur) twScreen.dataset.dur = c;

    // --- escenas, en el orden del HTML ---
    let acc = 0;
    const scenes = screens.map((el) => { const s = { el, start: acc, dur: +el.dataset.dur, tab: el.dataset.tab, clock: el.dataset.clock ? JSON.parse(el.dataset.clock) : null }; acc += s.dur; return s; });
    const TOTAL = acc;
    const off = (el) => scenes.find((s) => s.el.contains(el)).start;
    const span = tabs.map((b, i) => { const ss = scenes.filter((s) => s.tab === String(i)), z = ss[ss.length - 1]; return { start: ss[0].start, end: z.start + z.dur }; });
    const poster = scenes.find((s) => s.el.hasAttribute('data-poster')) || scenes[0];   // cuadro fijo para "reducir movimiento"

    const timed = $('[data-at]').map((el) => ({ el, at: +el.dataset.at + off(el), until: el.dataset.until ? +el.dataset.until + off(el) : Infinity }));
    const done  = $('[data-done-at]').map((el) => ({ el, at: +el.dataset.doneAt + off(el) }));
    const press = $('[data-press-at]').map((el) => ({ el, at: +el.dataset.pressAt + off(el) }));
    const typed = $('[data-type-at]').map((el) => ({ el, at: +el.dataset.typeAt + off(el), dur: +el.dataset.typeDur, text: el.dataset.text }));
    const stars = [];
    $('[data-stars-at]').forEach((box) => {
      for (let i = 0; i < 5; i++) {
        box.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 24 24"><path d="${STAR}"/></svg>`);
        stars.push({ el: box.lastElementChild, at: +box.dataset.starsAt + off(box) + i * 110 });
      }
    });
    const route = q('[data-pj-route]'), unit = q('[data-pj-unit]'), cam = q('[data-pj-cam]'), doneLine = q('[data-pj-done]');
    const pins = $('[data-pj-pin]').map((el) => ({ el, xy: el.dataset.pjPin }));
    const eta = q('[data-pj-eta]'), pill = q('[data-pj-eta-pill]'), headline = q('[data-pj-headline]'), status = q('[data-pj-status]'), clock = q('[data-pj-clock]');
    const trackStart = off(route), twStart = off(tw);
    const DRAW = TRACK.draw.map((v) => v + trackStart), MOVE = TRACK.move.map((v) => v + trackStart);
    const routeLen = route.getTotalLength();
    const ease = (x) => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    const clamp01 = (x) => Math.max(0, Math.min(1, x));
    const set = (el, cls, on) => { if (el.classList.contains(cls) !== on) el.classList.toggle(cls, on); };
    const text = (el, v) => { if (el.textContent !== v) el.textContent = v; };
    const addMin = (hm, n) => { let [h, m] = hm.split(':').map(Number); m += n; h += Math.floor(m / 60); m %= 60; return ((h - 1) % 12 + 1) + ':' + String(m).padStart(2, '0'); };
    const data = (el, k, v) => { if (el.dataset[k] !== String(v)) el.dataset[k] = v; };

    const toggle = q('[data-pj-toggle]'), toggleLabel = q('[data-pj-toggle-label]');
    let t = 0, last = null, playing = false, visible = false, hold = false, userPlay = false, rafId = 0;

    function render() {
      let idx = scenes.findIndex((s) => t < s.start + s.dur); if (idx < 0) idx = scenes.length - 1;
      const sc = scenes[idx];
      data(root, 'status', sc.el.dataset.status || 'light');   // color de la barra de estado según el fondo
      screens.forEach((s, i) => { set(s, 'is-active', i === idx); set(s, 'is-prev', i < idx); });
      tabs.forEach((b, i) => {
        const on = sc.tab === String(i);
        b.style.setProperty('--p', on ? clamp01((t - span[i].start) / (span[i].end - span[i].start)).toFixed(3) : 0);
        if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      timed.forEach((o) => set(o.el, 'on', t >= o.at && t < o.until));
      done.forEach((o) => set(o.el, 'done', t >= o.at));
      press.forEach((o) => set(o.el, 'on', t >= o.at));
      stars.forEach((o) => set(o.el, 'on', t >= o.at));
      typed.forEach((o) => text(o.el, o.text.slice(0, Math.round(o.text.length * clamp01((t - o.at) / o.dur)))));

      // apertura: qué frase toca y cuántas letras lleva
      const lt = t - twStart;
      let k = phrases.findIndex((ph) => lt < ph.t3 + TW.gap); if (k < 0) k = phrases.length - 1;
      const ph = phrases[k], n = ph.text.length;
      const shown = lt < ph.t0 ? 0 : lt < ph.t1 ? Math.ceil((lt - ph.t0) / (ph.t1 - ph.t0) * n) : lt < ph.t2 || ph.t3 === ph.t2 ? n : Math.max(0, n - Math.ceil((lt - ph.t2) / (ph.t3 - ph.t2) * n));
      text(tw, ph.text.slice(0, shown));
      data(twScreen, 'phrase', k);

      // seguimiento: ruta, grúa, cámara y tiempo de llegada
      route.style.strokeDashoffset = 1 - clamp01((t - DRAW[0]) / (DRAW[1] - DRAW[0]));
      const p = ease(clamp01((t - MOVE[0]) / (MOVE[1] - MOVE[0])));
      const at = routeLen * p, pt = route.getPointAtLength(at);
      const p0 = route.getPointAtLength(Math.max(0, at - 4)), p1 = route.getPointAtLength(Math.min(routeLen, at + 4));
      const heading = Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180 / Math.PI + 90;   // la grúa apunta hacia donde va
      doneLine.style.strokeDashoffset = 1 - (t >= MOVE[0] ? at / routeLen : 0);     // tramo ya recorrido, en gris
      const dx = Math.abs(CAM.dest[0] - pt.x), dy = Math.abs(CAM.dest[1] - pt.y);
      // mínimo suave entre "que quepa a lo ancho", "que quepa a lo alto" y el zoom máximo: sin tirones al cambiar de calle
      const s = Math.pow(Math.pow(CAM.fit[0] / dx, -4) + Math.pow(CAM.fit[1] / dy, -4) + Math.pow(CAM.close, -4), -0.25);
      const cx = (pt.x + CAM.dest[0]) / 2, cy = (pt.y + CAM.dest[1]) / 2;   // centro: punto medio grúa–cliente
      const inv = (1 / s).toFixed(3);
      cam.setAttribute('transform', `translate(${CAM.focus[0]} ${CAM.focus[1]}) scale(${s.toFixed(4)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})`);
      unit.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) scale(${inv}) rotate(${heading.toFixed(1)})`);
      pins.forEach((o) => o.el.setAttribute('transform', `translate(${o.xy}) scale(${inv})`));   // pin del cliente y rótulos de calles
      route.style.strokeWidth = doneLine.style.strokeWidth = (5 / s).toFixed(2);                 // la ruta no engorda con el zoom
      const arrived = t >= MOVE[1];
      const mins = Math.max(1, Math.ceil(ETA_MIN * (1 - p))) + ' min';
      text(eta, arrived ? '' : mins);
      text(pill, arrived ? TXT.arrivedShort : mins);
      text(headline, arrived ? TXT.arrivedHeadline : TXT.headline);
      text(status, TXT.unit + ' · ' + (arrived ? TXT.onSite : TXT.onTheWay));

      // reloj de la barra de estado: avanza con lo que pasa en el video
      let now = ph.clock;                                                       // apertura: la hora de cada saludo
      if (sc.clock) now = sc.clock.reduce((v, [from, hm]) => t - sc.start >= from ? hm : v, sc.clock[0][1]);   // escenas con data-clock
      if (sc.el.contains(route)) now = addMin(now, ETA_MIN - (arrived ? 0 : Math.ceil(ETA_MIN * (1 - p))));   // seguimiento: corre con los minutos de llegada
      text(clock, now);
    }

    function seek(ms, noSlide) {
      if (noSlide) { root.classList.add('is-wrapping'); }
      t = ((ms % TOTAL) + TOTAL) % TOTAL; render();
      if (noSlide) { void root.offsetWidth; requestAnimationFrame(() => root.classList.remove('is-wrapping')); }
    }
    function frame(now) {
      if (!playing) return;
      const dt = last == null ? 0 : Math.min(now - last, 100);   // tope: pestaña en segundo plano
      last = now;
      if (t + dt >= TOTAL) seek(t + dt, true); else { t += dt; render(); }
      rafId = requestAnimationFrame(frame);
    }
    function sync() {
      const wants = !hold && (!reduce.matches || userPlay);   // con "reducir movimiento" solo corre si la persona pulsa Reproducir
      const should = visible && wants;
      if (should && !playing) { playing = true; last = null; cancelAnimationFrame(rafId); rafId = requestAnimationFrame(frame); }   // un solo bucle rAF
      if (!should) playing = false;
      root.classList.toggle('is-paused', !wants);               // detiene también las animaciones CSS continuas
      toggle.dataset.paused = String(!wants);                  // solo conmuta el icono; el nombre accesible es la etiqueta Pausar/Reproducir
      text(toggleLabel, wants ? TXT.pause : TXT.play);
    }

    tabs.forEach((b, i) => b.addEventListener('click', () => {
      // con movimiento reducido se muestra el estado final de cada paso, sin animar
      const to = reduce.matches && !userPlay ? span[i].end - 150 : span[i].start;
      const cur = scenes.findIndex((s) => t < s.start + s.dur), nxt = scenes.findIndex((s) => to < s.start + s.dur);
      seek(to, Math.abs(nxt - cur) > 1);   // saltos de más de una escena: sin deslizar, para no barrer las pantallas intermedias
      sync();
    }));
    toggle.addEventListener('click', () => {
      const wants = !hold && (!reduce.matches || userPlay);
      hold = wants; userPlay = !wants;
      sync();
    });
    new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; sync(); }, { threshold: .25 }).observe(root);   // la última entrada manda: el navegador puede agrupar varios cruces en una sola llamada
    reduce.addEventListener('change', sync);

    root.classList.add('is-ready');
    seek(reduce.matches ? poster.start + poster.dur - 150 : 0, true);
    sync();
    root.pj = { seek, pause() { hold = true; sync(); }, play() { hold = false; sync(); }, TOTAL, scenes: scenes.map((s) => ({ name: s.el.className.replace('pj-screen ', '').split(' ')[0], start: s.start, dur: s.dur })) };
  });
})();
