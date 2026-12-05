'use strict';
/* Las monedas con su color (04/12, pedido del dueño: "en las monedas hacelas del color que son, de bronce, de plata y de oro,
   y colocá abajo cuántas tenemos de cada una en 3 recuadros, porque salen todas doradas").
   - ABAJO A LA DERECHA (la barra del héroe): en vez de un recuadro con una moneda dorada y el total en bronce (12345), tres
     recuadros: oro, plata y bronce, cada uno con su moneda y cuántas hay (1 · 23 · 45). El que cambia da un saltito.
   - LAS QUE CAEN AL PISO (ck_notas_arreglos_11.js): de bronce si valen menos de una de plata (100), de plata si valen menos de
     una de oro (10.000), de oro si no. Antes eran todas doradas.
   - EL AVISO DE LO QUE AGARRÁS (#ck-recoge, ck_textos.js): "+1 plata 20 bronce" con sus monedas, y la moneda del recuadro del
     color de la más grande.
   - Los textos "+N monedas" que todavía salten en el mapa, del color de la moneda más grande.
   La partida sigue guardando todo en bronce (story.coins); 100 de bronce = 1 de plata, 100 de plata = 1 de oro (ck_monedas.js).
   Borrar su línea de index.html lo deja como antes. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const partir = n => { n = Math.max(0, Math.floor(n || 0)); return { oro: Math.floor(n / 10000), plata: Math.floor((n % 10000) / 100), bronce: n % 100 }; };
  const tipo = n => (n >= 10000 ? 'oro' : n >= 100 ? 'plata' : 'bronce');
  // borde, cuerpo, brillo, sombra
  const PAL = { bronce: ['#4a2410', '#b86a32', '#f0a868', '#7e4420'], plata: ['#353c46', '#b9c4cf', '#ffffff', '#76828f'], oro: ['#7a4a12', '#f2b33d', '#ffe28a', '#c9861f'] };
  const HEX = { bronce: 0xf0a868, plata: 0xe6ecf2, oro: 0xfcd34d };
  const LETRA = { bronce: '#f2b27a', plata: '#e8eef5', oro: '#ffe08a' };
  const ESCENA = () => window.activeGameScene || (window.game && game.scene && game.scene.scenes.find(s => s.startCampaign));

  // ------------------------------------------------------------------ las del piso
  const tex = (S, t) => {
    const k = 'ckm_' + t; if (S.textures.exists(k)) return k;
    const [b, c, l, s] = PAL[t], cv = document.createElement('canvas'); cv.width = cv.height = 7; const g = cv.getContext('2d');
    g.fillStyle = b; g.fillRect(1, 0, 5, 7); g.fillRect(0, 1, 7, 5);
    g.fillStyle = c; g.fillRect(1, 1, 5, 5); g.fillStyle = l; g.fillRect(2, 1, 2, 2); g.fillStyle = s; g.fillRect(4, 4, 2, 2);
    S.textures.addCanvas(k, cv); return k;
  };
  const pintarPiso = S => {
    const L = S._ck11Piso; if (!L || !L.length) return;
    L.forEach(it => { if (it._ckmc || it.tipo !== 'monedas' || !it.sp || !it.sp.active) return; it._ckmc = true; try { it.sp.setTexture(tex(S, tipo(it.valor || 0))); } catch (e) {} });
  };

  // ------------------------------------------------------------------ los "+N monedas" que saltan
  const flot0 = P.createFloatingText;
  P.createFloatingText = function (x, y, txt) {
    try { if (typeof txt === 'string') { const m = /^\+(\d+) monedas$/.exec(txt); if (m) arguments[3] = HEX[tipo(+m[1])]; } } catch (e) {}
    return flot0.apply(this, arguments);
  };

  // ------------------------------------------------------------------ estilos
  // la moneda de píxeles (el juego no redondea nada: todo es de píxel), la misma que cae al piso
  const URL = {};
  const moneda = t => {
    if (!URL[t]) {
      const [b, c, l, s] = PAL[t], cv = document.createElement('canvas'); cv.width = cv.height = 7; const g = cv.getContext('2d');
      g.fillStyle = b; g.fillRect(1, 0, 5, 7); g.fillRect(0, 1, 7, 5);
      g.fillStyle = c; g.fillRect(1, 1, 5, 5); g.fillStyle = l; g.fillRect(2, 1, 2, 2); g.fillStyle = s; g.fillRect(4, 4, 2, 2);
      URL[t] = cv.toDataURL();
    }
    return `url(${URL[t]}) center / 100% 100% no-repeat`;
  };
  const armarCss = () => `
#ckh .ckS-mon.ckm3-on { background: none !important; border: 0 !important; box-shadow: none !important; padding: 0 !important; gap: 4px !important; }
#ckh .ckS-mon.ckm3-on > i, #ckh .ckS-mon.ckm3-on > span { display: none !important; }
.ckm3 { display: flex; gap: 4px; align-items: stretch; }
.ckm3 .c { display: flex; align-items: center; gap: 5px; min-width: 40px; padding: 1px 8px 2px 6px; background: rgba(16,11,12,.88); border: 2px solid #0b0607;
  box-shadow: inset 0 0 0 1px #7a5a2c; font-weight: 700; font-size: 17px; line-height: 1.25; text-shadow: 0 2px 0 #000; box-sizing: border-box; }
#ckh .ckS-mon .ckm3 .c i { display: block !important; flex: 0 0 auto; width: 14px !important; height: 14px !important; border: 0 !important; image-rendering: pixelated; }
#ckh .ckS-mon .ckm3 .c.oro i { background: ${moneda('oro')} !important; } .ckm3 .c.oro b { color: ${LETRA.oro}; }
#ckh .ckS-mon .ckm3 .c.plata i { background: ${moneda('plata')} !important; } .ckm3 .c.plata b { color: ${LETRA.plata}; }
#ckh .ckS-mon .ckm3 .c.bronce i { background: ${moneda('bronce')} !important; } .ckm3 .c.bronce b { color: ${LETRA.bronce}; }
.ckm3 .c b { font-weight: 700; }
.ckm3 .c.cero { opacity: .5; }
.ckm3 .c.sube { animation: ckm3Sube .35s ease-out; }
@keyframes ckm3Sube { 0% { transform: translateY(0) scale(1); } 40% { transform: translateY(-4px) scale(1.12); } 100% { transform: none; } }
#ck-recoge .it .ic.moneda.ckm-b::after, #ck-recoge .it .ic.moneda.ckm-p::after, #ck-recoge .it .ic.moneda.ckm-o::after { border: 0 !important; inset: 5px !important; image-rendering: pixelated; }
#ck-recoge .it .ic.moneda.ckm-b::after { background: ${moneda('bronce')} !important; }
#ck-recoge .it .ic.moneda.ckm-p::after { background: ${moneda('plata')} !important; }
#ck-recoge .it .ic.moneda.ckm-o::after { background: ${moneda('oro')} !important; }
#ck-recoge .it span .ckmr { display: inline-flex; align-items: center; gap: 3px; margin-right: 6px; }
#ck-recoge .it span .ckmr i { display: inline-block; width: .75em; height: .75em; border: 0 !important; image-rendering: pixelated; }
#ck-recoge .it span .ckmr.o i { background: ${moneda('oro')} !important; } #ck-recoge .it span .ckmr.o { color: ${LETRA.oro}; }
#ck-recoge .it span .ckmr.p i { background: ${moneda('plata')} !important; } #ck-recoge .it span .ckmr.p { color: ${LETRA.plata}; }
#ck-recoge .it span .ckmr.b i { background: ${moneda('bronce')} !important; } #ck-recoge .it span .ckmr.b { color: ${LETRA.bronce}; }
`;
  const estilo = () => { if (document.getElementById('ckm3-css')) return; const s = document.createElement('style'); s.id = 'ckm3-css'; s.textContent = armarCss(); document.head.appendChild(s); };

  // ------------------------------------------------------------------ los tres recuadros
  const ORDEN = ['oro', 'plata', 'bronce'];
  let ult = null;
  const recuadros = () => {
    const mon = document.querySelector('#ckh .ckS-mon'); if (!mon) return;
    const S = ESCENA(), s = S && S._gameMode === 'campaign' && S.story; if (!s) return;
    estilo();
    let c = mon.querySelector('.ckm3');
    if (!c) {
      c = document.createElement('div'); c.className = 'ckm3';
      c.innerHTML = ORDEN.map(t => `<div class="c ${t}" title="${t}"><i></i><b>0</b></div>`).join('');
      mon.appendChild(c); mon.classList.add('ckm3-on'); ult = null;
    }
    const p = partir(s.coins);
    ORDEN.forEach(t => {
      const el = c.querySelector('.c.' + t), b = el.querySelector('b');
      if (b.textContent !== String(p[t])) {
        b.textContent = p[t];
        if (ult && ult[t] !== p[t]) { el.classList.remove('sube'); void el.offsetWidth; el.classList.add('sube'); }
      }
      el.classList.toggle('cero', !p[t]);
    });
    ult = p;
  };

  // ------------------------------------------------------------------ el aviso de lo que se agarra
  const RE = /^\+(\d+) monedas$/;
  const rehacerAviso = it => {
    const ic = it.querySelector('.ic.moneda'), sp = it.querySelector(':scope > span'); if (!ic || !sp) return;
    const m = RE.exec((sp.textContent || '').trim()); if (!m) return;
    const n = +m[1], p = partir(n), t = tipo(n);
    ic.classList.remove('ckm-b', 'ckm-p', 'ckm-o'); ic.classList.add(t === 'oro' ? 'ckm-o' : t === 'plata' ? 'ckm-p' : 'ckm-b');
    const out = [];
    if (p.oro) out.push(`<span class="ckmr o"><i></i>${p.oro}</span>`);
    if (p.plata) out.push(`<span class="ckmr p"><i></i>${p.plata}</span>`);
    if (p.bronce || !out.length) out.push(`<span class="ckmr b"><i></i>${p.bronce}</span>`);
    sp.innerHTML = '+' + out.join('');
    it.style.setProperty('--ckr-c', LETRA[t]);
  };
  let obs = null;
  const mirarAvisos = () => {
    const caja = document.getElementById('ck-recoge'); if (!caja || caja._ckm3) return;
    caja._ckm3 = true; estilo();
    obs = new MutationObserver(() => caja.querySelectorAll('.it').forEach(rehacerAviso));
    obs.observe(caja, { childList: true, subtree: true, characterData: true });
    caja.querySelectorAll('.it').forEach(rehacerAviso);
  };

  setInterval(() => { try { recuadros(); mirarAvisos(); } catch (e) {} }, 200);
  const up0 = P.update;
  P.update = function () {
    const r = up0.apply(this, arguments);
    try { if (this._ck11Piso && this._ck11Piso.length) pintarPiso(this); } catch (e) {}
    return r;
  };

  window.CK_MONEDAS_COLOR = { partir, tipo, tex, recuadros, PAL };
})();
