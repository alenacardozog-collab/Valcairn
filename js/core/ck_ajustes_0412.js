'use strict';
/* Ajustes del 04/12 a la tarde (pedidos del dueño).
   - LA LETRA DOBLE ("viste lo de elegir y Enter confirmar: también al darle Campaña, Partida nueva, la tipografía de lo que
     se ve está como puesta dos veces, da un efecto visual raro"): la línea de abajo del menú principal ("↑ ↓ elegir · ENTER
     confirmar" y la versión) seguía viéndose, oscurecida y con su sombra corrida, detrás de las ventanas que se abren encima
     (las partidas guardadas, el Libro de Héroes, la intro): parecía la letra repetida. Ahora sólo se ve cuando el menú es lo
     de más arriba, y con la sombra de 1 px (antes 2).
   - LOS PUNTOS DE HABILIDAD ("el juego nos avisará cuando tengamos puntos de habilidad para subir, y la primera vez que
     podamos subir alguna habilidad, que nos explique qué se hace con la tecla H"):
       · mientras haya puntos sin usar, arriba de la barra del héroe brilla "✦ N puntos de habilidad · H" (con el mando, R3);
       · al ganar uno, además del aviso de siempre, el cartelito salta;
       · la primera vez que hay un punto para usar (ya presentado ante el Rey, fuera del entrenamiento de Bruno y sin nadie al
         lado con quien hablar, así la T no se pisa) se explica en un diálogo qué es el árbol, cómo se abre con H y cómo se
         pone lo aprendido en las ranuras.
   - TODAS LAS TECLAS EN OPCIONES ("en las opciones del juego colocá una sección que explique qué hace cada tecla del juego
     que podemos usar"): al final de OPCIONES Y TECLAS, "✦ QUÉ HACE CADA TECLA ✦": el teclado (con las teclas cambiadas por
     el jugador) y el mando.
   - URSO CON TU NIVEL ("cuando rescatamos a Urso y lo añadimos al grupo, tendrá el nivel que nosotros tengamos en ese
     momento, no empieza de cero"): el nivel es de la partida, no de cada héroe (ya era así); al pasar a un héroe nuevo el
     cartel lo dice ("Urso llega con tu nivel (Niv. 8): tiene 8 puntos para su árbol, H") y el árbol queda con todos esos
     puntos para gastar.
   Borrar su línea de index.html deja todo como antes. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const ESCENA = () => window.activeGameScene || (window.game && game.scene && game.scene.scenes.find(s => s.startCampaign));
  const nota = t => { try { window.CK_SIN_CARTELES_API && CK_SIN_CARTELES_API.nota(t); } catch (e) {} };
  const HB = () => window.CK_HABILIDADES || null;
  const mando = () => document.body.classList.contains('ck-mando');
  const NOMBRES = { soldier: 'Lancent', wizard: 'Horos', swordsman: 'Aby', bear: 'Urso', orc: 'Gork' };
  const PRUEBAS = /[?&]pruebas=1/.test(location.search);
  const host = () => document.fullscreenElement || document.getElementById('game-wrapper') || document.body;

  const css = `
#start-menu-overlay .sm-bottom, body.ck-ui2 #start-menu-overlay .sm-bottom { text-shadow: 0 1px 0 #000 !important; transition: opacity .25s; }
#start-menu-overlay .sm-bottom.ck-tapada { opacity: 0 !important; visibility: hidden !important; }
#ck-pts { position: absolute; left: 50%; bottom: 172px; z-index: 9050; transform: translateX(-50%); display: none; align-items: center; gap: 8px;
  padding: 3px 12px 4px 10px; background: rgba(16,11,12,.9); border: 2px solid #0b0607; box-shadow: inset 0 0 0 1px #b08a3c, 0 0 12px rgba(253,224,138,.35);
  color: #fde68a; font: 700 15px var(--ck2-f, 'CK Grenze'), Grenze, Georgia, serif; letter-spacing: .3px; text-shadow: 0 1px 0 #000; pointer-events: none; white-space: nowrap;
  animation: ckPtsLate 1.6s ease-in-out infinite alternate; }
#ck-pts.on { display: flex; }
#ck-pts .es { color: #ffd25a; }
#ck-pts b { display: inline-block; min-width: 18px; padding: 0 5px; text-align: center; color: #2e1606; background: #e9d7aa; box-shadow: 0 2px 0 #7a5a2a; font-size: 13px; }
#ck-pts.salta { animation: ckPtsSalta .5s ease-out, ckPtsLate 1.6s ease-in-out .5s infinite alternate; }
@keyframes ckPtsLate { from { box-shadow: inset 0 0 0 1px #b08a3c, 0 0 6px rgba(253,224,138,.2); } to { box-shadow: inset 0 0 0 1px #f0c860, 0 0 16px rgba(253,224,138,.55); } }
@keyframes ckPtsSalta { 0% { transform: translateX(-50%) scale(1); } 35% { transform: translateX(-50%) translateY(-8px) scale(1.15); } 100% { transform: translateX(-50%) scale(1); } }
body.ck-cine #ck-pts, body.ck-escena #ck-pts, body.ckr-on #ck-pts { display: none !important; }
body.ck-movil #ck-pts { bottom: auto; top: 118px; transform: translateX(-50%) scale(.85); }
#options-modal .ck-teclas { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 18px; margin: 4px 0 12px; padding: 8px 12px; }
#options-modal .ck-teclas .t { display: flex; align-items: center; gap: 8px; min-width: 0; font-size: 14px; line-height: 1.25; }
#options-modal .ck-teclas .t > span:not(.k) { min-width: 0; text-align: left; }
#options-modal .ck-teclas .k { flex: 0 0 auto; display: inline-flex; gap: 3px; }
#options-modal .ck-teclas .k b { display: inline-block; min-width: 22px; padding: 1px 6px; text-align: center; font-size: 12px; color: #2e1606; background: #e9d7aa; box-shadow: 0 2px 0 #7a5a2a; white-space: nowrap; }
#options-modal .ck-teclas .k b.pad { color: #fff; background: #3a3a3a; box-shadow: 0 2px 0 #111; }
#options-modal .ck-teclas .k b.pad.A { background: #3fa53b; } #options-modal .ck-teclas .k b.pad.B { background: #d0342c; }
#options-modal .ck-teclas .k b.pad.X { background: #2f6fd8; } #options-modal .ck-teclas .k b.pad.Y { background: #e3b51c; color: #111; }
#options-modal .ck-teclas h5 { grid-column: 1 / -1; margin: 6px 0 2px; font-size: 14px; letter-spacing: 1px; opacity: .8; }
@media (max-width: 760px) { #options-modal .ck-teclas { grid-template-columns: 1fr; } }`;
  const estilo = () => { if (document.getElementById('ck-0412-css')) return; const s = document.createElement('style'); s.id = 'ck-0412-css'; s.textContent = css; document.head.appendChild(s); };

  // ================================================================== la línea de abajo del menú, sólo si el menú está arriba
  const pie = () => {
    const sb = document.querySelector('#start-menu-overlay .sm-bottom'); if (!sb) return;
    const r = sb.getBoundingClientRect();
    let tapada = true;
    if (r.width > 0 && r.height > 0) {
      // lo que hay encima del medio de la línea (ella misma no cuenta: no recibe el mouse)
      const x = Math.min(innerWidth - 2, Math.max(1, r.right - 60)), y = Math.min(innerHeight - 2, Math.max(1, r.top + r.height / 2));
      const el = document.elementFromPoint(x, y);
      tapada = !(el && (el.closest('#start-menu-overlay') || el === document.body || el.id === 'game-wrapper')) || !!document.querySelector('.modal-overlay.active');
    }
    sb.classList.toggle('ck-tapada', tapada);
  };

  // ================================================================== los puntos de habilidad
  let chip = null, ultPts = -1;
  const puntos = S => { const H = HB(); try { return H && S && S._gameMode === 'campaign' && S.story ? H.puntos(S, S.playerHero) : 0; } catch (e) { return 0; } };
  const libre = S => S && S.player && !S.dialogOpen && !S._overlay && !S._ckEscena && !S._cutscene && !S._doorTransition && !S.isDead && !S.isGamePaused;
  const pintarChip = () => {
    const S = ESCENA(); estilo();
    if (!chip) { chip = document.createElement('div'); chip.id = 'ck-pts'; }
    if (chip.parentElement !== host()) host().appendChild(chip);
    const n = puntos(S), ver = n > 0 && libre(S) && !document.querySelector('#ck-habilidades.on, #ck-arbol.on, .modal-overlay.active');
    if (n > 0) {
      const t = `<span class="es">✦</span><span>${n} ${n === 1 ? 'punto' : 'puntos'} de habilidad</span><b>${mando() ? 'R3' : 'H'}</b>`;
      if (chip._t !== t) { chip.innerHTML = t; chip._t = t; }
    }
    chip.classList.toggle('on', ver);
    if (ultPts >= 0 && n > ultPts && ver) { chip.classList.remove('salta'); void chip.offsetWidth; chip.classList.add('salta'); }
    ultPts = n;
    // la primera vez, qué es y cómo se usa
    // (no en el prólogo con Pipo, ni al lado de alguien con quien se habla con T, ni en las pruebas automáticas)
    if (n > 0 && S && S.story && libre(S) && !S._ckEntreno && !PRUEBAS && (S.story.step || 0) >= 1 && !(S.nearbyStoryNPC && S.nearbyStoryNPC())) {
      const f = (S.story.flags = S.story.flags || {});
      if (!f.tuto_h && !S._ckTutoH) {
        S._ckTutoH = true;
        setTimeout(() => {
          S._ckTutoH = false;
          if (!libre(S) || f.tuto_h || f !== (S.story && S.story.flags) || (S.nearbyStoryNPC && S.nearbyStoryNPC())) return;
          f.tuto_h = true; S.saveStory && S.saveStory();
          const pad = mando();
          S.openDialog('Árbol de habilidades', [
            (n === 1 ? '¡Tenés un punto de habilidad!' : `¡Tenés ${n} puntos de habilidad!`) + ' Con cada nivel que subís ganás uno, y se gastan en el árbol de habilidades de tu héroe.',
            pad ? 'Apretá la palanca derecha (R3) para abrir el árbol. Movete con la cruceta o la palanca y apretá A para aprender o mejorar una habilidad.'
              : 'Apretá H para abrir el árbol. Elegí con las flechas y apretá Enter para aprender o mejorar una habilidad.',
            pad ? 'Las habilidades nuevas se ponen en las ranuras de abajo y se usan con LB, RB, LT y RT. Algunas se cargan si dejás el botón apretado.'
              : 'Las habilidades nuevas se ponen en las ranuras de abajo y se usan con Q, E, R y F. Algunas se cargan si dejás la tecla apretada.',
            'Mientras tengas puntos sin usar, te lo recuerda el cartel de arriba de tu barra.'
          ], null, null);
        }, 900);
      }
    }
  };
  // al pasar a otro héroe: llega con el nivel de la partida y sus puntos para gastar
  const sh0 = P.switchHero;
  if (sh0) P.switchHero = function (h) {
    const antes = this.playerHero;
    const r = sh0.apply(this, arguments);
    try {
      if (this.story && this.playerHero !== antes && (this._gameMode === 'campaign' || this._gameMode === 'ck_eloy')) {
        const S = this, n = (HB() && HB().puntos) ? HB().puntos(S, S.playerHero) : 0, nom = NOMBRES[S.playerHero] || 'Tu héroe';
        if (n > 0) setTimeout(() => nota(`${nom} llega con tu nivel (Niv. ${S.story.level || 1}): tiene ${n} ${n === 1 ? 'punto' : 'puntos'} para su árbol · ${mando() ? 'R3' : 'H'}`), 1600);
      }
    } catch (e) {}
    return r;
  };

  // ================================================================== qué hace cada tecla (OPCIONES Y TECLAS)
  const kb = id => { try { return KeybindsManager.formatKeyDisplay(KeybindsManager.get(id)); } catch (e) { return ''; } };
  const k = (...l) => `<span class="k">${l.map(x => `<b>${x}</b>`).join('')}</span>`;
  const p = (...l) => `<span class="k">${l.map(x => { const [c, t] = Array.isArray(x) ? x : ['', x]; return `<b class="pad ${c}">${t}</b>`; }).join('')}</span>`;
  const fila = (teclas, que) => `<div class="t">${teclas}<span>${que}</span></div>`;
  const tablaTeclas = () => {
    const mov = [kb('moveUp'), kb('moveLeft'), kb('moveDown'), kb('moveRight')].filter(Boolean);
    const ran = [kb('ultimate') || 'Q', kb('spin') || 'E', 'R', 'F'];
    return '<h5>TECLADO</h5>' +
      fila(k(...(mov.length ? mov : ['W', 'A', 'S', 'D'])), 'Moverse (también las flechas)') +
      fila(k(kb('run') || 'SHIFT'), 'Correr (mantener)') +
      fila(k(kb('attack') || 'J'), 'Golpe') +
      fila(k(kb('special') || 'K'), 'Golpe fuerte o disparo (también clic derecho)') +
      fila(k(kb('dash') || 'ESPACIO'), 'Dash: esquivar rápido (gasta aguante)') +
      fila(k('C'), 'Bloquear y parar golpes') +
      fila(k(...ran), 'Habilidades de las ranuras (algunas se cargan)') +
      fila(k('T'), 'Hablar, usar, abrir, comprar, leer (también Enter)') +
      fila(k('Z'), 'Tomar una poción (cura un corazón)') +
      fila(k('X'), 'Tomar el elixir (cura toda la vida)') +
      fila(k('L'), 'Prender o apagar la antorcha') +
      fila(k('O'), 'Sacar o guardar el reloj de sol') +
      fila(k('M'), 'El mapa, con los objetivos y el inventario') +
      fila(k('I'), 'El inventario') +
      fila(k('H'), 'El árbol de habilidades') +
      fila(k('ESC'), 'Pausa (y cerrar ventanas)') +
      fila(k('F11'), 'Pantalla completa') +
      fila(k('↑', '↓', 'ENTER'), 'En los menús: elegir y confirmar') +
      '<h5>MANDO (XBOX O PLAYSTATION)</h5>' +
      fila(p('LS'), 'Moverse (a fondo: correr)') +
      fila(p(['X', 'X']), 'Golpe') +
      fila(p(['Y', 'Y']), 'Golpe fuerte o disparo') +
      fila(p(['A', 'A']), 'Dash; con el cartel "[A] ·", hablar o usar') +
      fila(p(['B', 'B']), 'Bloquear') +
      fila(p('LB', 'RB', 'LT', 'RT'), 'Las habilidades de las ranuras') +
      fila(p('◀', '▶'), 'Poción y elixir') +
      fila(p('▲', '▼'), 'Antorcha y reloj de sol') +
      fila(p('SELECT'), 'El mapa (Select, LB y RB cambian de solapa)') +
      fila(p('R3'), 'El árbol de habilidades') +
      fila(p('START'), 'Pausa') +
      fila(p('SELECT', 'START'), 'Ver la tabla de controles');
  };
  const opciones = () => {
    const modal = document.getElementById('options-modal'); if (!modal) return;
    const card = modal.querySelector('.modal-card'); if (!card) return;
    estilo();
    let caja = card.querySelector('.ck-teclas');
    if (!caja) {
      const ancla = card.querySelector('.options-actions'); if (!ancla) return;
      const d = document.createElement('div'); d.className = 'options-section-divider ck-teclas-div'; d.innerHTML = '<span>✦ QUÉ HACE CADA TECLA ✦</span>';
      caja = document.createElement('div'); caja.className = 'volume-panel ck-op-panel ck-teclas';
      ancla.parentNode.insertBefore(d, ancla); ancla.parentNode.insertBefore(caja, ancla);
    }
    caja.innerHTML = tablaTeclas();         // al día con las teclas cambiadas
  };
  const modal = document.getElementById('options-modal');
  const engancharOpciones = () => {
    const m = document.getElementById('options-modal'); if (!m || m._ck0412) return;
    m._ck0412 = true;
    new MutationObserver(() => { if (m.classList.contains('active')) opciones(); }).observe(m, { attributes: true, attributeFilter: ['class'] });
    opciones();
  };
  if (modal) engancharOpciones(); else document.addEventListener('DOMContentLoaded', engancharOpciones);
  // si cambian una tecla con la ventana abierta, la tabla también
  document.addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('#keybinds-grid, #btn-reset-keybinds')) setTimeout(opciones, 400); }, true);
  document.addEventListener('keyup', () => { const m = document.getElementById('options-modal'); if (m && m.classList.contains('active')) setTimeout(opciones, 100); }, true);

  setInterval(() => { try { estilo(); pie(); pintarChip(); } catch (e) {} }, 250);

  window.CK_AJUSTES_0412 = { pie, pintarChip, tablaTeclas, opciones };
})();
