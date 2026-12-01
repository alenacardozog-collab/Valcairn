'use strict';
/* PRUEBAS (F4): BANCO DE SONIDOS (26/11, pedido del dueño: "armame algo también para los sonidos así puedo testearlos con
   las animaciones y demás").
   Una parte nueva en el panel de PRUEBAS, debajo de MISIONES Y EVENTOS:
   - Se elige un enemigo o un jefe y "Traer": aparece delante del héroe y se queda quieto mirándolo (no ataca solo).
   - Atacar: hace UN ataque con su animación y su sonido (y, si es jefe, su gruñido, el tajo y el golpe especial).
     Golpe / Golpe fuerte: le pega como el héroe (su queja y el golpe según el material; el fuerte suena a crítico).
     Morir: lo mata con su muerte. Quitar: lo saca sin sonido.
   - Los jefes además: Grito (el de empezar la pelea), Furia, Risa, Especial y Mientras pelea (su voz o sus pasos).
   - Debajo dice qué sonidos usa ese enemigo y lo último que sonó (para anotar con N el nombre exacto).
   - Sonido suelto: cualquiera de los sonidos nuevos (y de sus tomas) con "Tocar".
   Mientras haya uno traído el héroe no recibe daño. Sólo en la práctica (PROBAR UN MAPA) o en una prueba de evento: en la
   partida de verdad no se puede (no ensucia la historia ni los logros). Necesita ck_panel_pruebas.js y ck_sonidos_propios.js.
   Borrar su línea de index.html lo saca. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const escena = () => window.activeGameScene || (window.game && game.scene && game.scene.scenes.find(s => s.startCampaign));
  const SP = () => window.CK_SONIDOS_PROPIOS;
  const PP = () => window.CK_PANEL_PRUEBAS;
  const st = { t: 'orc', son: '', e: null, ultimo: '' };
  const vivo = e => e && e.active && !e.isDead;

  const GRUPOS = [
    ['Jefes', ['orc_warlord', 'orc_campeon', 'bestia_kragmor', 'cazador_ulrak', 'werebear_jefe', 'skeleton_great', 'necromancer', 'brujo_sello',
      'demonio_j_ojo', 'demonio_j_sabueso', 'demonio_j_segadora', 'demonio_j_minotauro', 'demonio_j_martillo', 'demonio_j_caballero', 'demonio_sello', '_madre']],
    ['Orcos', ['orc', 'orc_corneta', 'orc_armored', 'orc_elite', 'orc_rider']],
    ['Bestias', ['werewolf', 'werebear', 'warg', 'boar']],
    ['Criaturas chicas', ['bat', 'slime', 'aranita', 'golem_infierno']],
    ['Demonios', ['demonio_menor', 'demonio_bruto', 'demonio_sangre', 'demonio_coagulo', 'demonio_lava', 'demonio_ojo', 'demonio_bruja', 'demonio_garra',
      'demonio_tridente', 'demonio_arquero', 'demonio_fuego', 'demonio_murcielago', 'demonio_sabueso', 'demonio_lancero', 'demonio_escudo']],
    ['No-muertos', ['skeleton', 'skeleton_armored', 'skeleton_archer']],
    ['Humanos', ['mercenario']]
  ];
  const existe = t => t === '_madre' || (typeof ENEMY_TYPES !== 'undefined' && !!ENEMY_TYPES[t]);
  const nombre = t => (t === '_madre' ? 'La Limo madre' : (ENEMY_TYPES[t] && ENEMY_TYPES[t].name) || t);
  const esJefe = t => t === '_madre' || !!(SP() && SP().JEFES[t]) || t === 'demonio_sello';

  // ------------------------------------------------------------------ dónde se puede
  const sePuede = S => {
    if (!S || !S.player) return 'Primero entrá a jugar.';
    const Pp = PP();
    if (S._gameMode === 'campaign' && !(Pp && Pp.st && Pp.st.prueba)) return 'En la partida de verdad no: usalo en la práctica (PROBAR UN MAPA) o en una prueba de evento.';
    if (S._ckEscena) return 'Esperá que termine la escena.';
    return '';
  };
  const aviso = (S, t, c) => { try { S.createFloatingText(S.player.x, S.player.y - 56, t, c || 0xfde68a); } catch (e) {} };

  // ------------------------------------------------------------------ las acciones
  const quitar = S => {
    const e = st.e; st.e = null;
    if (!vivo(e)) return;
    const en = typeof sfx !== 'undefined' && sfx.enabled;
    try { if (en) sfx.enabled = false; e.hp = 1; S.damageEnemy(e, 999, e.x, e.y); } catch (er) {} finally { if (en) sfx.enabled = true; }
    try { S.time.delayedCall(200, () => { if (e.active) { e.setVisible(false); } }); } catch (er) {}
  };
  const traer = S => {
    quitar(S);
    const t = st.t === '_madre' ? 'slime' : st.t;
    if (!existe(t)) { aviso(S, 'Ese no está en este juego', 0xfca5a5); return; }
    const p = S.player, lado = S.facingDirection === 'left' ? -1 : 1;
    let e = null;
    try { S._ckPermitirBestias = true; e = S.spawnEnemy(p.x + lado * 56, p.y - 26, t); } catch (er) { console.warn('[banco]', er); } finally { S._ckPermitirBestias = false; }
    if (!e) { aviso(S, 'No se pudo traer acá (probá en otro lugar del mapa)', 0xfca5a5); return; }
    if (S.currentInterior) e.zone = S.currentInterior.area.key;
    e._spBanco = true; e._ckSinSusto = true;
    if (st.t === '_madre') { e._spMadre = true; try { e.setScale(e.scaleX * 2.2); } catch (er) {} e.hp = e.maxHp = 12; }
    e.state = 'chase'; e.attackCooldown = S.time.now + 1e9;
    st.e = e;
    pintarInfo();
  };
  const atacar = S => {
    const e = st.e; if (!vivo(e)) { aviso(S, 'Primero "Traer"'); return; }
    e.state = 'chase'; e.attackCooldown = 0;
    let n = 0;
    const mirar = () => {   // en cuanto arranca el ataque, vuelve a quedarse quieto
      if (!vivo(e)) return;
      if (e.isAttacking || ++n > 75) { e.attackCooldown = S.time.now + 1e9; return; }
      S.time.delayedCall(80, mirar);
    };
    mirar();
  };
  const pegar = (S, fuerte, matar) => {
    const e = st.e; if (!vivo(e)) { aviso(S, 'Primero "Traer"'); return; }
    const max = e.maxHp || (e.def && e.def.hp) || 5;
    if (matar) e.hp = 1; else if (e.hp <= (fuerte ? 4 : 2)) e.hp = Math.max(max, fuerte ? 6 : 3);
    S.damageEnemy(e, matar ? 1 : fuerte ? 3 : 1, S.player.x, S.player.y);
    try { sfx.fx('sword_hit', 0.8, { minGap: 60 }) || sfx.playHit(); } catch (er) {}
    if (matar) st.e = null;
    setTimeout(pintarInfo, 120);
  };
  const voz = (S, momento) => {
    const e = st.e; if (!vivo(e)) { aviso(S, 'Primero "Traer"'); return; }
    const sp = SP(); if (!sp) return;
    if (momento === 'per') { const J = sp.JEFES[e.type] || (e._spMadre && { per: ['sp_madre_burbujeo'] }) || sp.OTROS[e.type] || {}; const k = (J.per || J.mov || J.vista || [])[0]; if (k) sp.tocar(k, 0.8); else aviso(S, 'No tiene voz ni pasos propios'); }
    else if (!sp.jefe(e, momento, 0.9)) aviso(S, 'No tiene ' + ({ inicio: 'grito', furia: 'furia', risa: 'risa', golpe: 'golpe especial' }[momento] || momento) + ' propio (usa el de su raza)');
    setTimeout(pintarInfo, 150);
  };
  // el héroe no recibe daño mientras haya uno traído
  const dp0 = P.damagePlayer;
  if (dp0) P.damagePlayer = function () { if (vivo(st.e) && st.e.scene === this) return; return dp0.apply(this, arguments); };

  // ------------------------------------------------------------------ la lista de sonidos sueltos
  const sueltos = () => {
    const sp = SP(); if (!sp) return [];
    const L = new Set();
    Object.keys(sp.G).forEach(k => { if (!/^sp_t\d/.test(k)) L.add(k); sp.G[k].v.forEach(x => /^sp_|^werebear_|^warg_/.test(x) && L.add(x)); });
    Object.values(sp.JEFES).concat(Object.values(sp.OTROS)).forEach(J => Object.values(J).forEach(x => { const k = Array.isArray(x) ? x[0] : x; if (typeof k === 'string') L.add(k); }));
    ['sp_golpe_critico', 'sp_madre_burbujeo', 'sp_madre_partirse', 'sp_orcos_batalla', 'potion_drop', 'potion_pick',
      'ck_pres_garra', 'ck_pres_brujo', 'ck_pres_demonio', 'ck_pres_rc_ojo', 'ck_pres_rc_sabueso', 'ck_pres_rc_segadora', 'ck_pres_rc_minotauro', 'ck_pres_rc_martillo', 'ck_pres_rc_caballero']
      .forEach(k => L.add(k));
    Object.values(sp.TIPOS).forEach(s => s.slice(0, 3).forEach(k => { if (!/^sp_t\d/.test(k)) L.add(k); }));
    return [...L].sort();
  };
  const describir = k => { const sp = SP(), g = sp && sp.G[k]; return g ? k + ' (' + g.v.length + (g.v.length === 1 ? ' toma' : ' tomas') + ')' : k; };
  const deTabla = k => {
    const sp = SP(), g = sp && sp.G[k]; if (!g) return k;
    const con = g.con ? ' + ' + (sp.G[g.con[0]] && /^sp_t\d/.test(g.con[0]) ? sp.G[g.con[0]].v.join(' / ') : g.con[0]) : '';
    return (g.v.length > 3 ? k + ' (' + g.v.length + ' tomas)' : g.v.join(' / ')) + (g.r ? ' (tono ×' + g.r + ')' : '') + con;
  };

  // ------------------------------------------------------------------ la parte del panel
  const opc = (lista, sel) => lista.map(([v, t]) => `<option value="${v}" ${String(v) === String(sel) ? 'selected' : ''}>${t}</option>`).join('');
  let caja = null;
  const info = () => {
    const sp = SP(), t = st.t === '_madre' ? 'slime' : st.t;
    const s = (sp && (st.t === '_madre' ? null : sp.TIPOS[t])) || (typeof ENEMY_TYPES !== 'undefined' && ENEMY_TYPES[t] && ENEMY_TYPES[t].sfx);
    let h = '';
    if (st.t === '_madre') h = 'Ataque: sp_limo_salto · Queja: sp_madre_burbujeo · Muerte: sp_madre_partirse';
    else if (s) h = 'Ataque: ' + deTabla(s[0]) + ' · Queja: ' + deTabla(s[1]) + ' · Muerte: ' + deTabla(s[2]);
    const J = sp && sp.JEFES[t];
    if (J) h += '<br>' + Object.keys(J).filter(k => J[k]).map(k => ({ inicio: 'Grito', furia: 'Furia', risa: 'Risa', golpe: 'Especial', bloqueo: 'Escudo', per: 'Mientras pelea', mov: 'Pasos' }[k] + ': ' + (Array.isArray(J[k]) ? J[k][0] : J[k]))).join(' · ');
    const ult = sp && sp.M.log.slice(-4).reverse().join(', ');
    return h + (ult ? '<br><span style="color:#86efac">Último que sonó: ' + ult + '</span>' : '');
  };
  const pintarInfo = () => { const d = caja && caja.querySelector('#ckbs-info'); if (d) d.innerHTML = info(); };
  const html = () => {
    const grupos = GRUPOS.map(([g, l]) => [g, l.filter(existe).map(t => [t, nombre(t)])]).filter(g => g[1].length);
    const lista = sueltos();
    if (!st.son && lista.length) st.son = lista[0];
    const jefe = esJefe(st.t);
    return `<h3>BANCO DE SONIDOS</h3><select id="ckbs-t">${grupos.map(([g, l]) => `<optgroup label="${g}">${opc(l, st.t)}</optgroup>`).join('')}</select>
      <div class="fila"><button data-bs="traer">Traer</button><button data-bs="atacar">Atacar</button><button data-bs="golpe">Golpe</button><button data-bs="fuerte">Golpe fuerte</button><button data-bs="morir">Morir</button><button data-bs="quitar" class="sec">Quitar</button></div>
      ${jefe ? '<div class="fila"><button data-bs="inicio" class="sec">Grito</button><button data-bs="furia" class="sec">Furia</button><button data-bs="risa" class="sec">Risa</button><button data-bs="golpeesp" class="sec">Especial</button><button data-bs="per" class="sec">Mientras pelea</button></div>' : '<div class="fila"><button data-bs="per" class="sec">Voz o pasos</button></div>'}
      <div class="nota" id="ckbs-info">${info()}</div>
      <select id="ckbs-son" style="margin-top:6px">${opc(lista.map(k => [k, describir(k)]), st.son)}</select>
      <div class="fila"><button data-bs="tocar">Tocar</button></div>
      <div class="nota">Aparece delante del héroe y espera. El héroe no recibe daño mientras esté. Sólo en la práctica o en una prueba de evento. Con N anotás lo que haya que cambiar (el nombre del sonido está arriba, en "Último que sonó").</div>`;
  };
  const poner = p => {
    if (!p || p.querySelector('#ckbs')) return;
    const d = caja = document.createElement('div'); d.id = 'ckbs'; d.innerHTML = html();
    const ev = p.querySelector('#ckpe');
    if (ev && ev.nextSibling) p.insertBefore(d, ev.nextSibling); else p.appendChild(d);
    const s = d.querySelector('#ckbs-t'); if (s) s.addEventListener('change', () => { st.t = s.value; const q = d.parentNode; d.remove(); poner(q); });
    const so = d.querySelector('#ckbs-son'); if (so) so.addEventListener('change', () => { st.son = so.value; });
    d.querySelectorAll('[data-bs]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const S = escena(), a = b.dataset.bs;
      try {
        if (a === 'tocar') { const sp = SP(); if (sp && st.son) { if (typeof sfx !== 'undefined') try { sfx.init && sfx.init(); } catch (er) {} sp.tocar(st.son, 0.85); setTimeout(pintarInfo, 150); } }
        else {
          const no = sePuede(S); if (no) { if (S && S.player) aviso(S, no, 0xfca5a5); return; }
          if (a === 'traer') traer(S); else if (a === 'atacar') atacar(S); else if (a === 'golpe') pegar(S, false); else if (a === 'fuerte') pegar(S, true);
          else if (a === 'morir') pegar(S, false, true); else if (a === 'quitar') { quitar(S); pintarInfo(); }
          else if (a === 'golpeesp') voz(S, 'golpe'); else voz(S, a);
        }
      } catch (er) { console.warn('[banco de sonidos]', er); }
      try { b.blur(); S && S.game.canvas.focus(); } catch (er) {}
    }));
  };
  const mirarPanel = () => {
    const p = document.getElementById('ckpp');
    if (!p) { setTimeout(mirarPanel, 500); return; }
    poner(p);
    new MutationObserver(() => { if (!p.querySelector('#ckbs')) poner(p); }).observe(p, { childList: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mirarPanel); else mirarPanel();
  window.CK_BANCO_SONIDOS = { st, traer, atacar, pegar, voz, quitar, sueltos };
})();
