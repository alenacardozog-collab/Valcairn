'use strict';
/* El cierre del Capítulo 2: de la arena al trono (30/11, notas 29 a 32 de notas_para_corregir (11).json):
   - (32) "acá salimos y aparecemos afuera de la aldea orca, tratamos de hablar con Elia": al salir del coliseo por la reja de
     abajo se aparece afuera del Pueblo Orco con Elia al lado. El héroe intenta hablarle, pero desde que tocó el cristal rojo
     ella sólo habla en esa lengua que nadie entiende; él le dice que la lleva a casa.
   - (31) "luego de que hablamos con Elia en el camino, aparecemos acá y le entregamos la hija al Rey; este, enojado, la manda a
     sus aposentos": pantalla negra ("Esa noche, en el castillo de Valcairn…") y el Gran Salón: el héroe con Elia delante del
     trono; el Rey se enoja (la lengua rara, los orcos, medio reino buscándola) y la manda a sus aposentos; ella sale por la
     puerta del oeste. Ya no se la escolta caminando por todos los mapas (ck_escolta_princesa.js queda para partidas viejas).
   - (30) "nosotros estaremos parados en esta zona": el héroe queda en (243, 140), al pie del trono, sobre la alfombra.
   - Enseguida sigue la expulsión de siempre (ck_capitulo3.js: Gaspar pide las piedras, la cámara sigue a los cristales hasta
     la cabeza del Rey (nota 29), los caballeros negros y "fuera de mi castillo").
   - Mientras tanto la princesa de la corte no está en el salón (está encerrada en sus aposentos).
   Va después de ck_capitulo3.js y de ck_escolta_princesa.js. Borrar su línea de index.html vuelve a la escolta de antes.
   (30/11, v2) Elia se mide contra una persona, no contra Urso. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = s => (s && (s.flags = s.flags || {})) || {};
  const area = S => S && S.currentInterior && S.currentInterior.area;
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const E = () => window.CK_ESCENA;
  const hum = S => (window.CK_HUMANA ? CK_HUMANA(S) : Math.abs(S.player.scaleX) || 1.2);   // (v2) la escala de una persona
  const pies = S => { const p = S.player; return p.body ? { x: p.body.center.x, y: p.body.bottom } : { x: p.x, y: p.y }; };
  const ZTO = 'ed_tierras_orcas.main', SALON = 'ed_salon_del_trono_3.main';
  const LUGAR = { x: 243, y: 140 }, ELIA = { x: 212, y: 142 }, PUERTA_O = { x: 64, y: 74 };
  const toca = s => { const f = fl(s); return !!s && f.escolta && !f.escoltada && (f.c2 || 0) <= 8 && !f.expulsado && !f.c3; };
  const entregar = s => { const f = fl(s); return !!s && f.cc2_entrega === 1 && (f.c2 || 0) === 8 && !f.expulsado; };
  const lengua = () => (window.CK_ESCOLTA && CK_ESCOLTA.FRASES) || ['Vel’ma sorath… ¿kenai durú?', 'Draveth un sombral, Aldric… Aldric…'];

  // la pantalla negra con su frase (DOM, encima de todo)
  const negro = (txt) => new Promise(r => {
    const host = document.fullscreenElement || document.getElementById('game-wrapper') || document.body;
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;inset:0;z-index:99990;background:#000;opacity:0;transition:opacity .7s;display:flex;align-items:center;justify-content:center;pointer-events:none';
    const t = document.createElement('div');
    t.style.cssText = "font:italic 600 26px var(--ck2-f,'CK Grenze',Grenze,Georgia,serif);color:#e8dcc0;letter-spacing:.04em;opacity:0;transition:opacity .8s;text-shadow:0 2px 0 #000";
    t.textContent = txt; d.appendChild(t); host.appendChild(d);
    requestAnimationFrame(() => requestAnimationFrame(() => { d.style.opacity = '1'; setTimeout(() => { t.style.opacity = '1'; }, 500); }));
    setTimeout(() => r({ d, t, quitar: () => { t.style.opacity = '0'; d.style.opacity = '0'; setTimeout(() => d.remove(), 800); } }), 2600);
  });

  // ------------------------------------------------------------------ (32) afuera del Pueblo Orco: Elia no se entiende
  const afuera = async S => {
    const e = E(), s = st(S); if (!e || !e.correr || !toca(s) || S._cc2) return;
    S._cc2 = true;
    const a = area(S), p = pies(S), hx = p.x - a.x, hy = p.y - a.y;
    let elia = S._ckEsc && S._ckEsc.sp && S._ckEsc.sp.active ? S._ckEsc.sp : null, propia = false;
    const ok = await e.correr(S, async () => {
      if (!elia) { elia = e.actor(S, S.textures.exists('npc8_villager') ? 'npc8_villager' : 'ckc_princesa', hx - 30, hy + 4, { escala: 1.3 * hum(S) / 1.2 }); propia = true; }
      await e.camara(S, hx - 14, hy - 30, 700);
      S.player.setFlipX(elia.x < S.player.x);
      await e.globo(S, S.player, 'Elia… ¿estás bien? ¿Te hicieron algo?', 2000);
      const L = lengua();
      await e.globo(S, elia, L[0], 2200);
      await e.globo(S, S.player, '¿Qué…? No te entiendo nada.', 1700);
      await e.globo(S, elia, L[L.length - 1], 2400);
      await e.globo(S, S.player, 'Tranquila. Te llevo a casa.', 1900);
      await e.esperar(300);
    });
    if (!ok) { S._cc2 = false; return; }
    const f = fl(s); f.escoltada = true; f.c2 = 8; f.cc2_entrega = 1; S.saveStory && S.saveStory();
    const N = await negro('Esa noche, en el castillo de Valcairn…');
    try { if (window.CK_ESCOLTA) CK_ESCOLTA.quitar(S); if (propia && elia) elia.destroy(); } catch (er) {}
    try { S.ckEntrar('salon_del_trono_3', { x: LUGAR.x, y: LUGAR.y + 10 }); } catch (er) {}
    // espera a estar en el salón (y un ratito) antes de abrir la imagen
    for (let i = 0; i < 60 && (zona(S) !== SALON || S._doorTransition); i++) await new Promise(r => setTimeout(r, 120));
    await new Promise(r => setTimeout(r, 700));
    N.quitar();
    S._cc2 = false;
  };

  // ------------------------------------------------------------------ (31, 30) la entrega: el Rey la manda a sus aposentos
  const sinPrincesa = S => {
    if (zona(S) !== SALON) return;
    const s = st(S), f = fl(s); if (!s || (f.c2 || 0) !== 8 || f.expulsado) return;
    if (!(f.cc2_entrega >= 1)) return;
    (S.children.list || []).forEach(o => { if (o && o.active && o.visible && o.texture && o.texture.key === 'npc8_villager' && !o._cc2Actor) o.setVisible(false); });
    const a = area(S); if (a) (a.talkers || []).forEach(t => { if (t.lines && /^Princesa (Elia|Lía)/.test(String(t.lines[0]))) t.r = 0; });
  };
  const entrega = async S => {
    const e = E(), s = st(S); if (!e || !e.correr || !entregar(s) || S._cc2E) return;
    S._cc2E = true;
    const a = area(S);
    sinPrincesa(S);
    try { S.placePlayerFeetAt(a.x + LUGAR.x, a.y + LUGAR.y); S.player.setFlipX(false); } catch (er) {}
    const elia = e.actor(S, S.textures.exists('npc8_villager') ? 'npc8_villager' : 'ckc_princesa', ELIA.x, ELIA.y, { escala: 1.3 * hum(S) / 1.2 });
    elia._cc2Actor = true;
    const L = lengua();
    const ok = await e.correr(S, async () => {
      await e.camara(S, 240, 112, 10);
      await e.esperar(500);
      await e.dialogo(S, 'Rey Aldric', ['¡Elia!', '…'], 'king_idle');
      await e.dialogo(S, 'Princesa Elia', ['¡Padre! ' + L[1]], 'npc8_villager');
      son('ck_murmullo', 0.4);
      await e.dialogo(S, 'Rey Aldric', ['¿Qué…? ¿Qué es esa lengua? ¿Qué te hicieron esos salvajes?',
        'Medio reino buscándote, y vos escondida con orcos. ¡Con orcos!',
        '¡A tus aposentos! ¡Ahora! Y que nadie la deje salir hasta que yo lo diga.'], 'king_idle');
      S.cameras.main.shake(300, 0.003);
      await e.globo(S, elia, L[L.length - 1], 2000);
      // se va por la puerta del oeste
      await e.caminar(S, elia, 150, 150, 46);
      await e.caminar(S, elia, PUERTA_O.x, PUERTA_O.y, 46);
      S.tweens.add({ targets: elia, alpha: 0, duration: 350 });
      son('door_close', 0.4) || son('ck_puerta', 0.4);
      await e.esperar(500);
      await e.camara(S, LUGAR.x, LUGAR.y - 40, 600);
      await e.globo(S, S.player, '…', 1200);
      await e.dialogo(S, 'Rey Aldric', ['Y vos. Acercate.'], 'king_idle');
    });
    try { elia.destroy(); } catch (er) {}
    if (!ok) { S._cc2E = false; return; }
    const f = fl(s); f.cc2_entrega = 2; S.saveStory && S.saveStory();
    S._cc2E = false;
    // enseguida, la expulsión de siempre
    const C3 = window.CK_CAPITULO3;
    if (C3 && C3.expulsion) S.time.delayedCall(250, () => { try { C3.expulsion(S); } catch (er) { console.warn('[cierre cap 2]', er); } });
  };

  // ------------------------------------------------------------------ enganches
  const as0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = as0 ? as0.apply(this, arguments) : undefined;
    try {
      const S = this, s = st(S), z = zona(S);
      if (!s) return r;
      if (z === ZTO && toca(s)) S.time.delayedCall(1100, () => { if (zona(S) === ZTO) afuera(S); });
      if (z === SALON) {
        S.time.delayedCall(80, () => sinPrincesa(S));
        if (entregar(s)) S.time.delayedCall(900, () => { if (zona(S) === SALON) entrega(S); });
      }
    } catch (e) { console.warn('[cierre cap 2]', e); }
    return r;
  };
  window.CK_CIERRE_CAP2 = { afuera, entrega, toca, entregar, LUGAR };
})();
