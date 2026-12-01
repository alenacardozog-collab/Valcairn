'use strict';
/* El Libro de Héroes en el atril de la Biblioteca (29/11, nota 10 de notas_para_corregir (9).json: "este sería el libro de
   héroes, y lo podemos usar [con] los otros personajes una vez hayamos completado su misión secundaria, si no saldrán
   bloqueados").
   - El libro grande del atril (a la izquierda, junto a la baranda) es el Libro de Héroes: T · Abrir el Libro de Héroes. Se abre
     el libro de siempre (el de elegir héroe) para cambiar quién sigue la historia (uno por vez; la historia sigue igual).
   - Cada héroe se suma cuando terminaste una de sus misiones (ck_heroes_npc.js): Lancent con «El escudo de Lancent», Horos
     con «Ruda para Horos», Aby con «La medalla del abuelo». Urso, cuando ya está libre; Gork, cuando el juego lo libera.
     Los que faltan se ven con un candado y dicen qué misión falta; no se pueden elegir. El que estás usando, siempre.
   - El Maestre Eloy ya no ofrece el libro al terminar de hablar (ck_notas_arreglos_10.js v3): te dice que está en el atril.
   Va después de ck_notas_arreglos_13.js. Borrar su línea de index.html deja el libro sólo con Eloy, como antes. (Nuevo: v1.) */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof STORY_NPCS === 'undefined') return;
  const P = MainGameScene.prototype;
  const ZB = 'ed_biblioteca.main', ID = 'libro_heroes';
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const NOMBRES = { soldier: 'Lancent', wizard: 'Horos', swordsman: 'Aby', bear: 'Urso', orc: 'Gork' };

  // ------------------------------------------------------------------ quién se puede elegir
  const misiones = h => {
    const H = window.CK_HEROES_NPC; return H && H.MISIONES ? H.MISIONES.filter(m => m.h === h) : [];
  };
  const libre = (S, h) => {
    if (!h || !S || !S.story) return false;
    if (h === S.playerHero) return true;
    if (h === 'bear') { try { return !!(window.CK_OSO && CK_OSO.libre && CK_OSO.libre()); } catch (e) { return false; } }
    if (h === 'orc') { try { return !!(S.heroUnlocked && S.heroUnlocked()); } catch (e) { return false; } }
    const sq = (S.story.flags && S.story.flags.sq) || {};
    return misiones(h).some(m => sq[m.id] && sq[m.id].e === 'hecha');
  };
  const queFalta = (S, h) => {
    if (h === 'bear') return 'Todavía no está libre';
    if (h === 'orc') return 'Todavía no se unió';
    const m = misiones(h)[0];
    return m ? 'Completá «' + m.titulo + '»' : 'Todavía no se unió';
  };

  // ------------------------------------------------------------------ el atril
  STORY_NPCS.push({
    id: ID, zone: ZB, x: 132, y: 196, r: 30, name: 'El Libro de Héroes', face: null,
    lines: () => ['Un libro enorme sobre el atril. En la tapa, en letras de oro: «Los héroes de Valcairn».']
  });
  const ot0 = P.onTalked;
  P.onTalked = function (id) {
    if (id === ID) {
      const S = this;
      S.time.delayedCall(200, () => { try { abrir(S); } catch (e) { console.warn('[libro de héroes]', e); } });
      return;
    }
    return ot0 ? ot0.apply(this, arguments) : undefined;
  };
  const abrir = S => {
    const N = window.CK_NOTAS_10;
    if (!N || !N.abrirLibro || S._gameMode !== 'campaign') return;
    son('book_open', 0.7);
    N.abrirLibro(S);
    S._ckLH = true;
    setTimeout(() => decorar(S), 60);
  };
  // el cartel: "T · Abrir el Libro de Héroes"
  const us0 = P.updateStory;
  P.updateStory = function () {
    const r = us0.apply(this, arguments);
    try {
      const pr = document.getElementById('ck-prompt');
      if (pr && /^T · Hablar con El Libro de Héroes/.test(pr.textContent)) pr.textContent = 'T · Abrir el Libro de Héroes';
    } catch (e) {}
    return r;
  };

  // ------------------------------------------------------------------ el libro: candados
  const CSS = document.createElement('style');
  CSS.textContent = `
.ck-lh-bloq { position: relative; cursor: not-allowed !important; }
.ck-lh-bloq .hero-card-frame-wrapper, .ck-lh-bloq .hero-card-info { filter: grayscale(1) brightness(.45); }
.ck-lh-cand { position: absolute; left: 50%; top: 38%; transform: translate(-50%, -50%); z-index: 5; pointer-events: none;
  background: rgba(20, 12, 6, .88); border: 2px solid #b48a4a; color: #fde68a; padding: 8px 12px; text-align: center;
  font: 700 14px/1.25 'Cinzel', 'MedievalSharp', serif; letter-spacing: .5px; box-shadow: 0 3px 0 rgba(0,0,0,.5); white-space: nowrap; }
.ck-lh-cand b { display: block; font-size: 22px; margin-bottom: 2px; }
.ck-lh-sacude { animation: ckLhSacude .32s; }
@keyframes ckLhSacude { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }`;
  document.head.appendChild(CSS);
  const tarjetas = () => [].slice.call(document.querySelectorAll('#hero-selection-modal .hero-select-card'));
  const heroeDe = c => c.dataset.hero || (c.id === 'hero-card-locked' ? 'orc' : '');
  const decorar = S => {
    tarjetas().forEach(c => {
      const h = heroeDe(c);
      const vieja = c.querySelector('.ck-lh-cand'); if (vieja) vieja.remove();
      c.classList.remove('ck-lh-bloq');
      if (!S._ckLH || !h || libre(S, h)) return;
      c.classList.add('ck-lh-bloq');
      const d = document.createElement('div'); d.className = 'ck-lh-cand';
      d.innerHTML = '<b>🔒</b>' + NOMBRES[h] + '<br>' + queFalta(S, h).replace(/[<>&]/g, '');
      c.appendChild(d);
    });
    const sub = document.getElementById('hero-modal-subtitle');
    if (S._ckLH && sub) sub.textContent = 'Elegí quién sigue la historia · los demás se suman al completar su misión';
  };
  const limpiar = () => tarjetas().forEach(c => { c.classList.remove('ck-lh-bloq'); const v = c.querySelector('.ck-lh-cand'); if (v) v.remove(); });
  const sel0 = P.selectHeroInModal;
  if (sel0) P.selectHeroInModal = function (hero) {
    if (this._ckLH && hero && !libre(this, hero)) {
      const c = document.getElementById('hero-card-' + hero) || (hero === 'orc' ? document.getElementById('hero-card-locked') : null);
      if (c) { c.classList.remove('ck-lh-sacude'); void c.offsetWidth; c.classList.add('ck-lh-sacude'); }
      son('door_locked', 0.5) || son('ui_bloqueo', 0.5);
      const sub = document.getElementById('hero-modal-subtitle');
      if (sub) sub.textContent = NOMBRES[hero] + ' todavía no se suma: ' + queFalta(this, hero).toLowerCase();
      return;
    }
    return sel0.apply(this, arguments);
  };
  const cerrar = S => { if (S._ckLH) { S._ckLH = false; limpiar(); } };
  ['closeHeroSelectionModal', 'finishHeroSelection'].forEach(k => {
    const f0 = P[k];
    if (f0) P[k] = function () { const r = f0.apply(this, arguments); try { cerrar(this); } catch (e) {} return r; };
  });
  // al abrir el libro en otro modo (practicar, empezar), sin candados de la biblioteca
  const ab0 = P.openHeroSelectionModal;
  if (ab0) P.openHeroSelectionModal = function (mode) {
    if (mode !== 'eloy') { this._ckLH = false; limpiar(); }
    return ab0.apply(this, arguments);
  };

  window.CK_LIBRO_HEROES = { libre, queFalta, abrir, ID };
})();
