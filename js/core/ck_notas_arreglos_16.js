'use strict';
/* Arreglos de notas_para_corregir (12).json y de la pasada final (30/11):
   - (1) "sacá a Lancent de acá: en esta instancia ya no aparece": los otros héroes (Lancent, Horos, Aby) ya no se cruzan por
     el reino desde que el Rey te echa del castillo hasta el final del Capítulo 3 (el reino arde, el castillo está sitiado);
     vuelven después del FIN. Las misiones que tenían pendientes se pueden terminar después.
   - TAMAÑOS PAREJOS (pedido: "tené cuidado con los tamaños de los personajes: a veces en cinemáticas salen grandes y después
     pequeños, o en otro mapa… sin tamaños extraños ni desproporcionados más de los que ya se decidieron en cada mapa, tanto
     para el gameplay como para las animaciones"). Medido en todos los eventos de F4 (con Urso y con Lancent): cada mapa ya
     tiene su escala (ck_escala_mapas.js: una persona mide 1,2 × la escala del mapa) y cada bicho la suya (los orcos 1,45, el
     acorazado 1,5, el jinete 1,55, el élite 1,62 —ck_frontera_bestias.js—; los demás, la de su tipo). Las escenas armaban
     gente y bichos con otras: la tropa de Bruno y los caballeros negros al tamaño de Urso (un 38 % más grandes), la horda
     de orcos de la batalla a 1,2 (al empezar la pelea crecían de golpe a 1,45), Gaspar, Lancent y Aby agrandados, alguno
     agrandado dos veces. Ahora:
     · las personas de las escenas (soldados, Bruno, Gaspar, los caballeros negros, los otros héroes, el cura) quedan al
       tamaño de una persona en ese mapa (el Rey, un 12 % menos, como siempre);
     · los bichos de las escenas (orcos, demonios, el gólem…) quedan al tamaño con el que pelean en ese mapa;
     · se corrige al aparecer (CK_ESCENA.actor) y, para los que se arman de otra forma, en una pasada cada 0,2 s (nunca a
       uno que está achicándose o agrandándose a propósito en una animación, ni a los de la interfaz).
     Las bestias de verdad (las que pelean) y los aldeanos (ck_escala_mapas.js) ya estaban parejos y no se tocan.
   - NADA ENCIMA DE LAS ESCENAS: el cartel "¡Nueva habilidad!" (y su letrero sobre el héroe) salía en medio de una escena,
     tapando la tarjeta de presentación o el diálogo; ahora espera a que termine la escena, el diálogo o la tarjeta.
   Va al final de index.html. Borrar su línea deja todo como antes. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const escena = () => window.activeGameScene || (window.game && game.scene && game.scene.scenes.find(s => s.startCampaign));
  const fl = s => (s && s.flags) || {};
  // el Capítulo 3 en curso: de la expulsión al FIN
  const cap3 = s => { const f = fl(s); return !!s && (f.expulsado || (f.c3 || 0) >= 1) && !f.cap3_fin; };

  // ================================================================== (1) los héroes que andan por el reino
  // (los lugares donde se los cruza y donde esperan para cobrar: su zona da '-' mientras tanto)
  const H = window.CK_HEROES_NPC, tapar = t => {
    if (!t || typeof t !== 'object' || t._ck16 || typeof t.z !== 'string') return;
    const z = t.z; t._ck16 = true;
    Object.defineProperty(t, 'z', { configurable: true, enumerable: true, get() { const S = escena(); return S && S.story && cap3(S.story) ? '-' : z; }, set(v) { /* fijo */ } });
  };
  if (H) {
    Object.keys(H.SIT || {}).forEach(k => tapar(H.SIT[k]));
    (H.MISIONES || []).forEach(m => tapar(m && m.cita));
  }

  // ================================================================== tamaños parejos
  const P = MainGameScene.prototype;
  const factor = S => { try { const EM = window.CK_ESCALA_MAPAS; return EM && EM.factor ? EM.factor(S) || 1 : 1; } catch (e) { return 1; } };
  const HUMANO = /^(g_(templar|lancer|archer|knight|axeman|priest)|ck_gaspar|soldier|wizard|swordsman)_/;
  const NO = /^(king_|kingprueba|ck_rey_|ckc_|npc\d|ck_(par_|tabernero|rosa|pipo|posadera|vecin|dama|noble|cocin|criad|paje))/;
  const SUF = /_(idle|walk|walk2|run|attack\d*|atk\d*|hurt|death|die|dead|cast|jump|special|charge|dash|block|spin|roar|fly|summon|front|back|frente|espalda)(_\w+)?$/;
  const tipoDe = k => { if (typeof ENEMY_TYPES === 'undefined') return null; const t = k.replace(SUF, ''); return t !== k && ENEMY_TYPES[t] ? t : null; };
  // la escala con la que pelea cada tipo: la última vista al aparecer uno de verdad (ya con todo lo que le suman los otros
  // archivos), dividida por la del mapa; si todavía no apareció ninguno, la de su tipo (y los orcos, la de ck_frontera_bestias.js)
  const VISTA = {};
  const baseBicho = t => { if (VISTA[t]) return VISTA[t]; const FB = window.CK_FRONTERA_BESTIAS; return (FB && FB.ESCALA && FB.ESCALA[t]) || (ENEMY_TYPES[t] && ENEMY_TYPES[t].scale) || 1.2; };
  /** La escala que le toca a un dibujo en este mapa (o null si no es de los que se emparejan). */
  const quiere = (S, o) => {
    const k = o.texture && o.texture.key; if (!k || NO.test(k)) return null;
    const fr = o.frame; if (!fr || fr.cutWidth < 48) return null;
    if (HUMANO.test(k)) { const EM = window.CK_ESCALA_MAPAS; return EM && EM.taller && EM.taller(S) ? 1.2 * factor(S) : null; }   // (en los mapas del Taller)
    const t = tipoDe(k);
    if (t) { if (ENEMY_TYPES[t] && ENEMY_TYPES[t].boss && !VISTA[t]) return null; return baseBicho(t) * factor(S); }   // (un jefe: sólo si ya se lo vio pelear)
    return null;
  };
  const escalaTween = (S, o) => { try { return S.tweens.getTweensOf(o).some(t => (t.data || []).some(d => /^scale/.test(d.key || ''))); } catch (e) { return false; } };
  const emparejar = (S, o) => {
    if (!o || !o.active || o.type !== 'Sprite' || o === S.player || o._ckEscLibre || o._ckCadaver || o.depth >= 20000) return;
    if (S.enemies && S.enemies.contains(o)) return;
    if (Math.abs(o.angle || 0) > 20) return;
    const w = quiere(S, o); if (!w) return;
    const cur = Math.abs(o.scaleX); if (!cur) return;
    if (Math.abs(cur / w - 1) < 0.06) return;
    if (escalaTween(S, o)) return;
    const ry = Math.abs(o.scaleY) / cur;
    o.setScale(Math.sign(o.scaleX) * w, Math.sign(o.scaleY || 1) * w * ry);
    o._ckEscF = factor(S); o._ckEscVal = o.scaleX;          // (ck_escala_mapas.js ya no lo vuelve a agrandar)
    o._ck16Esc = (o._ck16Esc || 0) + 1;
  };
  const se0 = P.spawnEnemy;
  P.spawnEnemy = function () {
    const e = se0.apply(this, arguments);
    try { if (e && e.type && e.scaleX) { const b = Math.abs(e.scaleX) / factor(this); if (b > 0.2 && b < 6) VISTA[e.type] = Math.round(b * 1000) / 1000; } } catch (er) {}
    return e;
  };
  // al aparecer en una escena
  const ES = window.CK_ESCENA;
  if (ES && ES.actor && !ES.actor._ck16) {
    const a0 = ES.actor;
    ES.actor = function (S) {
      const sp = a0.apply(this, arguments);
      try {
        emparejar(S, sp);
        // los aldeanos de hoja chica (Elia, los vecinos): de entrada a la medida de la gente del mapa (sin el salto de 0,15 s)
        const EM = window.CK_ESCALA_MAPAS, al = EM && EM.aldeano ? EM.aldeano(S, sp) : null;
        if (al && Math.abs(Math.abs(sp.scaleX) / al - 1) > 0.04) sp.setScale(Math.sign(sp.scaleX || 1) * al, al);
      } catch (e) {}
      return sp;
    };
    ES.actor._ck16 = true;
  }
  // y una pasada para los que se arman de otra forma
  const u0 = P.update;
  P.update = function (t) {
    const r = u0.apply(this, arguments);
    try {
      if (!this._ck16T || t > this._ck16T) {
        this._ck16T = t + 200;
        const L = this.children && this.children.list;
        if (L) for (let i = 0; i < L.length; i++) { const o = L[i]; if (o && o.type === 'Sprite' && o.visible) emparejar(this, o); }
      }
    } catch (e) { if (!P._ck16Av) { P._ck16Av = 1; console.warn('[arreglos 16] tamaños', e); } }
    return r;
  };

  // ================================================================== el cartel de "¡Nueva habilidad!", después de la escena
  const ocupado = S => { try { const PR = window.CK_PRESENTACIONES; return !!(S._ckEscena || S.dialogOpen || S._doorTransition || (PR && PR.activa && PR.activa())); } catch (e) { return false; } };
  const tz0 = P.showZoneTitle;
  if (tz0) P.showZoneTitle = function (t, sub) {
    if (t === '¡Nueva habilidad!' && !this._ck16Suelta && ocupado(this)) { (this._ck16Cola = this._ck16Cola || []).push({ t, sub, txt: null, c: null }); return; }
    return tz0.apply(this, arguments);
  };
  const ft0 = P.createFloatingText;
  P.createFloatingText = function (x, y, txt, c) {
    if (typeof txt === 'string' && /^✦ .+ ✦$/.test(txt) && !this._ck16Suelta && ocupado(this) && this._ck16Cola && this._ck16Cola.length) {
      const q = this._ck16Cola[this._ck16Cola.length - 1]; if (q && !q.txt) { q.txt = txt; q.c = c; return null; }
    }
    return ft0.apply(this, arguments);
  };
  const u1 = P.update;
  P.update = function (t) {
    const r = u1.apply(this, arguments);
    try {
      const Q = this._ck16Cola;
      if (Q && Q.length && !ocupado(this) && t > (this._ck16ColaT || 0)) {
        const q = Q.shift(); this._ck16ColaT = t + 3600;
        this._ck16Suelta = true;
        try { this.showZoneTitle(q.t, q.sub); if (q.txt && this.player) this.createFloatingText(this.player.x, this.player.y - 58, q.txt, q.c); } finally { this._ck16Suelta = false; }
      }
    } catch (e) {}
    return r;
  };

  window.CK_NOTAS_16 = { cap3, quiere, emparejar, tipoDe, baseBicho };
})();
